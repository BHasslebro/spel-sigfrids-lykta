if (Lykta.webgl()) {
const $=id=>document.getElementById(id);
const YEARS=[1844,1875,1884,1918,1940,1948,1954,1965,1970,2000];
const ERA={1844:["Efter tomtregleringen","Raka gator efter regleringen. Pilabäcken rinner längs Kanalgatan och Gölen ligger i väster."],
1875:["Wexiö stad och Domprostegården","Järnvägen har kommit, och en ny stadsdel planeras söder om spåren."],
1884:["Förslag till ändrad stadsplan","Kvarteret Park söder om spåren delas i Argus och Vasa. Vid stationen finns en restaurang med park."],
1918:["Stadsingenjörskontorets karta","Kartan skiljer på brädfodrade trähus, putsade hus och stenhus. Gölen är borta."],
1940:["Karta över Växjö stad","Nya torget heter nu Teatertorget, och bussarna går därifrån."],
1948:["Karta över Växjö","Staden växer åt alla håll – Öster, Hov och Norr byggs ut."],
1954:["Stadsingenjörskontorets karta","Begravningsplatsen heter Tegnérkyrkogården. Fler hus av sten i centrum."],
1965:["Turistkarta Växjö","Rekordåren: stora nya hus ersätter gamla gårdar i centrum."],
1970:["Växjö turistkarta","Emigrantinstitutet ligger vid museet söder om spåren."],
2000:["Växjö kommunkarta","Storgatan är gågata och Utvandrarnas hus ligger vid museet."]};
// ---------- kartdata (1844 års koordinater) ----------
// [id, namn-historik, x0,y0,x1,y1, från, till, zon]
const QD=[
["Hornet",[[1844,"Hornet"],[1875,"Hörnet"]],247,347,298,380],["Stenbocken",[[1844,"Stenbocken"],[1875,"Stenbock"]],308,347,401,380],["Thor",[[1844,"Thor"],[1918,"Tor"]],407,348,465,380],["Gripen",0,480,350,587,381],["Inge",0,609,352,655,383],
["Munken",0,308,390,401,457],["Vinaman",0,407,392,465,458],["Gunnar Gröpe",0,480,392,540,460],["Nordstjernan",0,557,395,592,460],["Dacke",0,609,395,655,460],
["Nunnan",0,247,468,298,532],["Klostret",0,308,468,400,532],["Sunaman",0,407,469,465,532],["Residenset",0,490,471,532,512],["Lyckan",0,557,469,590,532],["Djeknen",0,609,469,655,532],
["Stormen",0,247,548,298,617],["Blända",[[1844,"Blända"],[1875,"Blenda"]],308,548,400,617],["Unaman",0,407,549,465,617],["Themis",0,489,575,531,617],["Lejonet",0,557,550,590,617],["Sigfred",[[1844,"Sigfredskvarteret"],[1875,"Sigfrid"]],612,550,672,578],
["Lugnet",0,247,628,298,676],["Sjögren",[[1844,"Sjögren"],[1875,"Håkan Sjögren"]],310,628,400,676],["Magnus",[[1844,"Magnus"],[1875,"Magnus Smek"]],407,628,465,676],["Linné",0,480,634,532,674],["Christina",[[1844,"Christina"],[1940,"Kristina"]],557,628,590,674],
["Kräftan",0,145,286,224,330,1875,0,"w"],["Ansgarius",0,145,347,224,380,1875,0,"w"],["Theatern",[[1875,"Theatern"],[1918,"Teatern"]],145,390,224,458,1875,0,"w"],["Tullen",0,145,468,224,532,1875,0,"w"],["Fries",0,145,548,224,617,1875,1970,"w"],
["Björnen",0,36,286,131,330,1875,0,"w"],["Dockan",[[1875,"Döckan"],[1918,"Dockan"]],36,347,131,380,1875,0,"w"],["Tegnér",0,36,468,131,532,1875,0,"w"],["Ödman",0,36,548,131,617,1875,0,"w"],
["Gladan",0,-79,286,21,330,1875,0,"w"],["Leoparden",0,-79,347,21,380,1875,0,"w"],["Elden",0,-79,390,21,532,1875,0,"w"],
["Bore",0,308,286,464,330,1875,0,"w"],["Mörner",0,480,286,578,330,1875,0,"w"],["Dalen",0,609,286,655,330,1875,0,"w"],
["Ö1",[[1918,""],[1954,"Norrtull"]],682,395,740,460,1918,0,"w"],["Ö2",[[1918,""],[1954,"Ling"]],682,512,740,532,1918,0,"w"],["Ö3",[[1918,""]],682,347,740,383,1918,0,"w"],
["Loke",0,-21,828,40,896,1875,0,"s"],["Vulkan",0,45,828,145,896,1875,0,"s"],["Eko",0,164,828,236,896,1875,0,"s"],["Park",0,250,828,440,896,1875,1884,"s"],["Argus",0,250,828,340,896,1884,0,"s"],["Vasa",0,352,828,440,896,1884,0,"s"],["Neptun",0,450,828,548,896,1875,2000,"s"],
["Pan",0,-21,913,40,986,1875,0,"s"],["Skorpionen",0,45,913,145,986,1875,0,"s"],["Wallqvist",0,164,913,245,986,1875,0,"s"],["Gustaf Adolf",0,255,913,350,986,1875,0,"s"],["Wärend",0,360,913,548,986,1875,0,"s"],
["Svalan",0,-21,1003,40,1058,1875,0,"s"],["Diana",0,45,1003,145,1058,1875,0,"s"],["Herkules",0,164,1003,245,1058,1875,0,"s"],["Skytten",0,255,1003,350,1058,1875,0,"s"],["Olof Skötkonung",0,360,1003,464,1058,1875,0,"s"],
["Haren",0,-21,1071,40,1122,1875,0,"s"],["Orren",0,45,1071,145,1122,1875,0,"s"],["Tjädern",0,164,1071,245,1122,1875,0,"s"],["Viken",0,255,1071,350,1122,1875,0,"s"],
["Ufven",0,-21,1130,40,1181,1875,0,"s"],["Oxen",0,45,1130,145,1181,1875,0,"s"],["Borup",0,164,1130,245,1181,1875,0,"s"]];
// landmärken: id, namn-historik, rect, från, till, typ, höjd, färg, info
const LD=[
["dom",[[1844,"Domkyrkan"]],626,606,672,630,1844,0,"church",0,0,"Enligt legenden står kyrkan där Sigfrid byggde sin första kyrka."],
["gym",[[1844,"Gymnasiet"]],640,578,668,588,1844,1918,"bld",7,"#d9c7a2","Linné gick i skola i Växjö på 1720-talet."],
["bib",[[1918,"Biblioteket"],[1954,"Stadsbiblioteket"]],640,578,668,588,1918,1965,"bld",8,"#c9784e","Biblioteket intill domkyrkan."],
["res",[[1875,"Residenset"]],494,475,528,508,1875,0,"bld",11,"#e3cf96","Landshövdingens residens."],
["themis",[[1884,"Stadshotellet"],[1918,"Stadshuset"],[1940,"Stadshotellet"],[1954,"Polisstationen"],[1970,"Stadskansliet"],[2000,""]],491,577,529,615,1884,0,"bld",14,"#e8dcc2","Kvarteret Themis är uppkallat efter rättvisans gudinna."],
["stn",[[1875,"Järnvägsstationen"]],468,696,522,708,1875,0,"bld",9,"#b8553c","Järnvägen går längs Norra Järnvägsgatan, där Sjögatan låg 1844."],
["gods",[[1918,"Godsmagasinet"]],300,697,360,707,1918,1965,"bld",5,"#d8b45a","Här lastas varorna på tåget."],
["cell",[[1875,""],[1918,"Cellfängelset"],[1954,"Fångvårdsanstalten"]],255,292,292,325,1875,1965,"bld",10,"#b04a35","Stadens fängelse norr om Norra Esplanaden."],
["teater",[[1918,"Teatern"]],198,438,224,458,1918,0,"bld",13,"#d1a06a","Teatern som gav torget dess nya namn."],
["bad",[[1918,"Varmbadhuset"]],198,392,224,410,1918,1965,"bld",9,"#c55a40","Stadens varmbadhus."],
["konsert",[[2000,"Konserthuset"]],150,392,196,410,2000,0,"bld",12,"#d47c4c","Konserthuset vid Nygatan."],
["buss",[[1940,"Busstationen"]],262,440,284,449,1940,1965,"bld",4,"#7f8a8f","Bussarna går från Teatertorget."],
["mus",[[1918,"Smålands museum"]],470,772,520,798,1918,0,"bld",10,"#ebe3d1","Museet söder om järnvägen."],
["bro",[[1918,"Gångbron"]],447,700,453,768,1918,2000,"bld",8,"#3b3d3f","Gångbron av stål över bangården. Härifrån har många fotograferat stationen."],
["emi",[[1970,"Emigrantinstitutet"],[2000,"Utvandrarnas hus"]],525,772,552,798,1970,0,"bld",8,"#c9a173","Här samlas minnet av dem som reste till Amerika."],
["rest",[[1884,"Järnvägsrestaurangen"]],490,778,528,798,1884,1940,"bld",6,"#d6b26a","Restaurang och park vid stationen, enligt 1884 års förslag."],
["las44",[[1844,"Lasarettet"]],502,698,516,724,1844,1875,"bld",6,"#c9a27a","Stadens sjukhus, nere vid sjön."],
["las",[[2000,"Lasarettet"]],455,835,545,890,2000,0,"bld",22,"#d18a5c","Sjukhuset söder om Södra Järnvägsgatan."],
["dprost",[[1844,"Domprostgården"]],492,734,512,752,1844,1875,"bld",5,"#a8372f","Gården där domprosten bor."],
["fattig",[[1844,"Fattighuset"]],688,372,700,392,1844,1875,"bld",5,"#a8372f","Här bor stadens fattiga."],
["skola",[[1844,"Skolan"]],688,498,700,520,1844,1875,"bld",5,"#a8372f","Stadens skolhus vid östra vägen."],
["folk",[[1940,"Folkskolan"],[1954,"Norrtullskolan"]],682,470,706,506,1940,0,"bld",11,"#c7643f","Skolan öster om Skolgatan."],
["el",[[1940,"Elektricitetsverket"]],700,782,716,796,1940,1965,"bld",8,"#9a5a44","Elverket vid sjön."],
["bibv",[[1970,"Biblioteket"]],62,402,112,444,1970,0,"bld",9,"#c77a4e","Biblioteket i parken där Gölen låg."]];
// öppna ytor: id, namn-historik, rect, från, till, typ, info
const OD=[
["stort",[[1844,"Stortorget"]],480,548,540,574,1844,0,"sq","Torget framför Residenset."],
["nya",[[1844,"Nya torget"],[1940,"Teatertorget"]],247,390,298,452,1844,0,"sq","Torget i stadens nordvästra hörn."],
["sjot",[[1844,"Sjötorget"]],540,692,588,712,1844,1875,"sq","Torget vid stranden, dit Smackarebäcken rinner."],
["vtorg",[[1875,"Västra torget"],[2000,"Oxtorget"]],-70,548,21,600,1875,0,"sq","Torget vid Storgatans västra ände."],
["sodtorg",[[1875,"Södra torget"]],360,1071,440,1122,1875,0,"sq","Torget i den nya stadsdelen söder om spåren."],
["kyrkg",[[1844,"Kyrkogården"]],607,590,690,652,1844,1918,"park","Gården runt domkyrkan."],
["linne",[[1918,"Linnéparken"]],600,586,730,772,1918,0,"park","Parken runt domkyrkan och ner mot sjön, uppkallad efter Carl Linnaeus."],
["begr",[[1875,"Begravningsplatsen"],[1954,"Tegnérkyrkogården"]],36,628,224,700,1875,0,"park","Uppkallad efter Esaias Tegnér, skald och biskop i Växjö."],
["golpark",[[1918,"Parken vid Västra Esplanaden"]],50,390,125,455,1918,0,"park","Här låg Gölen på kartorna från 1844 och 1875."],
["willan",[[2000,"Willans park"]],145,548,224,617,2000,0,"park","En park där kvarteret Fries låg."],
["jvpark",[[1884,"Järnvägsparken"]],440,772,552,806,1884,1940,"park","Park vid stationen, enligt förslaget 1884."]];
const PAV=[[226,338,672,692,1844],[-79,280,672,346,1875],[-79,338,226,700,1875],[-25,806,556,1190,1875],[672,340,745,540,1918]];
const RIDDLES=[
{y:1844,t:["Vinaman","Sunaman","Unaman"],q:"Sigfrids tre systersöner fick var sitt kvarter. Hitta <em>Vinaman, Sunaman och Unaman</em> – de ligger på rad mellan två gator.",a:"Alla tre ligger mellan Klostergatan och Kringelgatan, från norr till söder."},
{y:1875,t:["stn"],q:"Där Sjögatan gick visslar det nu i ångan. <em>Var stiger du på tåget?</em>",a:"Järnvägen går längs Norra Järnvägsgatan – där Sjögatan låg 1844."},
{y:1884,t:["Olof Skötkonung"],q:"Enligt legenden döpte Sigfrid kung Olof. Söder om spåren har en ny stadsdel planerats, och <em>kungen har fått ett kvarter</em>.",a:"Kvarteret Olof Skötkonung, i den nya stadsdelen söder om järnvägen."},
{y:1918,t:["themis"],aliases:["Themis"],q:"Rättvisans gudinna har gett namn åt ett kvarter vid Stortorget. Där står nu <em>stadshuset</em>.",a:"Kvarteret Themis – stadshus 1918, stadshotell 1940, polisstation 1954."},
{y:1940,t:["nya"],aliases:["buss"],q:"Ett torg har bytt namn, och <em>bussarna går därifrån</em>. Hitta torget på kartan.",a:"Nya torget heter nu Teatertorget, efter teatern i kvarteret bredvid."},
{y:1948,t:["linne"],q:"Jag är ett grönt rum mellan kyrkan och sjön. <em>Jag bär namnet på en botanist</em> som gick i skola här.",a:"Linnéparken – där stranden och kyrkogården låg 1844."},
{y:1954,t:["golpark"],q:"I väster låg en göl med en kanal till Nya torget. <em>Var låg Gölen?</em>",a:"Gölen blev en park vid Västra Esplanaden. 1970 står biblioteket där."},
{y:1965,t:["begr"],q:"Skalden och biskopen Esaias Tegnér har fått en plats uppkallad efter sig. <em>Vilken?</em>",a:"Tegnérkyrkogården – begravningsplatsen från 1875 års karta."},
{y:1970,t:["emi"],q:"Moberg skrev om dem som reste till Amerika. Vid museet <em>samlas minnet av utvandrarna</em>.",a:"Emigrantinstitutet – år 2000 heter huset Utvandrarnas hus."},
{y:2000,t:["lake"],q:"Enligt legenden sänktes brödernas huvuden i sjön, och ett ljus visade var de låg. <em>För lyktan dit.</em>",a:"Växjösjön. Lyktan har nått målet."}];
// ---------- three ----------
const cv=$("cv"),fig=$("fig");
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(40,1,1,4000);
const CX=330,CZ=640;const P=(x,y)=>[x-CX,y-CZ];
const hemi=new THREE.HemisphereLight(0xfff6ea,0x8eabbc,.62);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe6cb,.66);sun.position.set(-360,410,220);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
Object.assign(sun.shadow.camera,{left:-560,right:560,top:560,bottom:-560,near:10,far:1400});sun.shadow.bias=-.0006;scene.add(sun);
const col=c=>new THREE.Color(c);
let rs=7;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647;
const nameAt=(h,y,def)=>{if(!h)return def;let n=def;for(const [yy,nn] of h)if(y>=yy)n=nn;return n};
const alive=(from,to,y)=>y>=(from||1844)&&(!to||y<to);
// mark
const ground=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),new THREE.MeshLambertMaterial({color:0xb4bd88}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const pick=[];// pickbara objekt
function box(x0,y0,x1,y1,h,color,y=0){const [ax,az]=P(x0,y0),[bx,bz]=P(x1,y1);const m=new THREE.Mesh(new THREE.BoxGeometry(bx-ax,h,bz-az),new THREE.MeshLambertMaterial({color}));m.position.set((ax+bx)/2,y+h/2,(az+bz)/2);m.receiveShadow=true;scene.add(m);return m}
const pav=PAV.map(p=>{const m=box(p[0],p[1],p[2],p[3],.3,0xcdbd98);m.userData.from=p[4];return m});
const rail=box(-140,700,560,806,.35,0xb3a891);
// vatten
function polyMesh(pts,color,h,opac){const s=new THREE.Shape(pts.map(p=>{const[a,b]=P(p[0],p[1]);return new THREE.Vector2(a,-b)}));const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({color,shininess:90,specular:0x99bbcc,transparent:opac<1,opacity:opac}));m.position.y=h;m.receiveShadow=true;scene.add(m);return m}
const lake44=polyMesh([[536,1260],[536,800],[546,764],[560,742],[578,724],[596,714],[612,714],[628,702],[660,690],[688,668],[702,668],[716,684],[740,700],[860,702],[860,1260]],0x397d93,.5,1);
const lakeL=polyMesh([[562,1260],[560,830],[575,800],[610,790],[660,795],[720,805],[860,812],[860,1260]],0x397d93,.5,1);
const pond=polyMesh([[50,392],[78,386],[110,396],[125,420],[118,450],[80,456],[52,440]],0x397d93,.55,1);
const canal=box(120,438,247,443,.6,0x397d93);const pila=box(598,300,603,712,.6,0x6f9eae);
lake44.userData={kind:"water",id:"lake",nm:"Växjösjön",info:"Sjön som enligt legenden gömde brödernas huvuden."};lakeL.userData=lake44.userData;pond.userData={kind:"water",id:"pond",nm:"Gölen",info:"En göl med kanal till Nya torget."};
pick.push(lake44,lakeL,pond);
// kvarter
const quarters=QD.map(d=>{const [id,h,x0,y0,x1,y1,from,to,zone]=d;const m=box(x0,y0,x1,y1,.6,0xd9cbaa);m.userData={kind:"q",id,h,from,to,zone:zone||"c",def:id};pick.push(m);
  return {id,h,x0,y0,x1,y1,from:from||1844,to,zone:zone||"c",mesh:m,u:rnd(),mu:rnd()}});
