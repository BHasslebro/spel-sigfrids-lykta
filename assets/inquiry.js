/* Ett frivilligt spår i Namnet i stenen. Framstegen är oberoende av nyckelärendet. */
const Inquiry=(()=>{
  const notes={
    bell:['Handklockan','På mässingen sitter en liten bricka med numret K 17.'],
    ledger:['Lånekortet','Tre lån i juni. K 12 till muraren, K 17 till Elsa Lind, K 19 till vaktmästaren.'],
    mason:['Muraren','”Två korta, ett långt. Jag släppte sleven på fläcken. Det är lustigt vad händerna minns.”'],
    lesson:['Skolfröken','Elsa Lind har en egen signal för sin klass. Två korta slag och ett långt betyder att alla ska lägga ner pennorna.']
  };
  const thoughts={
    bell:'K 17… Vem håller reda på alla de här numren?',
    ledger:'Så varje nummer hör ihop med ett namn…',
    mason:'Två korta och ett långt… Det låter ju som en signal.',
    lesson:'Undrar hur länge man minns en sån där skolsignal.'
  };
  const names=Object.keys(notes);
  function job(s){
    const c=s.inquiry||{},found=names.filter(k=>c[k]);
    const ready=c.bell&&c.ledger||c.mason&&c.lesson;
    const key=c.proof?'elsa':ready?null:c.mason?'elsa':c.lesson?'murare':c.bell?'vakt':'bell';
    return {
      id:'case',title:'Vem ringde?',key,done:!!c.choice,
      step:c.choice?6:c.proof?5:found.length,
      goal:c.choice?'Klockans gåta är löst':c.proof?'Fråga Elsa om signalen':ready?'Jämför dina spår i dagboken':key==='vakt'?'Be vaktmästaren visa lånekortet':'Undersök klockslagen',
      text:c.choice?conclusion(c):c.proof?'Jag vill höra Elsa berätta det själv.':
        ready?'Det är något jag känner igen. Jag ska lägga anteckningarna bredvid varandra.':
        c.lesson?'Två korta och ett långt. Tänk om någon på ställningen har gått i hennes klass?':
        c.mason?'Muraren släppte sleven på fläcken. Vem har lärt honom den signalen?':
        'Precis när skylten skulle upp hördes tre slag. Men tornets kläpp ligger på verkstan. Vad var det som ringde?',
      tip:!key?'Välj två anteckningar med samma nummer eller samma rytm.':{
        elsa:(c.lesson||c.proof?'Elsa':'Kvinnan i rött')+' går mellan den södra gången och koret i öster.',
        murare:'Muraren på ställningen hörde slagen. Ropa upp till honom och fråga.',
        bell:'Något blänker i gräskanten vid södra gången, mellan muraren och arkitekten.',
        vakt:'Vaktmästaren håller reda på alla lån. Fråga honom vid biblioteket på kyrkans norra sida.'
      }[key],
      log:found.map(k=>notes[k][0]).concat(c.proof?['Kopplat samman två spår']:[],c.choice?['Hört Elsas berättelse']:[])
    };
  }
  function conclusion(c){
    const why='Elsa ringde för att stoppa skylten i sista stund. ';
    if(c.helpFrom===8)return why+(c.choice==='class'?'Nu får hon visa klassen hur skylten blev.':'Jag håller hennes namn för mig själv.');
    return why+(c.choice==='class'?'Hennes klass ska få läsa den rättade skylten först.':'Jag lovade att hålla hennes namn utanför tidningen.');
  }

  function create({state,save,ui,release,stop,scene,player,items,verbs,figure,texture,renderer,canvas,resize,notice,say,chime}){
    const $=id=>document.getElementById(id);
    const data=()=>state().inquiry||{};
    const write=patch=>{
      state().inquiry={...data(),...patch};
      save();ui();
    };
    const voice=$('thoughtVoice');
    function stopThought(){
      if(!voice.paused)voice.pause();
    }
    addEventListener('ljud',()=>{if(!Lykta.sound)stopThought()});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stopThought()});
    const dialog=$('investigate'),view=$('caseView'),board=$('caseBoard');
    const elsa=figure({role:'elsa',build:{h:.98,w:.91,d:.95},acc:['kjol','har_knut'],
      col:{rock:'#bb2733',kjol:'#452a35',har:'#442721',skjorta:'#fff1d2',hy:'#edb38c'}});
    const dedication=buildDedication(scene,figure,texture);
    const route=[[20.6,16.6],[29,16.6],[35.8,14.4],[35.8,8.5],[35.8,14.4],[29,16.6]];
    let waypoint,wait,phase,hurrying;
    items.elsa={obj:elsa,reach:[0,0],name:'Kvinnan i rött'};
    verbs.elsa='Tala med kvinnan i rött';
    function updateReach(){
      items.elsa.reach=[elsa.position.x,elsa.position.z+1.55];
    }
    function reset(){
      elsa.position.set(route[0][0],0,route[0][1]);elsa.rotation.y=Math.PI/2;
      waypoint=1;wait=0;phase=0;hurrying=false;updateReach();
    }
    reset();
    // Beräkna stegen från filmtiden så att blicken även fungerar vid låg bildfrekvens.
    function glance(t){
      const ease=(a,b)=>THREE.MathUtils.smoothstep(t,a,b);
      const stop=Math.min(t,.6),go=Math.max(0,t-2.15),rise=Math.min(go,.32);
      const distance=1.48*(stop-stop*stop/1.2)+2.05*(rise*rise/.64+go-rise);
      const stride=1-stop/.6+rise/.32;
      const pivot=ease(.42,1.04)-ease(1.63,2.22);
      const look=ease(.23,.82)-ease(1.74,2.28);
      elsa.position.set(23.9-distance,0,route[0][1]);
      elsa.rotation.y=-Math.PI/2-1.42*pivot;
      const u=elsa.userData;
      u.weight=stride;
      Characters.walk(elsa,distance*4.8,stride,2.05,null,0);
      if(u.rig){
        Characters.animate(elsa,t*1000,0,false,0,false);
        u.body.rotation.y-=.32*pivot;
        u.rig.head.rotation.y-=.83*look;
        u.rig.head.rotation.z+=.09*look;
        u.rig.eyebrow.position.y+=.012*look;
      }
      return distance;
    }
    function leave(){
      phase=glance(3)*4.8;
      waypoint=0;wait=0;hurrying=true;updateReach();
    }
    function walk(dt,held){
      const p=elsa.position;
      const close=player.position.distanceTo(p)<1.5;
      const [x,z]=route[waypoint],distance=Math.hypot(x-p.x,z-p.z);
      let moving=false;
      if(!held){
        if(close)elsa.rotation.y=Math.atan2(player.position.x-p.x,player.position.z-p.z);
        else if(wait>0)wait-=dt;
        else if(distance<.03){
          hurrying=false;
          wait=waypoint===0||waypoint===3?5:0;
          elsa.rotation.y=waypoint===0?-1.57:-2.7;
          waypoint=(waypoint+1)%route.length;
        }else{
          const step=Math.min(distance,dt*(hurrying?2.05:1.48));
          const angle=Math.atan2(x-p.x,z-p.z),diff=angle-elsa.rotation.y;
          elsa.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*10);
          p.x+=(x-p.x)*step/distance;p.z+=(z-p.z)*step/distance;
          phase+=step*4.8;moving=true;updateReach();
        }
      }
      Characters.walk(elsa,phase,moving?1:0,1.48,null,dt);
    }
    // Kortet förvaras hos vaktmästaren. Bara den tappade klockan finns i världen.
    const models=evidenceModels(texture);
    const fallen=new THREE.Group(),bell=models.bell.clone();
    fallen.name='Tappad handklocka';
    fallen.position.set(-13.45,0,12.94);
    fallen.rotation.y=.39;
    // Handtagets knopp och klockans kant vilar mot marken.
    bell.scale.setScalar(.32);
    bell.rotation.z=-1.855;
    bell.position.y=.071;
    bell.getObjectByName('Kläpp').rotation.z=.48;
    bell.traverse(o=>{if(o.isMesh)o.castShadow=true});
    // Kontaktskugga även på enheter utan dynamiska skuggor.
    const shade=texture(128,64,g=>{
      function spot(x,y,w,h,opacity){
        g.save();g.translate(x,y);g.scale(w,h);
        const fade=g.createRadialGradient(0,0,0,0,0,1);
        fade.addColorStop(0,'rgba(28,16,5,'+opacity+')');
        fade.addColorStop(1,'rgba(28,16,5,0)');
        g.fillStyle=fade;g.fillRect(-1,-1,2,2);g.restore();
      }
      spot(52,32,51,30,.46);
      spot(38,32,20,19,.6);
      spot(98,32,15,12,.54);
    });
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(.5,.27),
      new THREE.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2;
    shadow.position.y=.003;
    fallen.add(bell,shadow);
    scene.add(fallen);
    items.bell={obj:fallen,reach:[-13.45,14.4],name:'Något blänker i gräset',
      show:()=>!data().bell&&!data().choice};
    verbs.bell='Undersök det som blänker';
    for(const key of ['bell','elsa'])items[key].obj.traverse(o=>o.userData.it=key);

    const studio=new THREE.Scene();studio.background=new THREE.Color(0x10232b);
    const eye=new THREE.PerspectiveCamera(32,1,.01,8);
    eye.position.set(0,.19,2.52);eye.lookAt(0,0,0);
    const keyLight=new THREE.DirectionalLight(0xffe6bc,2.3);
    keyLight.position.set(-2,3,2);
    const rim=new THREE.DirectionalLight(0x91deff,2);
    rim.position.set(2,1,-1);
    studio.add(new THREE.HemisphereLight(0xfff7df,0x997565,1.3),keyLight,rim);
    const surface=$('specimen'),ctx=surface.getContext('2d');
    let current=null,angle=0,dirty=false,drag=null,selected=[];
    const back=()=>Math.cos(angle)<-.77;
    function turn(to){
      angle=to;dirty=true;
      const marked=back();
      $('readMark').disabled=!marked;
      $('caseCaption').textContent=marked?notes[current][1]:current==='bell'?
        'En handklocka ligger på sidan i gräset. Vrid den och leta efter ett märke.':
        'Vaktmästaren tar fram ett kort ur sin anteckningsbok. Vänd på kortet för att se lånen.';
      $('readMark').textContent=data()[current]?'Visa i dagboken':current==='bell'?'Ta med och anteckna':'Anteckna';
    }
    function frame(){
      if(!dirty||!current)return;
      const model=models[current];
      model.rotation.y=angle;
      const ratio=renderer.getPixelRatio();
      if(canvas.width!==640||canvas.height!==640)renderer.setSize(640/ratio,640/ratio,false);
      renderer.render(studio,eye);
      ctx.drawImage(canvas,0,0,640,640);
      dirty=false;
    }
    function open(){
      release();stop();
      if(!dialog.open)dialog.showModal();
      if(!board.hidden)$('caseBack').focus({preventScroll:true});
      dialog.scrollTop=0;
    }
    function inspect(key){
      stopThought();
      current=key;
      for(const model of Object.values(models))studio.remove(model);
      studio.add(models[key]);
      view.hidden=false;board.hidden=true;
      $('caseTitle').textContent=notes[key][0];
      turn(0);open();$('flipMark').focus({preventScroll:true});
    }
    surface.onpointerdown=e=>{
      surface.setPointerCapture(e.pointerId);
      drag={x:e.clientX,angle,id:e.pointerId};
    };
    surface.onpointermove=e=>{
      if(drag?.id===e.pointerId)turn(drag.angle+(e.clientX-drag.x)*Math.PI*1.6/surface.clientWidth);
    };
    surface.onpointercancel=surface.onlostpointercapture=surface.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null};
    $('flipMark').onclick=()=>turn(back()?0:Math.PI);
    dialog.onkeydown=e=>{
      if(current&&['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();turn(angle+(e.key==='ArrowRight'?1:-1)*Math.PI/8);
      }
    };
    dialog.onclose=()=>{
      if(dialog.open)return;
      stopThought();
      current=null;drag=null;resize();
    };
    function record(key){
      if(data()[key])return;
      write({[key]:true});
      Lykta.play([494,622],.025);
      if(data().proof||data().choice){
        notice('Nytt spår i dagboken',notes[key][0]);
        return;
      }
      const line='”'+thoughts[key]+'”';
      if(!current)notice('Nytt spår · '+notes[key][0],line,6);
      if(Lykta.sound&&!document.hidden){
        voice.src='assets/tankar/'+key+'.mp3';
        voice.play().catch(()=>{});
      }
      return line;
    }
    $('readMark').onclick=()=>{
      if(!current||!back())return;
      showBoard(record(current));
    };
    const web=Sparvav.board($('caseCards'));
    function showBoard(line){
      if(!line)stopThought();
      $('caseThought').hidden=!line;
      $('caseThought').textContent=line||'';
      current=null;selected=[];
      view.hidden=true;board.hidden=false;
      $('caseTitle').textContent='Vem ringde?';
      $('suspects').hidden=true;
      const c=data(),keys=names.filter(k=>c[k]);
      $('caseCards').replaceChildren();
      for(const key of keys){
        const button=document.createElement('button');
        const title=document.createElement('b');
        title.textContent=notes[key][0];
        button.innerHTML=Sparvav.sketch(key);button.append(title,document.createTextNode(notes[key][1]));
        button.dataset.note=key;
        button.setAttribute('aria-pressed',String(!!c.proof?.includes(key)));
        button.disabled=!!c.proof;
        button.onclick=()=>{
          stopThought();
          if(selected.includes(key))selected=selected.filter(k=>k!==key);
          else selected=selected.slice(-1).concat(key);
          for(const el of $('caseCards').children)el.setAttribute('aria-pressed',String(selected.includes(el.dataset.note)));
          const pair=selected.join(' ');
          const match=['bell ledger','ledger bell','lesson mason','mason lesson'].includes(pair);
          $('suspects').hidden=!match;
          web.refresh(match?'match':selected.length===2?'no':'');
          $('caseResult').textContent=match?'Vems spår är det?':selected.length<2?'Välj ett spår till.':
            'De här uppgifterna räcker inte för att känna igen den som ringde. Prova ett annat par.';
          if(selected.length===2)$('caseResult').scrollIntoView({block:'nearest'});
          if(match)$('suspects').scrollIntoView({block:'nearest'});
        };
        $('caseCards').append(button);
      }
      $('caseResult').textContent=c.choice?conclusion(c):c.proof?'Spåren leder till Elsa. Varför behövde hon få allas uppmärksamhet?':
        keys.length>=2?'Välj två anteckningar som hör ihop, eller dra en tråd mellan dem.':keys.length?'En enda iakttagelse räcker inte. Vad har andra sett eller hört?':
        'Ingen kunde ringa i tornet. Ändå hörde alla slagen. Någon tappade ett verktyg på ställningen.';
      $('caseBack').textContent=c.proof?'Tillbaka till kyrkbacken':'Fortsätt leta';
      web.refresh(c.proof?'match':'');
      $('caseCounter').textContent=c.choice?'Gåtan löst':c.proof?'Samband hittat':keys.length+' av 4 spår';
      open();
    }
    for(const button of $('suspects').children)button.onclick=()=>{
      if(button.dataset.answer!=='elsa'){
        $('caseResult').textContent='Det namnet stämmer inte med båda spåren. Vem mer var här?';
        return;
      }
      write({proof:selected.slice()});Lykta.play([392,494,659],.034);showBoard();
    };
    $('caseBack').onclick=()=>dialog.close();
    for(const [id,parent] of [['journalCase','journal'],['jobCase','atlas']])$(id).onclick=()=>{$(parent).close();showBoard()};
    function sync(){
      const c=data();
      fallen.visible=items.bell.show();
      dedication.sync(state());
      $('caseCount').textContent=c.choice?'Löst':c.proof?'Samband hittat':names.filter(k=>c[k]).length+' / 4 spår';
      items.elsa.name=c.lesson||c.proof?'Elsa Lind':'Kvinnan i rött';
      verbs.elsa=c.proof&&!c.choice?'Fråga Elsa om klockan':'Tala med '+(c.lesson||c.proof?'Elsa':'kvinnan i rött');
    }
    function confess(choice){
      const s=state(),helpFrom=s.st,help=helpFrom<4,hadKeys=s.inv.includes('key');
      if(help){
        s.inv=s.inv.filter(k=>k!=='key');
        if(!s.inv.includes('skey'))s.inv.push('skey');
        s.st=4;
      }
      write({choice,help,helpFrom,returned:help&&hadKeys});
      const bell=data().bell?'<i>Du räcker tillbaka handklockan. Elsa torkar av gräset från mässingen.</i><br><br>':
        '<i>Elsa berättar att hon tappade klockan när sleven föll. Ni hittar den i gräset vid ställningen.</i><br><br>';
      const keys=data().returned?'<i>Elsa tar emot knippan för att lämna tillbaka den.</i><br><br>':
        helpFrom===2?'<i>Elsa ber muraren leta efter knippan.</i><br><br>':'';
      const reply=helpFrom===8?bell+(choice==='class'?
        'Då tar jag med mina elever hit efter rasten. De ska få se vad deras fråga ledde till.':
        'Tack. Jag vill gärna lägga några blommor vid skylten i lugn och ro.'):
        spoken(choice==='class'?'elsa-klass':'elsa-tyst','',bell);
      if(help)return say('Elsa Lind',[reply,spoken('elsa-koren','',keys)]);
      // Slagen hörs innan Elsa säger att de inte är hennes.
      say('Elsa Lind',[reply,'<i>Långt borta slår en klocka. Två korta slag och ett långt. Elsas handklocka hänger alldeles stilla.</i>',
        spoken('elsa-slag')],null,i=>{if(i===1)chime()});
    }
    function speak(){
      const c=data();
      elsa.rotation.y=Math.atan2(player.position.x-elsa.position.x,player.position.z-elsa.position.z);
      if(c.choice){
        const morning=state().st===8;
        const line=c.helpFrom===8?(c.choice==='class'?'Efter rasten kommer mina elever. Vill du stå här bredvid mig när de läser?':'Blommorna står i vatten. Jag väntar tills fotografen har gått.'):
          c.choice==='class'?(morning?'Hörde du hur de läste? Den tystaste av mina elever var den som började.':'Barnen övar på att läsa högt. Hela vägen till skolan hörs de.'):
          (morning?'Du höll ditt löfte. Jag satte några blommor vid skylten utan att någon såg mig.':'Jag ska plocka några blommor åt honom i morgon. Ingen behöver få veta vem de är från.');
        return say('Elsa Lind',[line]);
      }
      if(c.proof){
        const how=c.proof.includes('bell')?'elsa-kort':'elsa-rytm';
        say('Elsa Lind',[spoken(how),spoken('elsa-elev'),spoken('elsa-spik'),
          state().st===8?'Nu när skylten är rättad … vad får jag berätta för mina elever?':spoken('elsa-ljus')],
          [['Vi håller ditt namn utanför',()=>confess('quiet')],['Låt klassen visa vad de hittade',()=>confess('class')]]);
      }else{
        // Namnet visas först när hon har presenterat sig, annars avslöjar talarraden spåret.
        const who=c.lesson?'Elsa Lind':'Kvinnan i rött';
        const lesson=[c.mason?'Två korta och ett långt… Är det en skolsignal?':'Är du lärarinna?',
          ()=>say('Elsa Lind',[spoken('elsa-signal')],[['Anteckna',()=>record('lesson')]])];
        const brother=['Jag vågar visst. Var är arkitekten?',()=>say(who,[spoken('elsa-bror')],
          [lesson,['Tack, jag ska leta där.']])];
        if(c.lesson){
          // Hon har redan presenterat sig. Låt spelaren fånga upp ledtråden igen.
          return say(who,['Jaså, där är du igen. Får jag gissa? En fråga till.'],
            [['Hur gick signalen nu igen?',()=>say(who,['Två korta och ett långt. Då lägger alla ner pennorna. Fast en och annan hinner sätta punkt.'])],
             ['Var är arkitekten?',()=>say(who,[spoken('elsa-bror')])]]);
        }
        say(who,['Du ser ut som en av mina elever när de har en fråga, men inte riktigt vågar ställa den.'],
          [lesson,brother],null,'elsaGreeting');
      }
    }
    const mason=['Vad hörde du när du tappade sleven?',()=>say('Muraren',
      [spoken('murare-signal')],
      [['Anteckna',()=>record('mason')]])];
    return {elsa,dedication,reset,glance,leave,walk,stopThought,inspect,speak,mason,sync,frame,get active(){return dialog.open},refresh(){dirty=true}};
  }
  return {create,job};
})();

