function tracingView(sketch,remember,take){
  const box=document.getElementById("tracing");
  const get=id=>box.querySelector("#"+id);
  const paper=get("tracePaper"),frame=get("traceFrame"),light=get("traceLight");
  const zoom=get("traceZoom"),flip=get("traceFlip"),collect=get("traceTake");
  const words=["När vi knackade bort putsen","hörde jag någon ropa.","Jag svarade att vi hade","hittat honom."];
  let lit,back,large,owned;

  function paint(){
    const g=paper.getContext("2d");
    g.setTransform(3,0,0,3,0,0);
    const wash=g.createLinearGradient(0,0,340,175);
    const colors=lit?["#c1904d","#ffedb2","#fff6d0","#efd297","#bf8747"]:["#90714e","#cbb38a","#dfc89f","#c4ac87","#97714d"];
    [0,.16,.52,.9,1].forEach((stop,i)=>wash.addColorStop(stop,colors[i]));
    g.fillStyle=wash;g.fillRect(0,0,340,460);
    // Fasta fibrer och fläckar så att papperet inte ändras när ljuset växlar.
    let seed=73;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    g.fillStyle="#65370818";
    for(let i=0;i<6500;i++)g.fillRect(random()*340,random()*460,random()*2,.6);
    g.strokeStyle="#78471b99";g.lineWidth=1;
    g.strokeRect(9,9,322,442);g.strokeRect(12,12,316,436);
    g.textAlign="center";g.fillStyle="#49331e";
    if(back){
      g.save();
      g.translate(165,76);g.rotate(-.05);
      g.globalAlpha=lit?1:.065;
      g.font="italic 24px Georgia,serif";g.fillText("1813",0,0);
      g.font="italic 19px Georgia,serif";
      words.forEach((s,i)=>g.fillText(s,0,42+i*28));
      g.restore();
      // Sotet ligger tätare längs ena kanten av lyktans fot.
      g.fillStyle="#23190955";
      for(let i=0;i<10500;i++){
        const a=random()*Math.PI*2;
        if(random()<.37+.32*Math.sin(a*3))continue;
        const r=73+(random()-.5)*(7+random()**4*37);
        g.fillRect(178+r*Math.cos(a),326+r*Math.sin(a),random()*2,random()*2);
      }
    }else{
      sketch(g);
      g.font="italic 18px Georgia,serif";g.fillText("Runsten i Wexiö domkyrka",170,407);
      g.globalAlpha=lit?1:.065;
      g.font="italic 17px Georgia,serif";g.fillText("Funnen i östra muren år 1813.",170,433);
      g.globalAlpha=1;
    }
  }
  function update(){
    paint();
    light.setAttribute("aria-pressed",String(lit));
    light.textContent=lit?"I skuggan":"Mot solen";
    flip.textContent=back?"Visa framsidan":"Vänd bladet";
    get("traceHint").textContent=back
      ?lit?"En sotring under orden. 1813. "+words.join(" "):"En ring av sot. Ovanför den skymtar några rader."
      :lit?"Funnen i östra muren år 1813.":"Bläcket har bleknat. Håll bladet mot solen.";
    if(lit&&back)remember();
  }
  function resize(){
    frame.classList.toggle("large",large);
    zoom.textContent=large?"Zooma ut":"Zooma in";
    frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;
    frame.scrollTop=large&&!back&&lit?frame.scrollHeight:0;
  }
  light.onclick=()=>{lit=!lit;update();resize()};
  flip.onclick=()=>{back=!back;update();resize()};
  zoom.onclick=()=>{large=!large;resize()};
  collect.onclick=()=>{box.close();if(!owned)take()};
  box.querySelector(".close").onclick=()=>box.close();
  box.onkeydown=e=>{
    if(e.key.toLowerCase()==="e"&&!e.repeat&&e.target.matches("button"))e.target.click();
  };
  return {
    open(found){
      owned=found;lit=found;large=back=false;
      collect.textContent=found?"Lägg tillbaka i fickan":"Ta avritningen";
      box.showModal();update();resize();light.focus();
    },
    refresh(){if(box.open)paint()}
  };
}