const opens=OD.map(d=>{const [id,h,x0,y0,x1,y1,from,to,t,info]=d;const m=box(x0,y0,x1,y1,t==="park"?.8:.7,t==="park"?0x6b9566:0xd6c6a4);m.userData={kind:"o",id,h,from,to,info,def:h[0][1]};pick.push(m);return {id,from,to,mesh:m}});
// 1844 begravningsplats (vriden)
const begr44=box(95,585,225,735,.8,0x7d996c);begr44.rotation.y=.22;begr44.userData={kind:"o",id:"begr44",h:[[1844,"Begravningsplatsen"]],from:1844,to:1875,info:"Stadens begravningsplats utanför tullarna.",def:"Begravningsplatsen"};pick.push(begr44);
// Återanvänd samma små texturer på alla hus, även i den tätaste epoken.
function texture(draw, size=128) {
  const tile=document.createElement('canvas');
  tile.width=tile.height=size;
  draw(tile.getContext('2d'),size);
  const map=new THREE.CanvasTexture(tile);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  return map;
}
const facade=texture(g=>{
  g.fillStyle='#fffaed';g.fillRect(0,0,128,128);
  g.fillStyle='#d2c8b7';g.fillRect(0,0,128,10);g.fillRect(0,114,128,14);
  for(let x=14;x<128;x+=36){
    g.fillStyle='#fff';g.fillRect(x,38,25,53);
    g.fillStyle='#4b433b';g.fillRect(x+3,41,19,46);
    g.fillStyle='#ffeab9';g.fillRect(x+11,41,2,46);g.fillRect(x+3,57,19,3);
  }
});
const tiles=texture(g=>{
  g.fillStyle='#fff';g.fillRect(0,0,128,128);
  g.fillStyle='#c9b9ae';
  for(let i=0;i<128;i+=8){g.fillRect(i,0,1,128);g.fillRect(0,i,128,1)}
});
const terrain=texture((g,s)=>{
  g.fillStyle='#eff3e1';g.fillRect(0,0,s,s);
  for(let i=0;i<32000;i++){
    const x=Math.random()*s,y=Math.random()*s;
    g.fillStyle=i%2?'#bfb77321':'#74795416';
    g.fillRect(x,y,1+Math.random()*5,1+Math.random()*3);
  }
},512);
terrain.repeat.set(10,10);
ground.material.map=terrain;
// ---------- hus (instansierade) ----------
const lots=[];
function makeLots(q){const W=q.x1-q.x0,H=q.y1-q.y0;const add=(side,t,L)=>lots.push({q,side,t,L,u:rnd(),e:rnd(),h:rnd(),c:rnd(),d:rnd(),k:0,cur:null,nxt:null});
  const along=(len,f)=>{let t=1;while(t<len-6){const L=7+rnd()*8;if(t+L>len-1){if(len-1-t>5)f(t,len-1-t);break}f(t,L);t+=L+.6+rnd()*1.2}};
  along(W,(t,L)=>add(0,t,L));along(W,(t,L)=>add(2,t,L));along(H-20,(t,L)=>add(1,t+10,L));along(H-20,(t,L)=>add(3,t+10,L));
  if(W>60&&H>50)for(let i=0;i<2;i++)lots.push({q,slab:i,u:rnd(),e:0,h:rnd(),c:rnd(),d:rnd(),k:0,cur:null,nxt:null})}
