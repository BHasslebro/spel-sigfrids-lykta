// Samma händelse ger både dagboksanteckningen och nästa mål.
// Bygg berättelsen från sparade fynd så att äldre sparningar också får en historik.
function mainStory(s){
  const c=s.inquiry||{},history=[];
  const from=c.help?(c.helpFrom??(c.returned?3:0)):s.st;
  const draw=s.inv.includes('draw'),card=s.inv.includes('card');
  function event(title,text){history.push({title,text})}
  function chapter(goal,key,tip){
    return {title:'Namnet i stenen',id:'main',step:s.st===7&&s.reply?'return':s.st,
      done:s.st===8,goal,key,tip,text:history.at(-1).text,history};
  }
  event('Min första morgon','Jag skulle hjälpa till med en skylt vid domkyrkan. Då ringde det, två korta slag och ett långt. Muraren tappade sin slev, och nu grälar arkitekten och vaktmästaren. Jag såg ett ljus i tornet.');
  if(!s.st)return chapter('Vad hände vid ställningen?','arch','Prata med arkitekten på södra sidan av kyrkan.');
  if(from>=1)event('Fel namn','På skylten skrev arkitekten ”Till minne av Tyke”. Då hörde han en röst från tornet. ”Fel namn.” Vi måste läsa stenen själva innan tidningen kommer.');
  if(s.st===1)return chapter('Vem kan hjälpa mig tyda runorna?','vakt','Fråga vaktmästaren vid biblioteket om runradskortet.');
  if(from>=2)event('Hålet i fickan','Vaktmästaren låste in runradskortet och avritningen i sakristian. Han hade nycklarna när han släppte in muraren. Sedan cyklade han därifrån med ett hål i fickan.');
  if(s.st===2)return chapter('Hitta de försvunna nycklarna','key','Leta i gruset vid foten av ställningen, i sydvästra hörnet.');
  if(from>=3)event('I gruset','Jag hittade knippan vid ställningen. Vilken av alla de här nycklarna går till sakristian?');
  if(s.st===3)return chapter('Lämna tillbaka knippan','vakt','Vaktmästaren väntar på sidan mot biblioteket.');
  if(c.help){
    event('Skolklockan','Elsa ringde för att stoppa sin bror. En elev hade sett att runorna fortsätter långt efter namnet Tyke. Tänk om det är fel namn på skylten?');
    event('Körens nyckel',(c.returned?'Jag lämnade ifrån mig knippan. ':'')+'Elsa lånade mig körens nyckel till sakristian. Med avritningen och runradskortet kan jag pröva elevens idé.');
  }else event('Sakristian','Vaktmästaren fick tillbaka sin knippa. Jag fick låna nyckeln till sakristian. Där finns en avritning som visar de slitna runorna och ett kort som ger mig ljuden.');
  if(s.st===4){
    if(draw||card)event('Mina fynd',draw&&card?'Med kortet och avritningen kan jag läsa även de svagaste tecknen. Ute i dagsljuset syns stenen bäst.':
      draw?'På avritningen fortsätter raden runt hela stenen. Jag saknar fortfarande kortet som visar hur runorna låter.':
      'Kortet ger mig ljuden, men flera tecken på stenen är nästan borta. Hur såg de ut när stenen hittades?');
    return chapter(draw&&card?'Ta med fynden ut':'Undersök sakristian · '+(Number(draw)+Number(card))+'/2','door','Sakristian ligger på korets norra sida. Leta efter avritningen och runradskortet där inne.');
  }
  event('Ett rop år 1813','På avritningens baksida finns en ring av sot och några rader med blekt bläck. ”Jag svarade att vi hade hittat honom.” Vem hittade de när stenen kom fram ur muren?');
  if(s.st===5)return chapter('Vem handlar inskriften om?','stone','Jämför avritningen med runstenen vid korets östra vägg.');
  event('Två namn','Tyke reste stenen. Gunnar, Grims son, var den han ville att vi skulle minnas. Det är Gunnars namn som knappt syns längre.');
  if(s.st===6)return chapter('Gör namnet läsbart igen','stone','Vid stenen finns en pensel och röd färg.');
  event('En gång till','När jag läste Gunnars namn högt svarade en röst från ställningen. ”En gång till.” Där uppe tändes samma lykta som i morse.');
  if(s.st===7&&!s.reply)return chapter('Vem svarade från tornet?','ladder','Stegen vid sydvästra hörnet leder upp till lyktan.');
  const answer={school:'Jag lovade att barnen skulle läsa namnet.',whisper:'Vi viskade namnet tillsammans.',
    bird:'Jag berättade hur länge muraren letat efter sin fars svala.',boat:'Jag visade honom de tre lågorna på teckningen.'};
  event('Vid sjön','I lyktans sken mötte jag Tyke. Han hade lovat att Gunnars namn skulle höras vid sjön så länge stenen gick att läsa. '+(answer[s.reply]||'Jag läste namnet högt för honom.')+' Arkitekten har fortfarande den gamla skylten.');
  if(s.st===7)return chapter('Berätta för arkitekten','arch','Arkitekten väntar vid ställningen på kyrkans södra sida.');
  event('Den sista raden','Jag visade arkitekten ordet ”efter”. Han ville stryka Tyke, men vi hittade ett sätt att behålla båda namnen.');
  event('Nästa morgon','På skylten står det ”Till minne av Gunnar, Grims son”. Under namnet lade arkitekten till en rad. ”Stenen restes av Tyke.”'+
    (c.helpFrom===8?'':c.choice==='class'?' En av Elsas elever läste båda raderna högt.':c.choice==='quiet'?' Någon lämnade blommor där före gryningen. Tidningen nämnde aldrig vem som ringde.':''));
  return chapter('Namnet är räddat',null,'');
}