function evidenceModels(texture){
  const group=()=>new THREE.Group();
  const mesh=(parent,geometry,color,x,y,z)=>{
    const m=new THREE.Mesh(geometry,color.isTexture?new THREE.MeshBasicMaterial({map:color}):new THREE.MeshStandardMaterial({color}));
    m.position.set(x,y,z);parent.add(m);return m;
  };
  const rect=(p,w,h,d,c,x,y,z)=>mesh(p,new THREE.BoxGeometry(w,h,d),c,x,y,z);
  const gold=0xe5a34c,wood=0x633824;
  const bell=group(),ledger=group();
  const profile=[[0,.065],[.136,.055],[.205,.008],[.23,-.145],[.263,-.30],[.33,-.406],[.353,-.43],[.351,-.462],[.31,-.456],[.238,-.335],[.175,-.086],[0,-.045]];
  const shell=mesh(bell,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),64),gold,0,0,0);
  shell.material.roughness=.35;shell.material.metalness=.29;
  for(const [y,r] of [[-.39,.324],[-.353,.303],[-.12,.229],[.072,.09],[.43,.068]]){
    mesh(bell,new THREE.TorusGeometry(r,.012,8,48),0xffcf72,0,y,0).rotation.x=Math.PI/2;
  }
  mesh(bell,new THREE.CylinderGeometry(.055,.078,.405,32),wood,0,.262,0);
  mesh(bell,new THREE.SphereGeometry(.086,24,16),wood,0,.478,0);
  const clapper=group();
  clapper.name='Kläpp';
  clapper.position.y=-.045;
  bell.add(clapper);
  mesh(clapper,new THREE.CylinderGeometry(.012,.012,.39,10),wood,0,-.191,0);
  mesh(clapper,new THREE.SphereGeometry(.055,16,12),0x6a4830,0,-.402,0);
  function face(p,w,h,z,map,y=0){
    const plane=mesh(p,new THREE.PlaneGeometry(w,h),map,0,y,z);
    plane.rotation.y=z<0?Math.PI:0;
    return plane;
  }
  const plate=texture(512,200,g=>{
    g.fillStyle='#ffe2a0';g.fillRect(0,0,512,200);
    g.strokeStyle=g.fillStyle='#573821';g.lineWidth=7;g.strokeRect(9,9,494,182);
    g.font='bold 124px Georgia,serif';g.textAlign='center';g.fillText('K 17',256,142);
    for(const x of [44,468]){g.beginPath();g.arc(x,100,10,0,7);g.fill()}
  });
  rect(bell,.314,.121,.03,0x825127,0,-.227,-.245);
  face(bell,.31,.12,-.261,plate,-.227);
  const crest=texture(256,256,g=>{
    g.fillStyle='#803822';g.fillRect(0,0,256,256);g.strokeStyle=g.fillStyle='#f9d689';
    g.lineWidth=6;g.strokeRect(9,9,238,238);g.font='bold 148px serif';g.fillText('V',74,183);
  });
  face(bell,.145,.145,.259,crest,-.201);
  rect(ledger,.79,1.05,.05,0x775332,0,0,0);
  const card=back=>texture(600,800,(g,w,h)=>{
    g.fillStyle=back?'#eddbad':'#22504a';g.fillRect(0,0,w,h);
    g.strokeStyle=g.fillStyle=back?'#423323':'#f8dc96';g.lineWidth=3;
    g.strokeRect(22,22,556,756);g.strokeRect(31,31,538,738);
    g.textAlign='center';g.font='bold 32px Georgia,serif';g.fillText('V Ä X J Ö',300,138);
    g.font='bold 64px Georgia,serif';g.fillText(back?'Utlånat':'Lånekort',300,240);
    if(back){
      g.font='italic 40px Georgia,serif';g.textAlign='left';
      ['K 12    Muraren','K 17    Elsa Lind','K 19    Vaktmästaren'].forEach((line,i)=>{
        const y=360+i*106;g.fillText(line,75,y,458);g.fillRect(70,y+18,456,2);
      });
      g.textAlign='center';g.fillStyle='#903221';
    }else{
      g.font='150px Georgia,serif';g.fillText('❦',300,493);
    }
    g.font='bold 32px Georgia,serif';g.fillText('J U N I    1 9 5 9',300,703);
  });
  face(ledger,.78,1.04,.026,card(false));face(ledger,.78,1.04,-.026,card(true));
  rect(ledger,.28,.064,.08,gold,0,.475,0);
  return {bell,ledger};
}