quarters.filter(q=>!["Residenset"].includes(q.id)).forEach(makeLots);
const N=lots.length;
const unit=new THREE.BoxGeometry(1,1,1);unit.translate(0,.5,0);
const roofG=new THREE.BufferGeometry();{const v=[-.5,0,-.5,.5,0,-.5,.5,1,0,-.5,1,0, -.5,0,.5,.5,0,.5,.5,1,0,-.5,1,0, -.5,0,-.5,-.5,1,0,-.5,0,.5, .5,0,-.5,.5,0,.5,.5,1,0];
  const idx=[0,2,1,0,3,2, 4,5,6,4,6,7, 8,10,9, 11,12,13];roofG.setAttribute("position",new THREE.Float32BufferAttribute(v,3));roofG.setIndex(idx);roofG.computeVertexNormals()}
const walls=new THREE.InstancedMesh(unit,new THREE.MeshLambertMaterial({map:facade}),N);roofG.setAttribute("uv",new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1, 0,0,1,0,1,1,0,1, 0,0,.5,1,1,0, 0,0,1,0,.5,1],2));
const roofs=new THREE.InstancedMesh(roofG,new THREE.MeshLambertMaterial({map:tiles,side:THREE.DoubleSide}),N);
walls.castShadow=roofs.castShadow=true;walls.receiveShadow=true;scene.add(walls,roofs);pick.push(walls,roofs);
const share={1844:[0,0,0],1875:[.03,.12,0],1884:[.05,.16,0],1918:[.18,.45,0],1940:[.28,.5,0],1948:[.3,.5,0],1954:[.36,.48,0],1965:[.42,.45,.16],1970:[.45,.43,.28],2000:[.48,.44,.3]};
const dens={c:{1844:.82,1875:.85,1884:.87,1918:.92,1940:.95,1948:.95,1954:.96,1965:.96,1970:.96,2000:.96},w:{1875:.4,1884:.5,1918:.72,1940:.88,1948:.9,1954:.93,1965:.95,1970:.95,2000:.95},s:{1875:.08,1884:.22,1918:.55,1940:.82,1948:.88,1954:.92,1965:.95,1970:.95,2000:.95}};
const PALW={wood:["#a33a2c","#b4442f","#d2b05a","#c79c56","#8e3b2f","#e0cf9e"],plaster:["#e3d3b0","#d8c39a","#eadcc0","#c9b28a","#e7c99a"],stone:["#b86848","#c47b55","#d9c7a8","#a95a40","#cdbb9b"],modern:["#c8c3b8","#b2ada3","#d6d0c4","#a5a8ab"]};
const PALR={wood:["#5b4136","#6b3a2e","#4e4a46"],plaster:["#8f3f2f","#9c4a36","#6e6a66"],stone:["#7b3c2e","#5f6266","#8f4433"],modern:["#7f7f7c","#8d8a84"]};
function spec(l,y){const q=l.q;if(!alive(q.from,q.to,y))return null;const sh=share[y];const modern=q.zone!=="s"&&q.mu<sh[2];
  if(l.slab!==undefined){if(!modern)return null;const W=q.x1-q.x0,H=q.y1-q.y0;const x0=q.x0+6,x1=q.x1-6,y0=l.slab?q.y0+H*.55:q.y0+6,y1=l.slab?q.y1-6:q.y0+H*.45;
    return{type:"modern",x0,y0,x1,y1,h:14+l.h*10,wc:PALW.modern[(l.c*4)|0],rc:null}}
  if(modern)return null;const dz=(dens[q.zone]||{})[y]||0;if(l.e>dz)return null;
  let type=l.u<sh[0]?"stone":l.u<sh[0]+sh[1]?"plaster":"wood";if(y===1844)type="wood";
  const depth={wood:7,plaster:9,stone:11}[type];const fl={wood:1+(l.h>.6),plaster:2+(l.h>.5),stone:3+(l.h>.55)}[type];const h=fl*3.4+.6;
  let x0,y0,x1,y1;const t=l.t,L=l.L;if(l.side===0){x0=q.x0+t;x1=x0+L;y0=q.y0+.8;y1=y0+depth}else if(l.side===2){x0=q.x0+t;x1=x0+L;y1=q.y1-.8;y0=y1-depth}else if(l.side===1){y0=q.y0+t;y1=y0+L;x0=q.x0+.8;x1=x0+depth}else{y0=q.y0+t;y1=y0+L;x1=q.x1-.8;x0=x1-depth}
  if(LD.some(d=>d[8]!=="church"&&alive(d[6],d[7],y)&&x0<d[4]&&x1>d[2]&&y0<d[5]&&y1>d[3]))return null;// inga hus inuti landmärken
  const pw=PALW[type],pr=PALR[type];return{type,x0,y0,x1,y1,h,wc:pw[(l.c*pw.length)|0],rc:pr[(l.d*pr.length)|0],rh:type==="wood"?3.2:type==="plaster"?2.6:1.8,rot:l.side===1||l.side===3}}
