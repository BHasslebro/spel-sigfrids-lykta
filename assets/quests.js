/* Valt uppdrag sparas. Hjälpen gäller bara det steg spelaren bad om. */
function createQuests({state,count,save,ui,release,stop,player,items,path,sites,mainTip,notice}){
  const $=id=>document.getElementById(id);
  const map=$('atlas');
  let selected='main',guide='',hint='',last=null;
  function quests(){
    const s=state(),n=count(),b=s.beam||0;
    const flamesDone=n===3&&s.sketch;
    const objectives=[
      'Undersök bråket om skylten','Få tag i runradskortet','Hitta de försvunna nycklarna',
      'Återlämna nyckelknippan','Samla de två ledtrådarna','Tyd namnet på stenen',
      'Återställ inskriften','Undersök ljuset i tornet','Namnet är räddat'
    ];
    const finds=Number(s.inv.includes('draw'))+Number(s.inv.includes('card'));
    const main={
      title:'Namnet i stenen',id:'main',step:s.st,done:s.st===8,
      goal:objectives[s.st]+(s.st===4?' · '+finds+'/2':''),
      text:$('entry').textContent,tip:mainTip(),
      key:['arch','vakt','key','vakt','door','stone','stone','ladder',null][s.st],
      log:objectives.slice(0,s.st)
    };
    const flame={
      title:'De tre lågorna',id:'flame',step:n+Number(!!flamesDone),done:!!flamesDone,
      goal:['Undersök det blå skenet','Sök den andra rösten','Följ ljudet av åror',
        flamesDone?'Teckningen är din':'Berätta om båten för arkitekten'][n],
      text:$('tale').textContent,tip:sites[n]?.hint||'Arkitekten står vid byggnadsställningen på kyrkans södra sida.',
      key:n<3?'flame':'arch',
      log:['Rista tecknet i gruset','Foga samman sigillet','Besvara melodin','Tala med arkitekten'].slice(0,n+Number(!!flamesDone))
    };
    const beam={
      title:'Svalans märke',id:'beam',step:b,done:b===3,
      goal:['Undersök vem som ropar','Sök efter ett märke i träet','Visa märket för muraren','Muraren har fått sitt svar'][b],
      text:['Någon visslar högt över kyrkbacken. Mellan stroferna hörs en hammare.',
        'Murarens far lagade taket en vinter. Innan han gick hem lämnade han något åt sin son.',
        'Högst upp, bland timmermännens stämplar, hittade jag två N med en svala emellan.',
        'Nils Nilsson. Hans son har äntligen hittat märket, och nu ska hans barnbarn få se det.'][b],
      tip:b===1?'Ta stegen vid sydvästra hörnet hela vägen till nocken.':'Ropa till muraren från marken vid ställningen, strax öster om stegen.',
      key:b===1?'ladder':'murare',
      log:['Prata med muraren','Undersök nocken','Tala om vad du såg'].slice(0,b)
    };
    const requests={arch:'Arkitekten',vakt:'Vaktmästaren',stone:'Runstenen'};
    const photos=Object.keys(requests).filter(key=>s.photos?.includes(key));
    const key=Object.keys(requests).find(id=>!photos.includes(id));
    const press={
      id:'press',title:'Morgondagens tidning',step:photos.length,done:!key,key,
      goal:key?'Fotografera '+requests[key].toLowerCase()+' · '+photos.length+'/3':'Förstasidan är klar',
      text:key?'Ett brev från redaktionen ligger i väskan. ”Vår fotograf har fått punktering! Kan du fånga arkitekten, vaktmästaren och stenen vid koret? Vi går i tryck i kväll.”':
        'Tre bilder i tryck. Läs tidningen i fotoalbumet och hämta din egen förstasida.',
      tip:{arch:'Arkitekten arbetar vid byggnadsställningen. Ställ dig ett par steg ifrån honom och öppna kameran.',
        vakt:'Vaktmästaren brukar dröja sig kvar på sidan mot biblioteket. Zooma tills sökaren visar hans namn.',
        stone:'Sök på utsidan av korets östra vägg. Vänd kameran mot själva runbandet.'}[key]||'',
      log:photos.map(id=>'Fotograferat · '+requests[id])
    };
    if(s.inquiry?.help)main.log=['Fick låna körens nyckel',...objectives.slice(4,s.st)];
    return {main,flame,beam,press,case:Inquiry.job(s)};
  }
  function focus(){
    const s=state();
    return s.focused??(s.trackFlame?'flame':'main');
  }
  const token=q=>q.id+q.step;
  let destination=null;
  function sync(){
    const list=quests(),s=state();
    let active=list[focus()];
    if(active?.done){
      s.focused=active.id!=='main'&&!list.main.done?'main':'none';
      save();active=list[focus()];
    }
    if(!active||token(active)!==guide)guide='';
    destination=guide?active.key:null;
    document.body.dataset.track=active?.id||'none';
    $('mission').textContent=active?(active.id==='main'?'Huvuduppdrag':'Sidouppdrag')+' · '+active.title:'Uppdrag';
    $('goal').textContent=active?.goal||(Object.values(list).every(q=>q.done)?'Alla uppdrag slutförda':'Välj uppdrag');
    $('beamNote').textContent=list.beam.text;
    $('beamCard').hidden=!s.beam;
    if(last){
      const changed=Object.values(list).find(q=>last[q.id]!==q.step);
      if(changed)notice(changed.done?'Uppdrag slutfört':changed.id==='main'?'Huvuduppdrag uppdaterat':'Sidouppdrag uppdaterat',
        changed.done?changed.title:changed.goal,2.8);
    }
    last=Object.fromEntries(Object.values(list).map(q=>[q.id,q.step]));
  }
  function showMap(viewMap=false){
    stop();release();
    selected=quests()[focus()]?focus():'main';
    hint='';redraw(viewMap);map.showModal();map.scrollTop=0;
  }
  function redraw(viewMap=false){
    const list=quests(),q=list[selected],active=focus()===selected;
    const guided=guide===token(q);
    $('questSheet').hidden=viewMap;$('mapSheet').hidden=!viewMap;
    $('tabJobs').setAttribute('aria-pressed',String(!viewMap));
    $('tabMap').setAttribute('aria-pressed',String(viewMap));
    for(const button of map.querySelectorAll('[data-quest]')){
      const id=button.dataset.quest,job=list[id];
      button.setAttribute('aria-pressed',String(id===selected));
      button.querySelector('small').textContent=job.done?'✓ Slutfört':id===focus()?'◆ Följs':job.step?'Påbörjat':'Tillgängligt';
    }
    $('jobType').textContent=(selected==='main'?'Huvuduppdrag':'Sidouppdrag')+(q.done?' · Slutfört':'');
    $('jobName').textContent=q.title;
    $('jobText').textContent=q.text;
    $('jobGoal').textContent=(q.done?'✓ ':'◇ ')+q.goal;
    $('jobLog').hidden=!q.log.length;
    $('jobLog').open=false;
    $('jobCount').textContent='Avklarade delmål · '+q.log.length;
    $('jobHistory').replaceChildren(...q.log.map(text=>{
      const li=document.createElement('li');li.textContent='✓ '+text;return li;
    }));
    $('jobClue').textContent=q.tip;
    $('jobClue').hidden=hint!==token(q)||q.done;
    $('jobHelp').hidden=q.done;
    $('jobHelp').textContent=guided?'Stäng av vägvisning':hint===token(q)?(q.key?'Visa vägen':'Jämför spår'):'Ledtråd';
    $('jobCase').hidden=q.id!=='case';
    $('jobCamera').hidden=q.id!=='press';
    $('jobCamera').textContent=q.done?'Öppna fotoalbum':'Ta fram kameran';
    $('mapTrack').hidden=q.done;
    $('mapTrack').textContent=active?'Sluta följa':'Följ uppdrag';
    $('mapLight').hidden=count()===0;
    $('mapLight').textContent=state().dusk?'Dagsljus':'Skymning';
    $('mapReplay').hidden=count()!==3;
    if(viewMap){
      const key=destination;
      const goal=key?{x:items[key].reach[0],z:items[key].reach[1]}:null;
      const known=sites.slice(0,count());
      drawMap($('mapArt'),player.position,goal,goal?path(goal):[],known,count());
      $('mapText').textContent=goal?'Streckad linje visar vägen till målet.':'Den blå punkten är du. Vägvisning finns under Ledtråd i uppdragslistan.';
    }
  }
  function follow(id,showWay){
    const q=quests()[id];
    state().focused=id;delete state().trackFlame;
    guide=showWay?token(q):'';save();ui();map.close();
    notice(showWay?'Vägvisning till nästa delmål':q?'Följer uppdrag':'Fri utforskning',q?.title||'Inget uppdrag valt',2.2);
  }
  $('tabJobs').onclick=()=>redraw();
  $('tabMap').onclick=()=>redraw(true);
  for(const button of map.querySelectorAll('[data-quest]'))button.onclick=()=>{
    selected=button.dataset.quest;hint='';redraw();
  };
  $('compass').onclick=()=>showMap(true);
  $('tracker').onclick=()=>showMap();
  $('mapTrack').onclick=()=>follow(selected===focus()?'none':selected,false);
  $('jobHelp').onclick=()=>{
    const q=quests()[selected];
    const key=token(q);
    if(q.id==='case'&&!q.key&&hint===key){$('jobCase').click();return}
    if(guide===key){guide='';sync();redraw()}
    else if(hint===key)follow(selected,true);
    else{hint=key;redraw();$('jobHelp').scrollIntoView({block:'nearest'})}
  };
  $('mapLight').onclick=()=>{
    state().dusk=!state().dusk;save();ui();map.close();
    Lykta.play(state().dusk?[294,440,587]:[587,440,294]);
  };
  return {sync,showMap,target:()=>destination,photograph:()=>focus()==='press',reset(){last=null;guide=hint=''}};
}