function storyHistory(list,events){
  list.replaceChildren(...events.map(({title,text})=>{
    const row=document.createElement('li'),heading=document.createElement('strong');
    heading.textContent=title;
    row.append(heading,text);
    return row;
  }));
}

/* Valt uppdrag sparas. Hjälpen gäller bara det steg spelaren bad om. */
function createQuests({state,count,save,ui,release,stop,player,items,path,sites,notice}){
  const $=id=>document.getElementById(id);
  const map=$('atlas');
  let selected='main',guide='',hint='',last=null;
  function quests(){
    const s=state(),n=count(),b=s.beam||0;
    const flamesDone=n===3&&s.sketch;
    const main=mainStory(s);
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
      goal:['Ta reda på vem som visslar','Sök efter ett märke i träet','Visa märket för muraren','Muraren har fått sitt svar'][b],
      text:['Någon visslar högt över kyrkbacken. Mellan stroferna hörs en hammare.',
        'Murarens far lagade taket en vinter. Innan han gick hem lämnade han något åt sin son.',
        'Högst upp, bland timmermännens stämplar, hittade jag två N med en svala emellan.',
        'Nils Nilsson. Hans son vet äntligen var märket finns, och nu ska barnbarnet få se det.'][b],
      tip:b===1?'Ta stegen vid sydvästra hörnet hela vägen till nocken.':'Ropa till muraren från marken vid ställningen, strax öster om stegen.',
      key:b===1?'ladder':'murare',
      log:['Prata med muraren','Undersök nocken','Tala om vad du såg'].slice(0,b)
    };
    const requests={arch:'Arkitekten',vakt:'Vaktmästaren',stone:'Runstenen'};
    const photos=Object.keys(requests).filter(key=>s.photos?.includes(key));
    const key=Object.keys(requests).find(id=>!photos.includes(id));
    const press={
      id:'press',title:s.st===8&&key?'Lördagens tidning':'Morgondagens tidning',step:photos.length,done:!key,key,
      goal:key?'Fotografera '+requests[key].toLowerCase()+' · '+photos.length+'/3':'Förstasidan är klar',
      text:key?s.st===8?'Tidningen kom ut utan mina bilder. ”Skicka dem ändå”, hälsar redaktionen. ”Vi sparar plats på lördagens förstasida.”':'Ett brev från redaktionen ligger i väskan. ”Vår fotograf har fått punktering! Kan du fånga arkitekten, vaktmästaren och stenen vid koret? Vi går i tryck i kväll.”':
        'Tre bilder i tryck. Läs tidningen i fotoalbumet och hämta din egen förstasida.',
      tip:{arch:'Arkitekten arbetar vid byggnadsställningen. Ställ dig ett par steg ifrån honom och öppna kameran.',
        vakt:'Vaktmästaren brukar dröja sig kvar på sidan mot biblioteket. Zooma tills sökaren visar hans namn.',
        stone:'Sök på utsidan av korets östra vägg. Vänd kameran mot själva runbandet.'}[key]||'',
      log:photos.map(id=>'Fotograferat · '+requests[id])
    };
    // Kapitel 2 låses upp när namnet är räddat. Lyktan leder tillbaka till stenen.
    const went=s.k2?.steg>0;
    const lantern=s.st===8?{
      id:'k2',title:'Ljuset över sjön',step:Number(went),done:went,key:went?null:'stone',
      goal:went?'Lyktan har varit i Värend':'Bär lyktan till runstenen',
      text:went?'Lyktan förde mig till stranden vid Östrabo, år 1008. Där väntade Gunnar i sin båt. Jag kan lyfta lyktan vid stenen igen.':
        'Fyra toner hördes från sjön, och lyktans handtag blev varmt. Det blir varmare ju närmare runstenen jag kommer. '+
        (s.grope?'Vaktmästaren sa att mördarnas ledare i Sigfridslegenden också hette Gunnar. Gunnar Gröpe.':'Vaktmästaren står och grubblar på något.'),
      tip:'Runstenen står vid korets östra vägg. Gå dit med lyktan.',
      log:went?['Lyft lyktan vid stenen']:[]
    }:null;
    return {main,flame,beam,press,case:Inquiry.job(s),...(lantern&&{k2:lantern})};
  }
  function focus(){
    const s=state();
    return s.focused??(s.trackFlame?'flame':'main');
  }
  const token=q=>q.id+q.step;
  const kind=id=>id==='main'?'Huvuduppdrag':id==='k2'?'Kapitel 2':'Sidouppdrag';
  let destination=null;
  function sync(){
    const list=quests(),s=state();
    let active=list[focus()];
    if(active?.done){
      s.focused=active.id!=='main'&&!list.main.done?'main':list.k2&&!list.k2.done?'k2':'none';
      save();active=list[focus()];
    }
    if(!active||token(active)!==guide)guide='';
    destination=guide?active.key:null;
    document.body.dataset.track=active?.id||'none';
    $('mission').textContent=active?kind(active.id)+' · '+active.title:'Uppdrag';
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
      button.hidden=!job;
      if(!job)continue;
      button.setAttribute('aria-pressed',String(id===selected));
      button.querySelector('small').textContent=job.done?'✓ Slutfört':id===focus()?'◆ Följs':job.step?'Påbörjat':'Tillgängligt';
    }
    const head=$('nextChapter');if(head)head.hidden=!list.k2;
    $('jobType').textContent=kind(selected)+(q.done?' · Slutfört':'');
    $('jobName').textContent=q.title;
    $('jobText').textContent=q.text;
    $('jobGoal').textContent=(q.done?'✓ ':'◇ ')+q.goal;
    $('jobLog').open=false;
    const history=q.history?.slice(0,-1);
    $('jobLog').hidden=!(history||q.log).length;
    $('jobCount').textContent=history?'Tidigare i berättelsen':'Avklarade delmål · '+q.log.length;
    $('jobHistory').classList.toggle('chronicle',!!history);
    if(history)storyHistory($('jobHistory'),history);
    else $('jobHistory').replaceChildren(...q.log.map(text=>{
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