const dummy=new THREE.Object3D(),tmpC=new THREE.Color();
function place(i,s,f){if(!s||f<=0.001){dummy.scale.set(0,0,0);dummy.position.set(0,-50,0);dummy.rotation.set(0,0,0);dummy.updateMatrix();walls.setMatrixAt(i,dummy.matrix);roofs.setMatrixAt(i,dummy.matrix);return}
  const [ax,az]=P(s.x0,s.y0),[bx,bz]=P(s.x1,s.y1);dummy.rotation.set(0,0,0);dummy.position.set((ax+bx)/2,.6,(az+bz)/2);dummy.scale.set(bx-ax,s.h*f,bz-az);dummy.updateMatrix();walls.setMatrixAt(i,dummy.matrix);
  if(s.rc){dummy.position.y=.6+s.h*f;if(s.rot){dummy.rotation.y=Math.PI/2;dummy.scale.set(bz-az,s.rh*f,bx-ax)}else dummy.scale.set(bx-ax,s.rh*f,bz-az);dummy.updateMatrix();roofs.setMatrixAt(i,dummy.matrix)}
  else{dummy.scale.set(0,0,0);dummy.updateMatrix();roofs.setMatrixAt(i,dummy.matrix)}}
function paint(i,s){if(!s)return;walls.setColorAt(i,tmpC.set(s.wc));roofs.setColorAt(i,tmpC.set(s.rc||"#777"))}
// träd
const trees=[];
function treeAt(x,y,from,to,s){trees.push({x,y,from,to,s:s||1,f:0})}
for(const q of quarters){const n=Math.floor((q.x1-q.x0)*(q.y1-q.y0)/700);for(let i=0;i<n;i++){const r=rnd();treeAt(q.x0+14+rnd()*(q.x1-q.x0-28),q.y0+14+rnd()*(q.y1-q.y0-28),q.from,r<.5?1965:r<.75?1940:0,.7+rnd()*.5)}}
for(const o of OD.filter(o=>o[8]==="park")){const [,,x0,y0,x1,y1,from,to]=o;const n=(x1-x0)*(y1-y0)/260;for(let i=0;i<n;i++)treeAt(x0+4+rnd()*(x1-x0-8),y0+4+rnd()*(y1-y0-8),from,to,.8+rnd()*.7)}
for(let x=-75;x<672;x+=9)treeAt(x,341,1875,0,.8);for(let y=286;y<700;y+=9)treeAt(138,y,1875,0,.8);for(let x=-20;x<550;x+=9)treeAt(x,999,1875,0,.8);
for(let i=0;i<900;i++){const x=-260+rnd()*1150,y=180+rnd()*1150;const inTown=(x>-85&&x<760&&y>270&&y<1195);if(!inTown)treeAt(x,y,1844,0,1+rnd()*.9)}
for(let i=0;i<70;i++)treeAt(100+rnd()*120,600+rnd()*120,1844,1875,.8);
const treeG=new THREE.IcosahedronGeometry(1,1);treeG.translate(0,1.6,0);
const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.21,1.8,5).translate(0,.9,0),new THREE.MeshLambertMaterial({color:0x663c28}),trees.length);
scene.add(trunks);
const treeM=new THREE.InstancedMesh(treeG,new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),trees.length);treeM.castShadow=true;scene.add(treeM);
trees.forEach((t,i)=>{treeM.setColorAt(i,tmpC.set(["#4d835d","#93a64d","#b27437","#628b43","#d9a14d"][Math.floor(rnd()*5)]))});
// landmärken
const marks=LD.map(d=>{const [id,h,x0,y0,x1,y1,from,to,type,ht,color,info]=d;const g=new THREE.Group();const [ax,az]=P(x0,y0),[bx,bz]=P(x1,y1);const w=bx-ax,dd=bz-az;
  if(type==="church"){const mat=new THREE.MeshLambertMaterial({color:0xe6dfd0}),roofM=new THREE.MeshLambertMaterial({color:0x4f7a6e});
    const nave=new THREE.Mesh(new THREE.BoxGeometry(w-10,12,dd-6),mat);nave.position.set(5,6,0);g.add(nave);
    const r=new THREE.Mesh(roofG,roofM);r.scale.set(w-10,7,dd-6);r.position.set(5,12,0);g.add(r);
    for(const s of[-1,1]){const tw=new THREE.Mesh(new THREE.BoxGeometry(7,22,7),mat);tw.position.set(-w/2+5,11,s*6);g.add(tw);const sp=new THREE.Mesh(new THREE.ConeGeometry(4.6,20,4),roofM);sp.rotation.y=Math.PI/4;sp.position.set(-w/2+5,32,s*6);g.add(sp)}}
  else{const m=new THREE.Mesh(new THREE.BoxGeometry(w,ht,dd),new THREE.MeshLambertMaterial({color}));m.position.y=ht/2;g.add(m);
    if(ht<14){const r=new THREE.Mesh(roofG,new THREE.MeshLambertMaterial({color:0x6b3a2e,side:THREE.DoubleSide}));if(w<dd){r.rotation.y=Math.PI/2;r.scale.set(dd,4,w)}else r.scale.set(w,4,dd);r.position.y=ht;g.add(r)}}
  g.position.set((ax+bx)/2,.6,(az+bz)/2);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.userData={kind:"l",id,h,info,from,to,def:h[0][1]}}});scene.add(g);
  g.traverse(o=>{if(o.isMesh)pick.push(o)});return{id,from,to,g,f:0,x:(ax+bx)/2,z:(az+bz)/2,top:type==="church"?40:ht+4}});