// Först när namnet är bekräftat kan den nya skylten komma upp vid koret.
function buildDedication(scene,figure,texture){
  const sign=new THREE.Group();
  sign.name='Minnestavlan';
  scene.add(sign);
  sign.position.set(33.95,0,2.38);sign.rotation.y=Math.PI/2-.14;
  function box(width,height,depth,y,color){
    const part=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),new THREE.MeshStandardMaterial({color}));
    part.position.y=y;part.castShadow=true;sign.add(part);
  }
  box(.08,.84,.08,.41,0x42322b);
  box(1.02,.58,.072,1.09,0x59402b);
  const gold=texture(900,480,g=>{
    g.fillStyle='#192e32';g.fillRect(0,0,900,480);
    g.strokeStyle=g.fillStyle='#ffe2a0';g.lineWidth=7;g.strokeRect(12,12,876,456);
    g.textAlign='center';g.font='44px Georgia, serif';g.fillText('T I L L   M I N N E   A V',450,109);
    g.font='bold 114px Georgia, serif';g.fillText('GUNNAR',450,244);
    g.font='italic 56px Georgia, serif';g.fillText('Grims son',450,310);
    g.fillRect(342,344,216,3);g.font='41px Georgia, serif';g.fillText('Stenen restes av Tyke',450,416);
  });
  const enamel=new THREE.Mesh(new THREE.PlaneGeometry(.995,.555),new THREE.MeshBasicMaterial({map:gold}));
  enamel.position.set(0,1.09,.037);sign.add(enamel);
  const bunch=new THREE.Group();
  sign.add(bunch);
  for(let i=0;i<13;i++){
    const angle=i*2.39,r=.06+i*.011;
    const flower=new THREE.Mesh(new THREE.IcosahedronGeometry(.049,1),
      new THREE.MeshLambertMaterial({color:[0xffefd4,0xed7139,0x8770d9][i%3]}));
    flower.position.set(r*Math.cos(angle),.27+Math.sin(angle)*r*.48,.18+r*.48*Math.sin(angle));
    bunch.add(flower);
  }
  const vase=new THREE.Mesh(new THREE.CylinderGeometry(.11,.065,.22,14),new THREE.MeshLambertMaterial({color:0x507764}));
  vase.position.set(0,.11,.18);bunch.add(vase);
  const pupils=[
    [34.63,4.38,.73,'#507aaf','#43271e',true],
    [35.24,4.63,.78,'#315850','#d59d57',false],
    [34.92,1.81,.74,'#c98633','#834731',false]
  ].map(([x,z,h,rock,har,skirt])=>{
    const child=figure({build:{h},acc:skirt?['kjol','har_knut']:['har_kort'],
      col:{rock,har,kjol:'#283355',byxor:'#3b3543',skjorta:'#fff8eb'}});
    child.position.set(x,0,z);child.rotation.y=Math.atan2(33.6-x,3.55-z);
    return child;
  });
  return {
    sync(s){
      sign.visible=s.st===8;
      bunch.visible=s.inquiry?.choice==='quiet';
      for(const child of pupils)child.visible=sign.visible&&s.inquiry?.choice==='class';
    },
    animate(now){
      if(!pupils[0].visible)return;
      const t=Summer.reduced.matches?0:now/1000;
      pupils.forEach((child,i)=>{
        const head=child.userData.body?.getObjectByName('huvud');
        if(!head)return;
        head.scale.setScalar(1.14);
        head.rotation.y=.13*Math.sin(t*.8+i*2);
        head.rotation.x=-.09+.075*Math.cos(t*1.6+i);
        if(!i)child.userData.arms[0].rotation.x=-1.24+Math.sin(t*2)*.08;
      });
    },
    frame(camera,head,withClass){
      const wide=camera.aspect>=1.36;
      const span=withClass?4.1:2.86;
      const distance=Math.max(wide?3.1:3.75,span/(camera.aspect*(wide ? .39 : 1)));
      camera.position.set(34+distance,withClass?2.13:1.65,3.16+distance*.09);
      head.set(34.15,wide ? .91 : .9-distance*.15,withClass?3.21:3.04);
    }
  };
}
