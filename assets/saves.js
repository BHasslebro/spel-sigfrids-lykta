// Omgång 1 behåller de ursprungliga nycklarna och webbadressen.
const Saves=(()=>{
  const base='sigfrid-1959-v1';
  function slot(id){
    const suffix=id===1?'':'-'+id;
    return {id,key:base+suffix,album:'sigfrid-film-v1'+suffix,
      url:id===1?'1959.html':'1959.html?spel='+id,
      next:id===1?'1008.html':'1008.html?spel='+id};
  }
  function list(){
    const games=[];
    try{
      for(const key of Object.keys(localStorage)){
        const match=/^sigfrid-1959-v1(?:-([1-9]\d*))?$/.exec(key);
        if(!match)continue;
        const game=slot(Number(match[1]||1));
        const s=Lykta.read(key);
        if(game.key===key&&Number.isInteger(s?.st)&&s.st>=0&&s.st<=8&&Array.isArray(s.inv)){
          games.push({...game,stage:s.st,k2:Number.isInteger(s.k2?.steg)?s.k2.steg:0});
        }
      }
    }catch{} // Privat läge kan blockera åtkomst till lagringen.
    return games.sort((a,b)=>b.id-a.id);
  }
  function create(){
    const id=Math.max(1,list()[0]?.id||1)+1;
    const game=slot(id);
    if(!Number.isSafeInteger(id)||localStorage.getItem(game.key)!==null||localStorage.getItem(game.album)!==null)throw Error('Upptagen sparplats');
    localStorage.setItem(game.key,JSON.stringify({st:0,inv:[]}));
    return game;
  }
  const id=Number(new URLSearchParams(location.search).get('spel'));
  return {list,create,current:slot(Number.isSafeInteger(id)&&id>1?id:1)};
})();