// Blender-modeller (glTF). Lådorna ovan står kvar tills modellen har laddats.
const DOM_TRAPPGAVEL=1850;// teckningen 1821 visar barockhuven, fotot 1870–75 trappgavlarna; exakt år okänt
const DOM_SPIROR=1959;// renoveringen 1957–59 gav spirorna
const MODELS={};
function loadModels(){if(!THREE.GLTFLoader)return;const ld=new THREE.GLTFLoader();
  const get=(file,ok,bad)=>{const b64=window.SIGFRID_MODELS&&window.SIGFRID_MODELS[file.split("/").pop()];
    if(!b64)return ld.load(file,ok,undefined,bad);const bin=atob(b64),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);ld.parse(buf.buffer,"",ok,bad)};
  const put=(file,markId,mx,my,key)=>get(file,g=>{const m=marks.find(m=>m.id===markId),root=g.scene;const [x,z]=P(mx,my);root.scale.setScalar(1);
    const u=locations.get(markId);root.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.userData=u;pick.push(o)}});
    root.position.set(x-m.g.position.x,0,z-m.g.position.z);if(!MODELS[markId]){MODELS[markId]={};for(const c of[...m.g.children]){m.g.remove(c);const i=pick.indexOf(c);if(i>=0)pick.splice(i,1)}}
    MODELS[markId][key]=root;m.g.add(root);renderer.shadowMap.needsUpdate=true;showVariants()},e=>console.warn("modell saknas",file));
  for(const v of["1821","trappgavel","spiror"])put(`models/domkyrkan_${v}.glb`,"dom",645.6,618,v);
  put("models/stationen.glb","stn",482,712,"hus");put("models/gangbron.glb","bro",450,734,"hus");put("models/museet.glb","mus",495,785,"hus");put("models/stadshotellet.glb","themis",510,596,"hus")}
function showVariants(){const d=MODELS.dom;if(!d)return;const v=year>=DOM_SPIROR?"spiror":year>=DOM_TRAPPGAVEL?"trappgavel":"1821";for(const k in d)d[k].visible=k===v}
// tåg
const train=new THREE.Group();{const lm=new THREE.MeshLambertMaterial({color:0x2b2b2b}),cm=new THREE.MeshLambertMaterial({color:0x7a3328});
  const loco=new THREE.Mesh(new THREE.BoxGeometry(14,6,5),lm);loco.position.set(0,3.6,0);train.add(loco);const ch=new THREE.Mesh(new THREE.CylinderGeometry(1,1,4),lm);ch.position.set(4,8,0);train.add(ch);
  for(let i=1;i<4;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(14,6,5),cm);c.position.set(-i*16,3.6,0);train.add(c)}train.scale.setScalar(.6);scene.add(train)}
const tracks=[];for(const dz of[-4,4]){const m=box(-140,732+dz-.6,560,732+dz+.6,.5,0x4a4038);tracks.push(m)}
const smoke=[];const smokeM=new THREE.MeshLambertMaterial({color:0xdddddd,transparent:true,opacity:.6});for(let i=0;i<14;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(1.6,6,5),smokeM);s.visible=false;scene.add(s);smoke.push({m:s,t:i/14})}
// lykta
const lt=(()=>{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,"rgba(255,246,210,1)");gr.addColorStop(.25,"rgba(255,206,110,.9)");gr.addColorStop(1,"rgba(255,170,60,0)");g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const lantern=new THREE.Sprite(new THREE.SpriteMaterial({map:lt,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));lantern.scale.set(26,26,1);scene.add(lantern);
const lLight=new THREE.PointLight(0xffc870,1.6,160,1.6);scene.add(lLight);
const L={pos:new THREE.Vector3(0,60,0),to:new THREE.Vector3(0,60,0)};
// ---------- år och övergångar ----------
let year=1844,T=1;const yrIdx=y=>YEARS.indexOf(y);
function applyYear(y,instant){
  year=y;renderer.shadowMap.needsUpdate=true;
  $("eraY").textContent=y;$("eraT").textContent=ERA[y][1];
  scene.background=col("#b7cfd5");
  scene.fog=new THREE.Fog(0xc0d3d5,600,1540);
  ground.material.color.set(y<1918?"#8eaa76":"#779b6c");
  dirty=true;
  for(const p of pav){p.visible=y>=p.userData.from;p.material.color.set(y<1918?"#d9be91":y<1965?"#baafa0":"#9fa4a0")}
  for(const p of smoke)p.m.visible=y>=1875&&y<1965;
  rail.visible=tracks[0].visible=tracks[1].visible=train.visible=y>=1875;lake44.visible=y<1875;lakeL.visible=y>=1875;pond.visible=canal.visible=y<1918;pila.visible=y===1844;begr44.visible=y<1875;
  for(const q of quarters){q.mesh.visible=alive(q.from,q.to,y);q.mesh.material.color.set(y<1918?"#a8b87d":"#bbb69e")}
  for(const o of opens)o.mesh.visible=alive(o.from,o.to,y);
  for(const l of lots){l.nxt=spec(l,y);l.chg=JSON.stringify(l.nxt)!==JSON.stringify(l.cur)}
  T=instant?1:0;if(instant){lots.forEach((l,i)=>{l.cur=l.nxt;paint(i,l.cur);place(i,l.cur,1)});walls.instanceMatrix.needsUpdate=roofs.instanceMatrix.needsUpdate=true;if(walls.instanceColor)walls.instanceColor.needsUpdate=roofs.instanceColor.needsUpdate=true}
  for(const b of $("time").children)b.setAttribute("aria-pressed",+b.dataset.y===y);
  if(instant){
    for(const m of marks){m.f=alive(m.from,m.to,y)?1:0;m.g.visible=!!m.f;m.g.scale.y=Math.max(.001,m.f)}
    for(const t of trees)t.f=-1;
    stepTrees(2);
  }
  showVariants();if(names)buildLabels();refreshInfo()}
function stepAnim(dt){if(T>=1)return;T=Math.min(1,T+dt/1.4);if(reduced.matches)T=1;
  lots.forEach((l,i)=>{if(!l.chg)return;const t=Math.min(1,Math.max(0,T*1.5-l.d*.5));if(t<.5){place(i,l.cur,1-t*2)}else{if(l.cur!==l.nxt){l.cur=l.nxt;paint(i,l.cur)}place(i,l.cur,(t-.5)*2)}});
  if(T>=1)lots.forEach((l,i)=>{if(l.chg){l.cur=l.nxt;paint(i,l.cur);place(i,l.cur,1);l.chg=false}});
  walls.instanceMatrix.needsUpdate=roofs.instanceMatrix.needsUpdate=true;if(walls.instanceColor)walls.instanceColor.needsUpdate=roofs.instanceColor.needsUpdate=true}
function stepTrees(dt){let ch=false;trees.forEach((t,i)=>{const want=alive(t.from,t.to,year)?1:0;if(t.f!==want){t.f+=Math.sign(want-t.f)*Math.min(Math.abs(want-t.f),dt*1.5);ch=true;
    const [x,z]=P(t.x,t.y);dummy.rotation.set(0,0,0);dummy.position.set(x,.6,z);const s=t.s*4.1*t.f;dummy.scale.set(s,s*1.3,s);dummy.updateMatrix();treeM.setMatrixAt(i,dummy.matrix);trunks.setMatrixAt(i,dummy.matrix)}});
  if(ch)trunks.instanceMatrix.needsUpdate=treeM.instanceMatrix.needsUpdate=true;
  for(const m of marks){const want=alive(m.from,m.to,year)?1:0;if(m.f!==want){m.f+=Math.sign(want-m.f)*Math.min(Math.abs(want-m.f),dt*1.2);m.g.scale.set(1,Math.max(.001,m.f),1);m.g.visible=m.f>.01}}}
// ---------- kamera ----------
const cam={goal:null};
const reduced=matchMedia("(prefers-reduced-motion:reduce)");
function homeView(){
  const first=year===1844;
  return {yaw:-.40,pitch:topView?1.45:.86,dist:(first?535:850)*(topView?1.22:1),tx:first?106:23,tz:first?-125:-15};
}
function centerMap(){cam.goal=homeView();dirty=true}
$("center").onclick=centerMap;
$("plus").onclick=()=>cam.goal={dist:Math.max(90,cam.dist*.7)};
$("minus").onclick=()=>cam.goal={dist:Math.min(1500,cam.dist*1.35)};

function applyCam(){const p=Math.max(.18,Math.min(1.45,cam.pitch));cam.pitch=p;cam.dist=Math.max(90,Math.min(1500,cam.dist));
  camera.position.set(cam.tx+Math.sin(cam.yaw)*Math.cos(p)*cam.dist,Math.sin(p)*cam.dist,cam.tz+Math.cos(cam.yaw)*Math.cos(p)*cam.dist);camera.lookAt(cam.tx,0,cam.tz)}
const ptrs=new Map();let drag=null,moved=0;
cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});drag={b:e.button,shift:e.shiftKey};moved=ptrs.size>1?10:0;cam.goal=null;$("tip").hidden=true});
cv.addEventListener("pointermove",e=>{const p=ptrs.get(e.pointerId);if(!p){hover(e);return}const dx=e.clientX-p.x,dy=e.clientY-p.y;moved+=Math.abs(dx)+Math.abs(dy);
  if(ptrs.size===2){const [a,b]=[...ptrs.values()];const d0=Math.hypot(a.x-b.x,a.y-b.y);p.x=e.clientX;p.y=e.clientY;const [c,d]=[...ptrs.values()];const d1=Math.hypot(c.x-d.x,c.y-d.y);if(d1&&d0)cam.dist*=d0/d1;pan(dx/2,dy/2);return}
  p.x=e.clientX;p.y=e.clientY;if(drag&&(drag.b===2||drag.shift))pan(dx,dy);else{cam.yaw-=dx*.006;cam.pitch+=dy*.005}});
const end=e=>{ptrs.delete(e.pointerId);if(ptrs.size===0){if(moved<6&&e.button===0&&e.type==="pointerup")click(e);drag=null}};
cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);cv.addEventListener("contextmenu",e=>e.preventDefault());
fig.addEventListener("wheel",e=>{if(e.target.closest("#info"))return;e.preventDefault();cam.dist*=Math.exp(e.deltaY*.0012);cam.goal=null},{passive:false});
function pan(dx,dy){const k=cam.dist/900;const c=Math.cos(cam.yaw),s=Math.sin(cam.yaw);cam.tx+=(-dx*c-dy*s)*k;cam.tz+=(dx*s-dy*c)*k;cam.tx=Math.max(-500,Math.min(500,cam.tx));cam.tz=Math.max(-450,Math.min(600,cam.tz))}
let topView=false;
$("viewBtn").onclick=()=>{
  topView=!topView;
  cam.goal={pitch:topView?1.45:.86};
  $("viewBtn").setAttribute("aria-pressed",topView);
};
addEventListener("keydown",e=>{
  if(document.querySelector('dialog[open]'))return;
  const i=yrIdx(year);
  if(e.key==="ArrowRight"&&i<9)go(YEARS[i+1]);
  if(e.key==="ArrowLeft"&&i>0)go(YEARS[i-1]);
  if(e.key==="Escape")clearSelection();
  if(e.key==="+")$("plus").click();
  if(e.key==="-")$("minus").click();
});
// ---------- plocka ----------
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function hit(e){const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
  const hs=ray.intersectObjects(pick.filter(o=>{let p=o;while(p){if(!p.visible)return false;p=p.parent}return true}),false);
  for(const h of hs){if(h.object===walls||h.object===roofs){const l=lots[h.instanceId];if(l&&l.cur&&l.nxt)return quarterData(l.q);continue}const u=h.object.userData;if(u&&u.kind)return u}return null}
const quarterData=q=>q.mesh.userData;
const nm=u=>u.id==="lake"||u.id==="pond"?u.nm:nameAt(u.h,year,u.def);
function hover(e){if(names)return;const u=hit(e),tip=$("tip");if(!u||!nm(u)){tip.hidden=true;cv.style.cursor="grab";return}const r=fig.getBoundingClientRect();tip.hidden=false;tip.style.left=(e.clientX-r.left)+"px";tip.style.top=(e.clientY-r.top)+"px";
  tip.innerHTML="";tip.textContent=(u.kind==="q"?"kv. ":"")+nm(u);cv.style.cursor="pointer"}
let sel=null;
cv.onpointerleave=()=>$("tip").hidden=true;
function click(e){const u=hit(e);if(u)choose(u);else clearSelection()}
function history(u){if(!u.h)return"";const seen=[];let last=null;for(const y of YEARS){if(!alive(u.from,u.to,y))continue;const n=nameAt(u.h,y,u.def);if(n&&n!==last){seen.push(`${y}: ${n}`);last=n}}return seen.length>1?"Namn genom tiden – "+seen.join(" · "):""}
function refreshInfo(){if(!sel)return;const u=sel,n=nm(u);
  if(u.kind==="q"&&!alive(u.from,u.to,year)){$("infoH").textContent=nameAt(u.h,u.from||1844,u.def);$("infoP").textContent=`Kvarteret finns inte på kartan ${year}.`;$("infoHist").textContent=history(u);return}
  $("infoH").textContent=(u.kind==="q"?"Kvarteret ":"")+(n||"Utan namn");
  const q=quarters.find(q=>q.id===u.id);let txt=u.info||"";if(q){const ls=lots.filter(l=>l.q===q&&l.nxt);const c={wood:0,plaster:0,stone:0,modern:0};ls.forEach(l=>c[l.nxt.type]++);
    txt=c.modern?`Moderna storhus har ersatt de gamla gårdarna. `:ls.length?`${ls.length} hus på modellen: ${c.wood} av trä, ${c.plaster} putsade, ${c.stone} av sten.`:"Ännu obebyggt – bara utstakade tomter.";
    if(["Unaman","Sunaman","Vinaman"].includes(u.id))txt+=" Uppkallat efter en av Sigfrids systersöner."}
  $("infoP").textContent=txt;$("infoHist").textContent=history(u)}
// Platsnamn är också knappar. Prioritera gåtans platser vid kollisioner.
let names=true, labels=[], dirty=true;
const pv=new THREE.Vector3();
function buildLabels(){
  $('labels').replaceChildren();labels=[];dirty=true;
  if(!names)return;
  for(const u of locations.values()){
    const name=nm(u);
    if(!name||!alive(u.from,u.to,year))continue;
    const v=targetPos(u.id);
    if(!v)continue;
    const el=document.createElement('button');
    el.className='lbl'+(u.kind==='q'?'':' lm');
    el.textContent=name;
    el.onclick=()=>choose(u);
    $('labels').append(el);
    labels.push({el,v,u});
  }
  for(const l of labels){l.w=l.el.offsetWidth;l.h=l.el.offsetHeight}
}
function placeLabels(){
  if(!dirty)return;
  dirty=false;
  const w=fig.clientWidth,h=fig.clientHeight, origin=fig.getBoundingClientRect();
  const used=[];
  for(const el of document.querySelectorAll('.panel:not([hidden]),.tools,.zoom')){
    const r=el.getBoundingClientRect();
    if(r.width)used.push([r.left-origin.left,r.top-origin.top,r.right-origin.left,r.bottom-origin.top]);
  }
  const riddle=current();
  const priority=l=>riddle?.t.includes(l.u.id)?0:l.u.kind==='q'?2:1;
  labels.sort((a,b)=>priority(a)-priority(b));
  const pin=$('beacon');
  pin.hidden=true;
  if(hint){
    pv.copy(targetPos(hint)).project(camera);
    const x=(pv.x+1)*w/2,y=(1-pv.y)*h/2;
    if(pv.z<1&&x>20&&x<w-20&&y>35&&y<h){
      pin.hidden=false;
      pin.style.transform=`translate(${x-23}px,${y-40}px)`;
      used.push([x-28,y-44,x+28,y+9]);
    }
  }
  for(const l of labels){
    pv.copy(l.v).project(camera);
    const x=Math.round((pv.x+1)*w/2-l.w/2),y=Math.round((1-pv.y)*h/2-l.h/2);
    const right=x+l.w,bottom=y+l.h;
    const hidden=pv.z>1||x<3||right>w-3||y<3||bottom>h-3||used.some(([a,b,c,d])=>x<c+4&&right>a-4&&y<d+4&&bottom>b-4);
    l.el.hidden=hidden;
    if(hidden)continue;
    l.el.classList.toggle('got',st.found.includes(l.u.id));
    l.el.style.transform=`translate(${x}px,${y}px)`;
    used.push([x,y,right,bottom]);
  }
}
$('namesBtn').onclick=()=>{names=!names;$('namesBtn').setAttribute('aria-pressed',names);buildLabels()};
document.fonts.ready.then(buildLabels);
const locations=new Map(pick.map(m=>m.userData).filter(u=>u.kind).map(u=>[u.id,u]));
function targetPos(id){
  const q=quarters.find(q=>q.id===id);
  if(q)return new THREE.Vector3((q.x0+q.x1)/2-CX,6,(q.y0+q.y1)/2-CZ);
  const m=marks.find(m=>m.id===id);
  if(m)return new THREE.Vector3(m.x,m.top+4,m.z);
  const o=OD.find(o=>o[0]===id);
  if(o)return new THREE.Vector3((o[2]+o[4])/2-CX,5,(o[3]+o[5])/2-CZ);
  const coords={lake:[675,855],pond:[88,425],begr44:[160,660]}[id];
  if(coords){const [x,z]=P(...coords);return new THREE.Vector3(x,4,z)}
}
// Sparformatet är kompatibelt med den ursprungliga resan.
const stored=Lykta.read('sigfrid-v1');
let st={i:0,found:[],done:false}, solved=false,hint=null;
if(stored && RIDDLES[stored.i] && Number.isInteger(stored.i)){
  st.i=stored.i;
  st.done=stored.done===true;
  if(st.i===0 && Array.isArray(stored.found))st.found=RIDDLES[0].t.filter(t=>stored.found.includes(t)).slice(0,2);
}
const save=()=>Lykta.store('sigfrid-v1',st);
const current=()=>st.done?null:RIDDLES[st.i];
function toast(text){
  const el=$('toast');
  el.textContent=text;el.classList.add('on');
  clearTimeout(toast.timer);
  toast.timer=setTimeout(()=>el.classList.remove('on'),2600);
}
function fold(collapse){
  $('mission').hidden=collapse;
  $('fold').setAttribute('aria-expanded',!collapse);
  dirty=true;
}
$('fold').onclick=()=>fold(!$('mission').hidden);
function showRiddle(){
  const r=current(), prev=RIDDLES[st.i-1];
  dirty=true;
  $('counter').textContent=(st.done?10:st.i)+' / 10';
  $('hintBtn').hidden=solved||st.done;
  $('goBtn').hidden=!solved&&!st.done;
  for(const b of $('time').children){
    b.classList.toggle('goal',+b.dataset.y===r?.y);
    b.classList.toggle('got',st.done||+b.dataset.y<r?.y);
  }
  if(st.done){
    $('riddle').innerHTML='Ljuset har nått sjön. <em>Alla tio sigill är dina.</em> Du kan nu utforska staden fritt.';
    $('goBtn').textContent='Börja om resan';
  } else if(solved){
    $('riddle').innerHTML=`<b>Sigill ${st.i} · ${prev.y}</b>${prev.a}`;
    $('goBtn').textContent='Res till '+r.y;
  } else {
    $('riddle').innerHTML=`<b>${r.y} · Gåta ${st.i+1}</b>${r.q}`+
      (r.t.length>1?`<small>Funna kvarter · ${st.found.length} av ${r.t.length}</small>`:'');
    $('hintBtn').innerHTML=Lykta.icon('lamp')+(year!==r.y?'Tillbaka till '+r.y:'Visa med lyktan');
  }
}
function choose(u){
  if(!u)return;
  $('tip').hidden=true;
  sel=u;refreshInfo();
  const r=current();
  if(r?.aliases?.includes(u.id))u=locations.get(r.t[0]);
  if(!r||solved||year!==r.y||!r.t.includes(u.id)){
    $('info').hidden=false;dirty=true;
    if(r&&!solved&&year!==r.y)toast('Lyktan väntar år '+r.y+'.');
    else if(r&&!solved)toast('Leta vidare · '+nm(u));
    return;
  }
  if(st.found.includes(u.id)){toast('Du har redan hittat '+nm(u)+'.');return}
  clearSelection();hint=null;
  L.to.copy(targetPos(u.id));L.to.y+=16;burst=1.5;
  st.found.push(u.id);
  if(st.i===0 && st.found.length<r.t.length)centerMap();
  if(st.found.length===r.t.length){
    st.found=[];solved=true;
    if(st.i===RIDDLES.length-1)st.done=true;
    else st.i++;
    Lykta.play([392,494,587,784]);
    toast('Rätt! '+nm(u));
  } else {
    Lykta.play([440,659]);
    toast(nm(u)+' hittat!');
  }
  save();fold(false);showRiddle();
  if(st.done){
    burst=3;
    dialog('Ljuset över sjön','Du har följt lyktan genom tio kartor och 156 år. Enligt legenden visade ett ljus över Växjösjön var Sigfrids systersöner låg. Deras namn finns kvar i kvarteren där du började din resa.','Utforska staden');
  }
}
function clearSelection(){
  sel=null;$('info').hidden=true;$('tip').hidden=true;$('toast').classList.remove('on');dirty=true;
}
$('dismiss').onclick=clearSelection;
let burst=0;
$('hintBtn').onclick=()=>{
  const r=current();
  if(year!==r.y){go(r.y);return}
  clearSelection();
  hint=r.t.find(id=>!st.found.includes(id));
  L.to.copy(targetPos(hint));L.to.y+=16;
  cam.goal={tx:L.to.x,tz:L.to.z,dist:Math.min(cam.dist,340),pitch:.92};
  Lykta.play([330,494]);
  toast('Tryck på lyktan för att välja platsen.');
};
$('beacon').onclick=()=>choose(locations.get(hint));
function confirmReset(){
  $('help').close();
  dialog('Börja om resan?','Dina sigill och fynd i tidsresan raderas. Dina andra äventyr påverkas inte.','Börja om',()=>{
    st={i:0,found:[],done:false};solved=false;save();go(1844);fold(false);centerMap();
  });
}
$('restart').onclick=confirmReset;
$('goBtn').onclick=()=>st.done?confirmReset():go(current().y);
function go(y){
  clearSelection();hint=null;solved=false;
  if(y!==year){
    applyYear(y,false);centerMap();
    Lykta.play([294,392]);
  }
  showRiddle();
}
function dialog(title,copy,button,action){
  $('dlgBody').innerHTML=`<h2 id="dlgTitle">${title}</h2><p>${copy}</p><button class="action primary" id="ok">${button}</button>`;
  $('ok').onclick=()=>{$('dlg').close();action?.()};
  $('dlg').showModal();
}
$('time').innerHTML=YEARS.map(y=>`<button data-y="${y}" aria-pressed="false">${y}</button>`).join('');
for(const b of $('time').children)b.onclick=()=>go(+b.dataset.y);
// ---------- loop ----------
function resize(){
  const w=fig.clientWidth,h=fig.clientHeight;
  if(!w||!h)return;
  const aside=document.querySelector('.quest');
  const offset=getComputedStyle(aside).position==='absolute'?aside.offsetWidth*.47:0;
  renderer.setSize(w,h,false);camera.fov=w<600?55:41;
  camera.setViewOffset(w,h,-offset,0,w,h);
  dirty=true;
}
const ro=new ResizeObserver(resize);ro.observe(fig);resize();
let previous='';
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
let last=performance.now(),tt=0;
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;tt+=dt;
  if(cam.goal){const g=cam.goal,k=reduced.matches?1:1-Math.pow(.001,dt);for(const key in g)cam[key]+=(g[key]-cam[key])*k;if(Object.keys(g).every(key=>Math.abs(g[key]-cam[key])<.002)){Object.assign(cam,g);cam.goal=null}}
  const state=[cam.tx,cam.tz,cam.pitch,cam.yaw,cam.dist].join();
  if(previous!==state){dirty=true;previous=state}
  if(reduced.matches&&!dirty&&T===1&&!renderer.shadowMap.needsUpdate){
    requestAnimationFrame(loop);
    return;
  }
  applyCam();
  if(T<1){stepAnim(dt);stepTrees(T===1?1:dt);renderer.shadowMap.needsUpdate=true}
  // lykta
  if(!solved&&!hint&&!st.done&&burst<=0){
    L.to.set(cam.tx+Math.sin(tt*.4)*30,40+Math.sin(tt)*4,cam.tz+Math.cos(tt*.4)*30);
  }
  if(reduced.matches){L.pos.copy(L.to);burst=0}
  L.pos.lerp(L.to,1-Math.pow(.15,dt));const bob=Math.sin(tt*2.2)*2;lantern.position.set(L.pos.x,L.pos.y+bob,L.pos.z);lLight.position.copy(lantern.position);
  const pulse=solved||st.done?1.4+Math.sin(tt*5)*.4:1;lantern.scale.setScalar(26*pulse*(burst>0?1+burst*.6:1));lLight.intensity=1.1*pulse;if(burst>0)burst=Math.max(0,burst-dt*.6);
  // tåg
  if(train.visible){const s=(tt*.05)%2,f=s<1?s:2-s;const x=-120+f*660;const [,z]=P(0,732);train.position.set(x,.6,z);train.rotation.y=s<1?0:Math.PI;
    const steam=year<1965;smoke.forEach(p=>{p.t=(p.t+dt*.5)%1;p.m.visible=steam;p.m.position.set(x+(s<1?4:-4)-(s<1?1:-1)*p.t*20,9+p.t*18,z+Math.sin(p.t*6)*2);p.m.scale.setScalar(.6+p.t*2.2)});smokeM.opacity=.55}
  renderer.render(scene,camera);placeLabels();requestAnimationFrame(loop)}
applyYear(current()?.y||2000,true);
Object.assign(cam,homeView());
L.pos.set(cam.tx,40,cam.tz);
showRiddle();loadModels();requestAnimationFrame(loop);
}
