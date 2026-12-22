# Kapitel 2 – Ljuset över sjön

> Värend, midsommar omkring år 1008. Två män heter Gunnar. Sägnen minns den ena. Stenen minns den andra.

Det här är spelmanuset till kapitel 2 i *Sigfrids lykta*. Det tar vid där [Runorna vid koret](kyrkbacken.md) slutar och knyter an till [seriens röda trådar](manus.md). Manuset är skrivet för att kunna byggas med samma verktyg som kapitel 1: samtal med `say`, röstsatta repliker i `assets/repliker`, uppdrag i `assets/quests.js` och korta mellanfilmer.

## I korthet

| | |
|---|---|
| **Börjar** | När lyktan drar spelaren bakåt i tiden från kyrkbacken, kvällen efter att skylten rättats. |
| **Plats** | Östrabo vid Växjösjöns strand, där domkyrkan står i dag. Prästernas träkyrka, Gunnars båtlänning, gården Hov och skogen norrut. |
| **Tid i berättelsen** | Fyra dagar och tre nätter kring midsommar. |
| **Spelaren** | Sommarhjälpen från 1959. I Värend kallas spelaren *lyktbäraren*. |
| **Kärnfråga** | *Vilken Gunnar?* Sägnen säger att Sigfrids systersöner dödas. Spelaren kan inte ändra det. Men spelaren kan avgöra vem som blir ihågkommen för vad. |
| **Ton** | Filmisk spänning för hela familjen. Våldet sker utanför bild. Det som syns är ljus, ljud och människor som väljer. |
| **Speltid** | Två till tre timmar. |

### Premissen

Runstenen Sm 10 säger att Tyke reste stenen efter *Gunnar, Grims son*, och ber Gud hjälpa hans själ. Sigfridslegenden, nedskriven på 1200-talet, säger att Sigfrids systersöner dödades av värendsbor *under ledning av Gunnar Gröpe*.

Kapitel 2 leker med tanken att det var två olika män. Den ena ledde överfallet. Den andra rodde ut i mörkret för att systersönerna inte skulle bli liggande på sjöns botten. Tyke skrev faderns namn och en kristen bön på stenen för att ingen skulle förväxla dem, och kallade sig själv *viking* av samma skäl. Det är spelets fria tolkning. Se [Fakta och fri tolkning](#fakta-och-fri-tolkning).

## Byggstatus

[1008.html](../1008.html) är spelbar från vassen till hornsignalen från Hov. Hela akt 1 är byggd. I akt 2 finns 2.1 och den del av 2.2 som utspelar sig vid kyrkan och sjön. Hov, Gröpes gård, Vinamans frågor, tinget och resten av kapitlet återstår. Det slutar med ett kort som sammanfattar vad spelaren bär med sig till tinget.

- **Övergången.** Efter rättningen i kapitel 1 visas delmålet *Bär lyktan till runstenen* under rubriken Kapitel 2 i uppdragslistan. Vid stenen faller skymningen, tornklockan slår två korta och ett långt, Elsa ropar om spelaren har löst *Vem ringde?*, och lyktan tänds av sig själv. *Lyft lyktan* öppnar `1008.html` i samma spelomgång.
- **Figurer.** Gunnar, Unaman, Sunaman, Vinaman, Ylva och Gröpe har egna Meshy-modeller, se [Figurernas modeller](#figurernas-modeller). Tyke använder modellen från kapitel 1 och spelaren sommarhjälpens.
- **Röster.** Filmen och alla namngivna figurers repliker fram till hornet är röstsatta. Barnens korta svar vid brasan, Sunamans påminnelse om vilka toner som saknas och spelarens egna repliker visas bara som text. Inspelade är berättaren, Gunnar, Tyke, Unaman, Sunaman, Vinaman, Ylva, Uno, Gröpe och lyktbärarens tankar. Se [Inspelat för akt 1](#inspelat-för-akt-1).
- **Klockan och psalmen.** Båda spelas i världen, inte i en ruta. Spelaren drar i klockrepet med musen eller håller ned mellanslag: två korta ryck och ett långt drag. Vid brasan sjunger Sunaman fyra toner som landar på en melodilinje. Spelaren svarar med klockan, vinden, årtaget och svalan, med musen eller tangenterna 1–4. Knapparnas ordning avslöjar inte melodin, och ringar och linje gör att den kan spelas utan ljud.
- **Budkaveln och spårtavlan.** Lyktan följer musen över träet, och bokstäverna kan skrivas på tangentbordet. I dagboken är varje spår ett papper med en teckning. Spelaren klickar på två papper eller drar en tråd mellan dem.
- **Sparning.** Akt 1 sparar `S.k2={steg,fragat,toner,sag,klocka,slut,sunamanTalat,vaka,syn}`. `steg` går från 0 (filmen) till 7 (akten är slut). `sag` är svaret till Unaman i 1.6, `'ja'` eller `'nej'`. Båda varianterna av steg 7 kan gå vidare med *Vila till gryningen* oavsett `slut`. Unaman minns svaret vid kyrkan nästa dag.
- **Akt 2.** Steg 8 är gryningen. `runor` räknar rätt avlästa runor (0–10). Steg 9 börjar när orden är tolkade och Unaman tagit hand om käppen. I `spar` markeras fynd med `kavel`, `ylva`, `bat`, `kniv` och `kalk`. `bevis` är det spår (`ylva` eller `bat`) spelaren har valt att jämföra med budkaveln. Vid steg 10 har Gunnar sett avritningen. Hornet har ljudit och det går att samla återstående spår. Nästa scen bör erbjuda färden till Hov även vid omladdning på steg 10.
- **Vakan.** `assets/vakan.js` styr Gröpes besök i 1.4. Valet sparas i `vaka` som `'sjung'` eller `'altare'` och ändrar dagboken och vad Unaman säger vid kyrkan dagen efter. Sparningar från före vakan saknar fältet och får det gamla samtalet om kalken. Gröpes replik på tinget i 2.3 återstår.
- **Folket mellan scenerna.** Alla som syns går att prata med, och de minns vakan. Barnen från vakan står kring brasan i steg 4 och 5. Tyke heter *Mannen med kniven* tills Gunnar presenterar honom vid bryggan eller han själv gör det i 1.5. Det sparas i `tyke`. I steg 8 är Gunnar och båten ute på sjön, som han säger i 2.2. `hornEnd()` öppnar slutkortet på steg 10.
- **Ljus och prestanda.** Brasan är en låga ritad i en shader, ett glödsken, en glödbädd och 16 gnistor. Solens skuggkarta ritas om högst 30 gånger per sekund, både här och på Kyrkbacken. Granarna kastar ingen skugga i skuggkartan, eftersom deras skuggor redan är bakade i marken. Slumptalen i `assets/varend-world.js` styr var träd och stenar hamnar. Lägger man till nya slumpade detaljer ska de ha en egen följd, annars flyttas hela landskapet.

### Lyktan och rodden i scen 1.1

Båda lyktorna i kapitel 2 har samma bygel. I `assets/varend-rig.js` följer handtaget knogarna på högerhanden medan lyktan pendlar under handen. L lyfter armen. Kapitel 1 behåller sin ring.

Gunnar ror med seglet beslått. I `assets/varend.js` följer kroppen båtens rörelse och armarna söker sig till årskaften. Vid bryggan läggs årorna i båten. Märket på förstäven används även i akt 2. Båtens fasta detaljer byggs som en gemensam geometri i `assets/varend-world.js`. Speglingen i sjön använder ett eget lager med lägre upplösning.

Mobiltestet `rowing` i `tests/smoke.py` kontrollerar grepp och lyft, båda händerna under rodd, kamerans utsnitt, samtalet med Gunnar och ankomsten till bryggan. Testet `passage` följer hela färden med kamerastyrning, kontrollerar att sparningen ligger kvar på steg 1 ute på sjön och testar skymningen både med och utan överhopp.

### Vakan i scen 1.4

Scenen spelas inne i träkyrkan med egna kameravinklar. Samtalets sidor driver handlingen: varje sida ställer figurerna och kameran på rätt plats, så den som bläddrar snabbt eller går bakåt hamnar ändå rätt. Gröpe och tre barn hämtas när steg 4 börjar. Gröpe syns bara under vakan, barnen även vid brasan före och efter. Barnen är Ylvas och Vinamans modeller med annan längd och andra kläder.

Kalken byggs av `chalice()` i `assets/varend-world.js` och är samma föremål som i 2.2. `cup` i `assets/varend-rig.js` lyfter Gröpes högra arm och sluter fingrarna om skaftet, `heft` väger kalken upp och ner. Brasans ljuskälla lyser från altaret under scenen, så inga nya ljus behövs.

Testet `vakan` i `tests/smoke.py` spelar tonerna och båda valen, kontrollerar att kalken följer handen, att valet sparas och att Unaman minns det i 2.2. Det prövar även en sparning från före vakan. Testet `neighbours` pratar med barnen vid brasan, följer när Tyke får sitt namn, kontrollerar att Gunnar är borta i gryningen och läser slutkortet.

### Figurernas modeller

De sex figurerna togs fram som Tyke i kapitel 1, men med fingerben:

- en referensbild i T-pose med Nano Banana 2 Lite
- en modell med T3 Preview, 15 000 trianglar som mål, och textur med N1
- en riggkontroll
- riggning med Mixamo-skelettet och fingerben

Gröpe riggades direkt, utan separat riggkontroll. Han kostade 28 Meshy-krediter och de andra 29 var, totalt 173. Riggningen fick figurens längd i meter, så modellerna är i meter och står i T-pose.

`models/*.glb` är Meshys riggade export med 13 600–14 600 trianglar. Texturen är krympt till 1024 × 1024 pixlar, JPEG med kvalitet 92. De inbäddade versionerna ligger i `models/varend.js`, som bara `1008.html` laddar.

| Figur | Längd | Referens | Modell | Riggkontroll | Riggning |
|---|---:|---|---|---|---|
| Gunnar | 1,80 m | `01a28f8b-ba8f-7399-9196-43d4a0c7186d` | `01a28f8c-6d66-7018-9f00-6a844d347d10` | `01a28f8d-ca06-7518-bdb6-5e79bc284ab2` | `01a28f8e-bea5-71b2-acee-bd6d7c888c06` |
| Unaman | 1,80 m | `01a28f8b-c167-7134-a277-1b2be92a3d4c` | `01a28f8c-996e-7110-b75e-e909fcd89428` | `01a28f8d-dddf-7393-8a4c-d07e6bb26de8` | `01a28f8e-d13b-7788-9e2e-aa4dd6660917` |
| Sunaman | 1,76 m | `01a28f8b-c85f-7723-b586-cfe7f7180938` | `01a28f8c-a19e-762d-9629-36bdaca21a31` | `01a28f8d-e0ee-7279-b49d-e667044822cf` | `01a28f8e-e74a-709b-9be4-c0be33ecee4b` |
| Vinaman | 1,60 m | `01a28f8b-ceb7-73c1-8eb2-c050004464c5` | `01a28f8c-a978-7304-839e-5cbd182b40ff` | `01a28f8d-e444-73d9-9d95-7d296edd32d0` | `01a28f8e-fa28-76eb-b6a6-acad9199c030` |
| Ylva | 1,38 m | `01a28f8b-d647-741c-abaf-3e753b36d00e` | `01a28f8c-b1ec-7669-b671-da535206bf7d` | `01a28f8d-e793-7579-be94-a138d7ce0223` | `01a28f8f-0dd4-774b-b064-428b9d1d7af2` |
| Gröpe | 1,84 m | `01a29d0e-0ba7-7740-8e31-6ad2cf00cffc` | `01a29d0f-8864-7330-a432-b6c2868fe69f` | – | `01a29d10-5369-72fb-9122-a0f131addc13` |

Rollistan `CAST` i `assets/varend.js` anger modellens höjd (`rest`), munnens höjd (`mouth`) och hur långt fram i ansiktet käken börjar (`mouthZ`). Alla mått är i meter. `face` skalar käkrörelsen från Tykes modellenheter till meter. Unamans skelett har några extra ben för korset, som spelet inte använder. Byter du en modell måste munnens läge mätas om. Kör sedan:

```bash
python3 blender/packa.py varend.js gunnar.glb unaman.glb sunaman.glb vinaman.glb ylva.glb grope.glb
```

## Lyktans regler

Reglerna gäller i hela serien och förklaras aldrig rakt ut. Spelaren upptäcker dem.

1. **Lyktan tänds när ett namn håller på att glömmas**, och någon säger det högt.
2. **Det finns bara en lykta.** När den möter sig själv i en annan tid brinner båda med samma låga.
3. **Lyktan ändrar inte det som har hänt.** Den kan bara påverka vad som blir ihågkommet.
4. **Tidsskimmer.** Håller spelaren upp lyktan syns samma plats i en annan tid som ett blekt skimmer. I kapitel 2 är det oftast kyrkbacken 1959.

## Från 1959 till 1008

Kapitlet låses upp när kapitel 1 är slutfört (`S.st===8`).

1. Morgonen efter rättningen hörs Gunnars vissling från sjön och lyktans handtag blir varmt i spelarens hand.
2. Vaktmästaren nämner att mördarnas ledare i Sigfridslegenden också hette Gunnar, Gunnar Gröpe. Har spelaren inte pratat med honom står det i uppdraget att han grubblar på något.
3. Ett nytt delmål dyker upp: *Bär lyktan till runstenen*. Handtaget blir varmare ju närmare stenen spelaren kommer. Vid Sm 10 faller skymningen. Där ringer det i tornet, två korta slag och ett långt, fast kläppen fortfarande ligger på verkstan. Har spelaren lovat Elsa tystnad eller låtit klassen läsa hörs hon på avstånd: ”Det där var inte jag.”
4. Lyktan tänds av sig själv. Spelaren väljer *Lyft lyktan* och vaknar i vassen. Inledningsfilmen finns i dagboken under *Se prologen*.

## Inledningsfilm (ca 95 sekunder)

Berättarrösten är densamma som i kapitel 1 (`fiBRSxpuB9VRZSuD2Mna`). Musiken bygger på klockrytmen två korta och ett långt, och på Gunnars fyra toner. Filmen återanvänder domkyrkans tre modeller från *Tidsresan* för resan bakåt. Den säger inte vilken Gunnar som är vilken. Den ställer kapitlets fråga och lämnar svaret åt spelaren.

| Tid (s) | Bild | Berättaren |
|---:|---|---|
| 0 | Kyrkbacken i skymning. Lyktan i spelarens hand speglas i stenens röda runor. | Namnet på stenen var räddat. |
| 5 | Närbild på lågan. Den lutar mot sjön, fast det är vindstilla. | Men lyktan visste något som ingen på kyrkbacken visste. |
| 10 | Kameran sjunker genom sjöns spegelyta. Spirorna 1959 löses upp. | För nästan tusen år sedan levde två män vid Växjösjön som hette Gunnar. |
| 17 | Domkyrkan byter skepnad bakåt: trappgavlarna, det vita tornet från 1821, sedan bara skog. | |
| 23 | Kameran följer Gunnar över den mörka sjön. Ett årtag hörs, följt av fyra visslade toner. | |
| 30 | Titelkort över dimma. | *Värend. Midsommar, omkring år 1008.* |
| 34 | Långt norrut. En källa i gryningsljus. En gammal man i biskopskåpa öser vatten över en kung. | I Västergötland döper en engelsk biskop en kung. |
| 42 | Biskopen ser upp, som om han hört något. | Han heter Sigfrid. Hemma i Värend har han lämnat sina tre systersöner. |
| 50 | En liten träkyrka vid stranden. Tre unga män tänder ljus: en allvarlig, en som sjunger, en som skrattar. | Unaman. Sunaman. Vinaman. |
| 57 | Lyktan hänger i träkyrkans takbjälke. Den har samma sotring som i tornet 1959. | Och en lykta som aldrig får slockna. |
| 63 | Skogen. Facklor rör sig mellan träden. En hand ristar runor i en käpp: ᚴᚢᚾᛅᚱ. | |
| 70 | Hov. En gammal man vid ett eldfat. En annan man ler i skuggan. | Sägnen minns en Gunnar. |
| 77 | En runsten som ännu inte är rest ligger i gräset vid stranden. | Stenen minns en Gunnar. Var det samma man? |
| 84 | Spelaren vaknar i vassen med lyktan i handen. Dimma. Fyra toner hörs på vattnet. | |
| 92 | Titel: *Ljuset över sjön*. | |

## Rollista

Röst-ID anges för de roller som redan har en röst. Nya röster föreslås med en beskrivning som kan användas direkt i ElevenLabs röstdesign.

| Roll | Ålder | Vem | Röst |
|---|---|---|---|
| **Lyktbäraren** (spelaren) | ung | Sommarhjälpen från 1959. Vet hur sägnen slutar och måste bära på det. | Filip `ISDDl0xPNLMD73L5PQj4` |
| **Gunnar, Grims son** | ca 25 | Fiskare och roddare med randigt segel. Skrattar lätt, visslar Sunamans psalm när han ror, kan inte rista runor. Vill bli döpt men får inte för sin far. | Egenskapad `DbpHlPtCU9hqtpXeJhNf` |
| **Tyke** | ca 30 | Gunnars fosterbror. Har varit i viking i England och kan några engelska ord. Misstror prästerna men älskar Gunnar. Samma Tyke som spelaren mötte vid stenen i kapitel 1, fast ung. | Bertil `1YQIr4lPAfxMwOCTwqAb`, yngre och hårdare i tonen |
| **Ylva** | 11 | Gunnars syster. Sjunger i Sunamans barnkör och ser allt. Ärver Vinamans klocksignal. | Saga `tPrL2xYfkQnwJhHMMdRM` |
| **Grim på Hov** | ca 60 | Gunnars far. Håller blot och ting på Hov som hans far gjorde. Värdig, sorgsen, inte ond. | Ny: djup, långsam, sliten bas |
| **Gröpe** | ca 40 | Också döpt till Gunnar, men alla säger Gröpe. Skuldsatt, artig, farlig. Vill åt kyrkans silver. | Ny: mjuk, kall, nästan vänlig |
| **Sigfrid** | ca 60 | Engelsk missionsbiskop. Talar svenska med engelsk brytning och ber om ursäkt för det. Bär en enkel stav av trä. | Ny: äldre engelsk man som talar svenska, varm, lugn |
| **Unaman** | ca 30 | Präst, den äldste brodern. Byggde träkyrkan. Bär ansvaret och tar beslutet att stanna. | Egenskapad `VIppjCwHUcgnevcD4srF` |
| **Sunaman** | ca 25 | Diakon. Sångare och skämtare. Hans psalm är Gunnars fyra toner. | Egenskapad `OYZq6rHGmolgK3IqhDxt` |
| **Vinaman** | 15 | Subdiakon. Nyfiken, snabb, ringer klockan. Blir spelarens vän. | Niklas `09QCNBNMGAQv9kxVeKaK` |
| **Kåre** | 14 | Gröpes systerson, spejare som inte vill vara det. | Ny: rädd tonårspojke |
| **Kung Olof** | ca 30 | Nydöpt kung. Kort, torr humor, van att bli åtlydd. | Ny: myndig, torr |
| **Berättaren** | | Samma som i kapitel 1. | Egenskapad `fiBRSxpuB9VRZSuD2Mna` |

Arkitekten från 1959, **Uno Lind**, hörs bara som sjuåring i ett tidsskimmer. Namnet är nytt. Det förklarar varför han trodde att mor ropade på honom när han hörde ”Unaman”. Han spelas av Lisa `ycdKCM2Fj0Us7dTwCGoM`.

## Platser

- **Vassen och stranden.** Där spelaren vaknar och där tidsskimret visar ställningen 1959.
- **Träkyrkan vid Östrabo.** Liten stavkyrka med lyktan i takbjälken och en bronsklocka vid dörren. Står där domkyrkans kor står i dag.
- **Gunnars båtlänning.** Randigt segel, näten, en ristad båt på stäven: Gunnars märke.
- **Hov.** Grims gård med hov och tingsplats. Skuren högsätesstolpe, eldfat, bänkar.
- **Gröpes gård.** I skogsbrynet. En krok är ristad över dörren: Gröpes märke.
- **Skogen och vadet i norr.** Där Tyke och spelaren möter Sigfrid på väg hem.
- **Sjön i dimma.** Nattens labyrint, med ljuset högt över stranden som enda fasta punkt.

## Akt 1 – Främlingen med lyktan

*Dag 1, kväll. Midsommarafton.*

### 1.1 Vassen

Spelaren vaknar i vassen. Solen har just gått ner. Lyktan brinner. Ute i dimman visslar någon fyra toner, samma toner som från sjön morgonen innan. En båt med randigt segel skymtar i dimkanten och stannar där. Spelaren lyfter lyktan. Visslingen svarar, och båten glider fram.

> **GUNNAR** *[amused]* Du står i vassen som en häger. Ska du över, eller ska du bara bli blöt?

Svarsval:

- **Var är jag?**
  > **GUNNAR** Vid Östrabo, där prästerna har byggt sin kyrka. Det är midsommarafton. Vill du veta vilket år också får du fråga någon som är klokare än jag.
- **Vems melodi visslar du?**
  > **GUNNAR** Sunamans. Han sjunger den i kyrkan. Jag kan inte orden, så jag visslar när jag ror. Fisken bryr sig inte.
- **Jag har sett din båt förut.** *(om spelaren fick arkitektens teckning i kapitel 1)*
  > **GUNNAR** *[puzzled]* Med tre små lågor? På min båt? Då har den som ritade sett något som inte jag har sett än.

Gunnar får syn på lyktan och blir allvarlig.

> **GUNNAR** Vänta. Den där lyktan hänger i prästernas kyrka. Hur kommer det sig att du har den?
>
> **GUNNAR** Det får du förklara för Unaman. Han är inte lika lätt att roa som jag. Kliv i. Jag heter Gunnar. Grims son, från Hov.

> **LYKTBÄRAREN** *(tanke)* *[stunned, whispering]* Gunnar, Grims son… Det är han. Han som stenen restes efter.

Lyktbäraren vadar fram till aktern och kliver över relingen. Gunnar tar i med årorna. Vassen glider förbi och han visslar Sunamans fyra toner. Spelaren kan se sig omkring från båten.

Mitt ute på sjön syns tre ljus i vattnet. Lyktbäraren vänder blicken mot dem. En lom ropar. Ljusen försvinner i vågorna innan Gunnar börjar vissla igen.

Gunnar fäller in årorna vid bryggan. Han går i land först. Spelaren tar över när lyktbäraren står på plankorna.

### 1.2 Två lyktor

Bröderna står vid träkyrkans port. I takbjälken där inne hänger en lykta som är exakt likadan som spelarens. Spelaren lyfter sin. Båda lågorna flammar upp samtidigt, och fyra toner hörs från taket. Vinaman ser det först. Ingen säger något förrän spelaren går fram till dem.

> **UNAMAN** *[stern]* Sigfrid gav oss den där lyktan att vårda när han red till kungen. Den hänger där inne. Ändå står du här med den i handen.
>
> **VINAMAN** *[excited, whispering]* Unaman, titta! Lågorna rör sig likadant. När den ena fladdrar, fladdrar den andra.
>
> **SUNAMAN** *[warm, teasing]* Två lyktor och en låga. Det låter som början på en psalm, bror. Eller på ett bråk.

Svarsval:

- **Jag har hört era namn förut.**
  > **VINAMAN** Av vem? Ingen härute kan säga dem. De säger Uman, Suman och… ingenting alls när det gäller mig.
  >
  > **UNAMAN** Var har du hört dem?
  >
  > **LYKTBÄRAREN** Från ett blått ljus vid kyrkan. Om nästan tusen år.
  >
  > **UNAMAN** *[quietly]* Tusen år. Står kyrkan kvar då?
  >
  > **LYKTBÄRAREN** Den är av sten. Med två torn.
  >
  > **UNAMAN** *[moved, almost a whisper]* Då var det inte förgäves.
- **Jag kommer från en annan tid.**
  > **UNAMAN** Det säger trollkarlar också. Men Sigfrid har lärt oss att höra folk till slut innan vi dömer dem.
- **Jag vill hjälpa er.**
  > **UNAMAN** Med vad? Vi har tak, bröd och en lykta för mycket.

Unaman vill ta lyktan ifrån spelaren. Vinaman kommer till undsättning.

> **VINAMAN** Låt främlingen behålla den. Om den är stulen, så är den stulen från framtiden. Här saknar ingen den än.
>
> **UNAMAN** *[sighs]* Behåll den då. Men den lämnar inte Östrabo.

### 1.3 Signalen

Vid dörren hänger en liten bronsklocka som Sigfrid tog med från England.

> **UNAMAN** Två korta och ett långt. Det betyder *kom*. Till mässan, till maten eller när det brinner. Vinaman ringer. Han har de snabbaste händerna.
>
> **VINAMAN** *[proudly]* Och de bästa öronen.
>
> **VINAMAN** Försök du! Dra kort två gånger. Sedan länge.

**Spelmoment – Klockan.** Spelaren ringer signalen själv. Den sista tonen får klinga ut över sjön innan någon säger något.

> **LYKTBÄRAREN** *(tanke)* *[thoughtfully]* Samma slag som i tornet. Innan allt började.

Har spelaren hört Elsa säga att hon bara ringde tre slag kommer en tanke till:

> **LYKTBÄRAREN** *(tanke)* *[uneasy]* Elsa ringde tre slag. Men någon fortsatte att ringa.

### 1.4 Sunamans sång

Barnen från gårdarna har samlats till midsommarvaka i träkyrkan. Kyrkan firar Johannes döparens dag samma natt som Hov firar midsommarblot. Sunaman lär barnen en psalm. Ylva sjunger falskt och högst.

**Spelmoment – Fyra toner.** Sunaman ber spelaren hjälpa barnen att hitta psalmens fyra toner i kvällsljuden: ett årtag, en svala, klockan och vinden i björkarna. Tonerna är samma som i sjögåtan i kapitel 1 och i Gunnars vissling. Melodin behövs senare för att hitta Gunnar i dimman.

> **SUNAMAN** *[laughing]* Sjung inte vackert, Ylva. Sjung så att Gud hör dig. Han sitter långt bak.
>
> **YLVA** Gunnar visslar den när han ror. Han säger att det är det enda som fisken lyssnar på.

Barnen väntar kring brasan medan spelaren letar. Fler repliker före och efter vakan står i [inspelningslistan](#samtalen-mellan-scenerna-och-akt-2).

**Gästen.** Barnen sjunger psalmen hela vägen för första gången. Mitt i sista versen tystnar de, en röst i taget. En man har stått i dörren och lyssnat. Han går fram till altaret, lyfter silverkalken och väger den i handen.

> **GRÖPE** *[smooth, friendly]* Vacker sång. Och ett vackert kärl. Vad tror ni att det väger?
>
> **SUNAMAN** *[light, but careful]* Lagom mycket för att dricka ur, Gunnar. För mycket för att bära hem.

Barnen ser på spelaren. Svarsval:

- **Börja sjunga igen.** Spelaren tar psalmens första ton. Ylva tar nästa, sedan de andra barnen.
  > **GRÖPE** *(ställer tillbaka kalken)* Sjung ni. Det låter fint härifrån.
- **Ställ dig framför altaret.**
  > **GRÖPE** *(ställer tillbaka kalken)* *[amused]* Främlingen med prästernas lykta vaktar prästernas silver. Vi får se vem av oss som har lånat mest.

Han går. I dörren vänder han sig om.

> **GRÖPE** *[quiet]* Allt går att bära. Om man är tillräckligt många.

Ylva har gömt sig bakom Sunaman.

> **YLVA** *[whispering]* Han heter också Gunnar. Men alla säger Gröpe. Fast aldrig när han hör det.

Har vaktmästaren nämnt namnet i kapitel 1 känner spelaren igen det:

> **LYKTBÄRAREN** *(tanke)* Gunnar Gröpe. Det var det namnet vaktmästaren sa.

Valet sparas. Unaman nämner det vid kyrkan i 2.2. Gröpe tar upp det på tinget i 2.3, och sången kommer tillbaka på sjön i väg B.

### 1.5 Tyke

Tyke sitter på en stock vid båtlänningen. Kniven vilar över knäna. När spelaren kommer närmare hörs brynet mot stålet. Tyke stannar upp och lyfter blicken när spelaren talar till honom. Ett ärr går tvärs över handen som håller kniven.

> **TYKE** *[gruff, low]* Gunnar har fått för sig att deras gud lyssnar bättre än våra. Jag har varit i England. Där brann deras kyrkor lika bra som våra hov.

Om spelaren mötte Tyke vid stenen i kapitel 1 börjar samtalet i stället så här, och slutar med frågan sist:

> **LYKTBÄRAREN** *(tanke)* Den blicken känner jag igen. Den var äldre sist.
>
> **TYKE** *[dry]* Du är den som Gunnar fiskade upp ur vassen. Jag är Tyke, hans fosterbror. Jag får alltid höra om fångsten sist.
>
> **TYKE** Varför ser du på mig så? Som om du kände mig.

Svarsval:

- **Vad ska du med kniven till?**
  > **TYKE** *[gruff, dry]* Fisk. *[pause]* Den andra la jag i sjön när jag kom hem.
- **Jag har mött dig förut.** *(om de har mötts)*
  > **TYKE** Det har du inte. Jag glömmer aldrig ett ansikte. *[pause]* Men jag glömmer ibland vad jag har lovat.
  >
  > **LYKTBÄRAREN** *(tanke)* *[softly]* Vid stenen var han gammal. Och han hade inte glömt.
- **Vem är du?** *(annars)*
  > **TYKE** Tyke. Gunnars fosterbror. Det räcker att du vet det.

Frågan om kniven avslutar inte samtalet. Det är samma kniv som spelaren får låna i 4.4.

Efter Tykes sista ord glider kameran ut över sjön. Molnen mörknar och månen speglas i vattnet. När kameran återvänder ser lyktbäraren en ensam man vid strandkanten.

### 1.6 Natt – Lyktans syn

Spelaren kan inte sova och går ner till stranden. Unaman sitter där. Håller spelaren upp lyktan syns ett blekt skimmer av byggnadsställningen från 1959 över kyrkan. Sedan ändras bilden. Svart vatten. Ett kar av trä. Tre små ljus.

Långt bortifrån hörs en pojkröst.

> **UNO, 7 ÅR** *(tidsskimmer, cirka 1921)* *[small, uncertain]* Mor? Är det du som ropar på mig?
>
> **UNAMAN** *[gently]* Nej, lille vän. Men säg mitt namn, så finns det någon som minns det. Unaman.
>
> **UNAMAN** *(till spelaren)* Hörde du? Ett barn. Långt borta. Vad är det din lykta gör?

Svarsval:

- **Den visar vad som kommer.** Unaman ser karet. Han är tyst länge.
  > **UNAMAN** *[calm, resolved]* Då vet jag. Säg inget till mina bröder. Inte än.
- **Det är ingenting.**
  > **UNAMAN** Du ljuger dåligt. Det är en god egenskap hos en vän.

> **LYKTBÄRAREN** *(tanke)* *[whispering, astonished]* Den rösten… Det är arkitekten. Sju år gammal.

Unaman ser mot skogen bakom kyrkan. Där går stigen norrut.

> **UNAMAN** *[calm, thoughtful]* Vi skulle kunna vara långt inne i skogen före gryningen. *[pause]* *[quietly]* Men vem tänder ljuset då?

> **LYKTBÄRAREN** *(tanke)* *[uneasy, quietly]* I sägnen kommer Sigfrid hem för sent.

## Akt 2 – Vilken Gunnar?

*Dag 2. Midsommardagen.*

### 2.1 Budkaveln

På morgonen sitter en runkäpp fastkilad i kyrkdörren. Ylva hittar den. Spelaren läser runorna med runradskortet från kapitel 1: `ᚴᚢᚾᛅᚱ ᚴᛅᛚᛅᚱ`, *kunar kalar*, Gunnar kallar. Under runorna är en krok ristad.

> **YLVA** *[worried]* Min bror? Det är ju far som kallar männen till Hov. Om han tror att Gunnar har gjort det bakom hans rygg …

Har spelaren träffat Gröpe på vakan:

> **LYKTBÄRAREN** *(tanke)* Gunnar. Jag har träffat två som heter så.

Spelaren ritar av orden och kroken på baksidan av runradskortet. Unaman tar med originalet till tinget. Ylva springer före till båtlänningen. Där visar hon sitt metspö.

> **YLVA** Jag bad Gunnar rista mitt namn på det en gång. Han fick börja om tre gånger.
>
> **YLVA** Till slut ritade han en liten fisk. ”Där står det Ylva”, sa han.

**Spelmoment – Runpinnen.** Samma pussel som i kapitel 1: ᚴ står för både k och g, och dubbla bokstäver skrivs en gång. Den som spelat kapitel 1 känner igen ordet direkt.

### 2.2 Utredningen

Uppdraget *Vilken Gunnar?* fungerar som *Vem ringde?* i kapitel 1. Spelaren samlar spår i dagboken och jämför två som hör ihop.

**Hornet.** Dagen mäts i tre hornstötar från Hov. Den första kommer när spelaren har visat Gunnar sina spår. Den andra kommer efter Gröpes gård. Då går folk redan förbi på stigen med sina gåvor. Vid den tredje börjar tinget. Spår som spelaren inte har hunnit granska kan inte läggas fram där. Budkaveln och ett spår som friar Gunnar finns alltid innan det första hornet, så ingen kan fastna.

| Spår | Var | Vad det visar |
|---|---|---|
| **Budkaveln** | Kyrkdörren | ”Gunnar kallar” och ett krokmärke |
| **Ylvas ord** | Båtlänningen | Gunnar, Grims son, kan inte rista |
| **Båtens märke** | Gunnars båt | Gunnars eget märke är en båt, inte en krok |
| **Kroken över dörren** | Gröpes gård | Gröpes märke är en krok |
| **Skulden** | Grim på Hov | Gröpe är skyldig Grim tre marker silver |
| **Silverkalken** | Träkyrkan | Spelaren såg Gröpe väga den på vakan i 1.4. Sunaman har berättat det för Unaman, som vet vad silvret är värt: en hel gård. |
| **Tykes kniv** | Båtlänningen | Blod på bladet. Ett villospår: det är fiskblod. |
| **Grims förbud** | Hov | Grim förbjuder Gunnar att döpas. Ett villospår: han vill inte ha blod. |

Inför tinget kan spelaren försvara **Gunnar, Grims son** med budkaveln och Ylvas ord eller budkaveln och båtens märke. Gunnar ser kroken på avritningen och känner igen den från en dörr. Det första hornet ljuder från Hov. Här slutar den spelbara delen.

Kroken över Gröpes dörr och skulden ger skäl till misstanke. Ett gårdsmärke kan kopieras och skulder är inget bevis för ett överfall. För att peka ut Gröpe vid kungens ting krävs även uppgifter från natten i akt 3, oavsett vald väg.

**Samtal.**

> **TYKE** Om jag ville bränna deras kyrka hade jag gjort det i går. Jag tycker inte om dem. Men Gunnar tycker om dem. Det räcker för mig.

> **GRIM** *[old, heavy]* Min far blotade på Hov. Hans far också. Nu vill min son doppas i sjön av en engelsman. Säg mig, lyktbärare. Vad gör man med en son som inte vill ärva?
>
> Svarsval: **Han kommer att bli ihågkommen.**
>
> **GRIM** Ihågkommen? Av vem?
>
> **LYKTBÄRAREN** Av en sten. Med ditt namn på.
>
> **GRIM** *[stunned]* Mitt namn?
>
> **LYKTBÄRAREN** Gunnar, Grims son.
>
> **GRIM** *[long pause, quietly]* Så jag står där också.

> **GRÖPE** *[smooth, cold]* Gunnar heter jag också. Det är ett vanligt namn. Lite för vanligt, kanske.
>
> **GRÖPE** Prästerna har ett kärl av silver som är värt en gård. Och de dricker vin ur det. Säg mig, vem är tjuven här?

**Sidouppdrag – Vinamans frågor.** Vinaman vill veta tre saker om framtiden. Svaren förändrar inte handlingen, men hans sista replik i 2.4 beror på dem.

> **VINAMAN** Finns det fortfarande svalor?
>
> Svarsval: **De bor i tornen.**

> **VINAMAN** Är det någon som ringer i klockan?
>
> Svarsval: **En lärarinna. Två korta och ett långt.**
>
> **VINAMAN** *[quietly, pleased]* Då är det någon som lyssnar.

> **VINAMAN** Kommer folk ihåg oss?
>
> Svarsval: **Ni finns i stiftets vapen.**
>
> **VINAMAN** I ett vapen? Som krigare?
>
> **LYKTBÄRAREN** Som tre ansikten.
>
> **VINAMAN** *[grinning]* Då hoppas jag att de ritade mig snyggast.

### 2.3 Midsommartinget på Hov

I kvällsljuset samlas Värend till blot och ting. Grim leder. Unaman lämnar över budkaveln till Grim. Gröpe ber att få läsa den, reser sig och håller upp den.

> **GRÖPE** Någon har kallat män till Hov i natt. Läs själva. Det står Gunnar. Och vi vet vilken Gunnar som springer till prästerna varje kväll.
>
> **GUNNAR** *[angry]* Jag kan inte ens rista!
>
> **GRÖPE** *[smiling]* Har de inte lärt dig det heller? Bara att ljuga?

Om spelaren ställde sig framför altaret i 1.4:

> **GRÖPE** Främlingen här vaktade kalken när jag kom in i kyrkan i går. Som om jag vore en tjuv. Vem är det som misstänker vem?

Spelaren får lägga fram ett bevispar. Utgången följer med resten av kapitlet.

- **Rätt par.** Skrattet tystnar. Grim tar avritningen och ser länge på kroken. Ingen anklagar Gröpe, men Grim behåller budkaveln.
- **Fel par.** Tinget skrattar åt främlingen. Grim tar käppen ur Gröpes hand.
  > **GRIM** *(kastar käppen i elden)* Ett namn i en käpp. Det är inget att döma en man för.

> **GRIM** Inget blod spills på Hov i midsommar. Det är min lag.
>
> **GRÖPE** *(viskar till spelaren)* *[whispering]* Hov är inte överallt.
>
> **GRIM** *(till Gunnar)* Gå till dina präster, då.

Med rätt par lägger Grim till:

> **GRIM** *[low]* Ylva sover hos dem i natt. Se efter henne.

Gunnar stannar i dörren och ser på sin far. Med fel par går han utan att se sig om.

**Följder.** Med rätt par försvarar Grim sin son i 4.1 och har budkaveln med sig till kungens ting. Med fel par tiger Grim i 4.1, och vid kungens ting måste spelaren först visa att Gunnar inte kan rista.

### 2.4 Namnen i lågan

Sent på kvällen i träkyrkan. Barnen sover på bänkarna inför gryningssången. Vinaman har slutat fråga om framtiden. Han ser på spelaren, länge.

> **VINAMAN** Du skrattar inte längre när jag gör det.

Svarsval:

- **Berätta om karet.**
  > **SUNAMAN** Hur många ljus?
  >
  > **LYKTBÄRAREN** Tre.
- **Ni måste härifrån.**
  > **SUNAMAN** Alla tre?
  >
  > Spelaren svarar inte.

Sunaman ser på sina bröder. För en gångs skull skämtar han inte.

> **UNAMAN** Jag såg det också. Vid sjön, förra natten. Ni hinner undan om ni går nu.

Vinaman reser sig först. Sedan Sunaman. Han går fram till lyktan i takbjälken och putsar veken, som varje kväll.

> **SUNAMAN** *[laughs softly]* Fly? Vart då? Sigfrid sa: håll ljuset tänt. Han sa inte: håll det tänt om det är lugnt.
>
> **VINAMAN** Jag kan springa till Sigfrid!
>
> **UNAMAN** Du är femton. Du hinner till Västergötland och tillbaka och har ändå inte fått skägg.
>
> **UNAMAN** Någon måste möta Sigfrid vid vadet och berätta vad som händer här. Och någon måste få barnen över sjön om Gröpe kommer.

Innan spelaren väljer håller bröderna sina händer runt spelarens lykta, en i taget.

> **UNAMAN** *[quietly, resolute]* Om ingen annan minns oss, så minns ljuset. Unaman.
>
> **SUNAMAN** *[softly, almost singing]* Sunaman.
>
> **VINAMAN** *[trying to sound brave]* Vinaman. Och säg det rätt.

Fick Vinaman veta att bröderna finns i stiftets vapen säger han i stället:

> **VINAMAN** *[trying to sound brave]* Vinaman. Han som är snyggast.

Lågan flammar upp och blir blå. Namnen ekar tre gånger, med samma klang som lågorna vid kyrkan i kapitel 1. Ingen förklarar det. Den som följde lågorna 1959 hör vems röster det var.

### 2.5 Valet

Kapitlets huvudval. Båda vägarna leder till samma morgon. Sägnen ändras inte, men spelaren ser olika saker och får olika bevis.

- **Rid med Tyke till Sigfrid** – Väg A, *Ritten*
- **Stanna och hjälp barnen** – Väg B, *Över sjön*

## Akt 3 – Natten när klockan ringde

*Natt 2.*

### Väg A – Ritten

Tyke och spelaren rider norrut genom skogen. Lyktan lyser upp stigen.

**Spelmoment – Ritten.** En sidovy byggd på samma motor som *Över taken*. Hästen springer själv, spelaren hoppar över stockar, duckar under grenar och väljer stig vid förgreningar. Gröpes spejare följer efter. Med lugnt läge slipper man förföljarna.

Vid en förgrening fångar de en av spejarna, Kåre. Han tappar en kniv med en krok i skaftet.

> **KÅRE** *[scared, breathless]* Det är min morbrors kniv. Han ristade käppen själv. Jag ville inte följa med.

Svarsval:

- **Låt honom gå.**
  > **TYKE** Spring hem till din mor. *(Kåre kommer frivilligt till kungens ting och vittnar.)*
- **Ta honom med.** *(Kåre vittnar ändå, men tvingad, och Gröpe kan kalla honom lögnare.)*

Uppe på en ås hör de klockan bakom sig, över skogen. Två korta och ett långt. Om och om igen.

> **TYKE** *[very quietly]* Det är pojken. Han ringer efter hjälp.

> **LYKTBÄRAREN** *(tanke)* *[shaken]* Tre slag var Elsas. Det här är resten.

Svarsval:

- **Vi måste vända!**
  > **TYKE** *[tense]* Då vänder vi. Men vi kommer inte fram i tid, och det vet du.

  De rider tillbaka till skogsbrynet ovanför Östrabo. Klockan tystnar innan de är framme. Mellan träden ser de facklor röra sig ner mot stranden och ut på sjön, mot norr. Där slocknar de, en i taget. Sedan rider de norrut igen och når vadet först vid middag. En budbärare har redan hunnit fram till Sigfrid med ryktet.
- **Vi rider vidare.**
  > **TYKE** Pojken ringer för att någon ska komma. Vi hämtar den som kan.

  Bakom dem tystnar klockan. De rider genom natten och når vadet i gryningen, före ryktet.

Vid vadet möter de Sigfrid och hans följe på väg hem från kungen.

> **SIGFRID** *[old, English accent, gentle]* Ni rider som om natten hade eld i hälarna.
>
> **SIGFRID** *(ser lyktan)* Det där är min lykta. Den har brunnit länge, ser jag. Längre än jag kommer att leva.
>
> **SIGFRID** Förlåt min svenska. Jag är gammal, och den är ung.

**Bevis från väg A:** Gröpes kniv och Kåres ord. Har spelaren vänt vid åsen vet spelaren också att facklorna försvann mot norr.

### Väg B – Över sjön

Midsommarvakan. Barnen sover. Genom tidsskimret syns facklor i skogsbrynet innan någon annan ser dem.

> **UNAMAN** Nu.

**Spelmoment – Barnen över sjön.** Spelaren och Gunnar leder barnen ner till prästernas eka. Lyktan måste skärmas av med handen för att inte synas från stranden. Barnen nynnar Sunamans fyra toner för att hålla sig lugna. Började spelaren sjunga igen på vakan i 1.4 är det Ylva som tar första tonen. Om tonerna kommer i otakt vänder sig facklorna mot sjön.

Ute på vattnet börjar klockan ringa bakom dem. Två korta och ett långt, om och om igen. Gunnar lägger ner årorna.

> **GUNNAR** *[quiet, decided]* Ta årorna. Ro dem till Tiutursby. Jag måste tillbaka.

Svarsval:

- **Stanna. De behöver dig här.**
  > **GUNNAR** Du kan signalen. Vad betyder den?
  >
  > Spelaren vet svaret. *Kom.*
- **Jag ror dem.**
  > **GUNNAR** *[softly]* Jag visste väl att du inte bara kunde stå i vassen.

> **GUNNAR** *[quiet, decided]* Det är min kyrka också nu. Sjung tills jag kommer, Ylva.

Han glider ner i vattnet och simmar mot stranden. Spelaren tar årorna. Tills dess driver ekan tillbaka mot facklorna. Ylva sjunger, och årtagen följer hennes takt. Sedan tystnar klockan. Hon fortsätter ensam, ton för ton, ända in till land.

> **YLVA** *[trembling]* De ropade ”Gunnar, hit!” Men det var inte till min bror. Det var till honom med kroken.

**Bevis från väg B:** Ylvas vittnesmål om ropet och att hon såg silverkalken i Gröpes händer.

### Båda vägarna

Ingen av vägarna visar överfallet. Spelaren hör det bara: klockan, ropet ”Gunnar!” och sedan tystnad. Det är det enda ögonblicket i kapitlet där bilden är svart.

## Akt 4 – Ljuset över sjön

*Dag 3 och natt 3.*

### 4.1 Askan

Träkyrkan är plundrad och nerbränd. Bröderna är borta. Sigfrids lykta från takbjälken ligger krossad i askan. Spelarens lykta är nu den enda. Bronsklockan ligger spräckt vid dörren.

Ylva tar klockan. *(Väg A: spelaren hittar den och ger den till Ylva.)*

> **YLVA** Jag ska ringa den varje midsommar. Två korta och ett långt. Så att de vet var de ska komma.

Sigfrid kommer fram till askan. Han knäböjer.

> **SIGFRID** *[broken, quiet]* Jag lämnade dem ett ljus. Jag borde ha lämnat dem fler.

Ryktet hinner före. Folk från gårdarna står i en klunga.

> **EN BONDE** Det var Gunnar. Alla hörde hans namn i natt.

Gick tinget rätt i 2.3 vänder sig Grim mot klungan.

> **GRIM** *[hard, tired]* Vilken Gunnar?

Ingen svarar honom.

Gick tinget fel står Grim kvar i utkanten.

> **GRIM** *(för sig själv)* *[hollow]* Min son var där.

På väg A beror Sigfrids ord på valet vid åsen. Red spelaren vidare fick han höra vad som hänt av spelaren och Tyke vid vadet. Han vänder sig mot bonden.

> **SIGFRID** *[firm]* Säg hela namnet, eller säg ingenting.

Vände spelaren nådde ryktet honom först.

> **SIGFRID** Budbäraren sa Gunnar. Var det er Gunnar?
>
> Svarsval: **Nej. Gunnar Gröpe.**
>
> **SIGFRID** Då säger vi hela namnet. Varje gång.

Spelaren går ner till båtlänningen. Den är tom. Gunnars båt är borta.

### 4.2 Ljuset högt över stranden

I skymningen ser Sigfrid något.

> **SIGFRID** Se. Ett ljus, högt över platsen där kyrkan stod. Där finns ingenting att hänga det i.
>
> **TYKE** Ett tecken. Eller en lykta i ett träd vi inte ser.

Håller spelaren upp lyktan syns ställningen från 1959 som ett skimmer. Ljuset är lyktan i tornet, 28 meter upp. Samma ljus som arkitekten såg innan han hörde ”Fel namn”.

> **LYKTBÄRAREN** *[quietly]* Det är inget träd.

Ute på sjön visslar någon. Fyra toner, svaga.

> **TYKE** *[hoarse]* Gunnar.

### 4.3 Dimrodden

**Spelmoment – Dimrodden.** Spelaren ror Sigfrid och Tyke ut i dimman i prästernas eka. Det finns tre hjälpmedel:

- **Visslingen.** Gunnar visslar en ton i taget. Spelaren svarar med nästa ton i Sunamans psalm. Rätt svar ger en ny vissling närmare. Fel svar ger tystnad.
- **Ljuset i tornet.** Den enda fasta punkten. Spelaren styr efter det.
- **Tidsskimret.** Visar strandlinjen 1959 och den grunda viken där vass växer i dag.

Har spelaren vänt vid åsen på väg A börjar rodden mot norr, dit facklorna försvann.

Gröpes män letar också i en båt med fackla. De vill sänka det som flyter. Spelaren måste skärma av lyktan och glida in i vassen när facklan kommer nära.

Mitt i psalmen tystnar visslingen. Spelaren visslar nästa ton, men inget svar kommer. Sedan hörs en åra som slår mot en reling: två korta och ett långt. Den sista biten styr spelaren efter slagen.

### 4.4 Karet och de tre ljusen

Gunnars båt driver i dimman med det randiga seglet. Gunnar sitter hopsjunken vid relingen med åran i ena handen. Med den andra håller han ett rep som går rakt ner i det svarta vattnet. Repet är spänt.

> **GUNNAR** *[weak, smiling]* Jag visslade så länge jag kunde. Någon måste ju höra det.
>
> **GUNNAR** *[weak]* Jag fick inte loss det sista. Stenen drar.

Tyke drar in Gunnars båt längs relingen och tar Gunnar i famnen. Han räcker spelaren sin kniv utan att släppa taget.

> **TYKE** *[hoarse]* Ta min. Den har bara skurit fisk.

**Spelmoment – Repet.** Sigfrid håller lyktan över vattnet. I ljuset syns repet gå ner till ett kar av trä. Ett andra rep håller karet under ytan, och i änden av det hänger en sten. Spelaren lutar sig ut och skär i takt med båtens gungning. Det går inte att misslyckas, bara att ta längre tid.

Repet släpper. Karet stiger till ytan med locket på. Tre små ljus tänds över det. Det är bilden som arkitekten ritade som sjuåring.

> **GUNNAR** *[barely, relieved]* Där. Nu ligger de inte i mörkret.
>
> **SIGFRID** *[whispering]* Min son.
>
> **GUNNAR** Ni sa att jag fick bli döpt när jag var redo. Jag är redo nu. Det är väl inte för sent?
>
> **SIGFRID** *[gentle]* Det är aldrig för sent för ett namn. Vad vill du heta inför Gud?
>
> **GUNNAR** Gunnar. Grims son. Så att ingen tar fel.

Spelaren håller lyktan över dem. Lågan flammar upp när Gunnar säger namnet. Sigfrid öser sjövatten över hans huvud medan det ljusnar.

### 4.5 Gryningen

> **GUNNAR** *[barely audible]* Tyke… säg mitt namn ibland.
>
> **TYKE** *[breaking]* Så länge det finns någon som kan läsa.

Gunnar börjar vissla psalmen. Han hinner två toner. Spelaren kan ta de två sista. Väntar spelaren tar Tyke dem i stället, falskt och tyst.

Den sista bilden är solen över sjön och ett tomt årtag i vattnet. Det är detta löfte Tyke berättar om när spelaren möter honom vid stenen i kapitel 1.

## Epilog – Kungens ting

*Dag 4.*

### E.1 Vilken Gunnar?

Kung Olof rider in i Värend med sina män. Tinget hålls på Hov. Gröpe står bland bönderna, som om han inte hade något att frukta.

> **KUNG OLOF** *[dry, commanding]* Jag blev döpt i en källa för några dagar sedan. Jag hade hoppats att friden skulle hålla längre än så här.
>
> **KUNG OLOF** Vem ledde dem? Jag hör att han hette Gunnar.

Tinget avgörs av det spelaren redan har gjort: utgången av midsommartinget och den egna vägen genom natten.

**Budkaveln.** Gick tinget rätt i 2.3 har Grim käppen med sig.

> **GRIM** *[slowly]* Min son kan inte rista. Det sa främlingen på Hov i midsommar, och jag lyssnade.

Gick tinget fel brändes käppen. Då håller Gröpe fast vid ryktet.

> **GRÖPE** Alla hörde namnet i natt. Vad mer behöver kungen höra?

Spelaren visar först avritningen på runradskortet tillsammans med Ylvas ord eller båtens märke.

**Natten.** Sedan lägger spelaren fram det som bara den egna vägen gav.

- **Väg A.** Lät spelaren Kåre gå kliver han fram av sig själv.
  > **KÅRE** *[scared, then steady]* Det var morbror som ristade käppen. Han sa att prästernas silver skulle betala hans skuld.

  Tog spelaren honom med får Tyke föra fram honom, och Gröpe kallar honom lögnare.
  > **GRÖPE** Pojken säger det han blir tillsagd.

  Då lägger spelaren kniven med kroken i skaftet bredvid avritningen.
- **Väg B.** Ylva ska vittna med Gröpe tre steg bort. Hon ser på spelaren. Spelaren går fram och ställer sig bredvid henne.
  > **YLVA** *[small, then steady]* Det var honom de ropade på. Och det var han som bar kalken.

Ett fel spår ger Gröpe en replik, och bönderna nickar. Visar spelaren Tykes kniv säger han: ”Fiskblod. Ska vi döma Tyke för en gädda?” Spelaren kan försöka igen.

> **KUNG OLOF** Vilken Gunnar?
>
> Svar: **Gunnar Gröpe.**

Gröpe slutar le.

### E.2 Domen

Kungen dömer Gröpe och hans män att betala ett stort skadestånd i guld och silver. Sigfrid vägrar ta emot det.

> **SIGFRID** Jag tar inte silver för mina systersöner. De var inte till salu när de levde.
>
> **KUNG OLOF** Någon måste betala.
>
> **GRIM** *[slowly]* Ta Hov. Min fars hov och hans fars. Jag har ingen son som ska ärva det nu.

Kyrkan får gårdarna Hov och Tiutursby. Kungen vill att Gröpe ska dö. Han ser på Sigfrid, och Sigfrid ser på spelaren.

> **SIGFRID** Du bär min lykta. Vad säger ljuset?

Svarsval:

- **Låt honom leva. Och komma ihåg.**
  > **SIGFRID** *(till kungen)* Ni hörde. Låt honom leva.
  >
  > **GRÖPE** *[hollow]* Det är värre.
- **Han förtjänar inget.**
  > **SIGFRID** Nej. Därför är det en gåva. *(till kungen)* Låt honom leva.

Gröpe får leva i båda fallen, som i legenden. Men spelaren säger sitt före Sigfrid.

### E.3 Tykes sten

Tyke väljer en sten vid stranden och tar fram mejseln.

> **TYKE** Jag ska resa en sten efter Gunnar. Säg mig vad som ska stå.

**Spelmoment – Stenen.** Spelaren sätter ihop texten med runradskortet, en del i taget. Tyke ristar det spelaren väljer. Till sist ska stenen ha samma text som Sm 10 i kapitel 1.

- **Gunnar.**
  > **TYKE** Bara Gunnar? Det finns för många som heter så.
- **Gunnar, Grims son.** Tyke nickar och ristar.
- **Gud hjälpe hans själ.**
  > **TYKE** Er gud? *[pause]* Gunnar ville ha honom. Då får han hjälpa Gunnar.
- **Och vad ska de kalla dig?**
  > **TYKE** Det finns tre Tyke i Värend. Skriv viking, så vet de vilken.

> **TYKE** *[quietly]* Jag har en känsla av att vi ses igen.

### E.4 Lyktan

Sigfrids egen lykta krossades i branden. Spelaren räcker fram sin.

> **LYKTBÄRAREN** Den här har alltid varit din.
>
> **SIGFRID** Hur ska du då hitta hem?
>
> **LYKTBÄRAREN** Jag följer ljuset.
>
> **SIGFRID** *(ser upp mot ljuset över stranden)* Där ska vi bygga. Under ljuset. Så att den som kommer efter oss vet var de låg.

Sigfrid hänger lyktan på en stolpe vid askan. Lågan och ljuset högt uppe flyter ihop till ett.

### E.5 Hem

Spelaren går ner till vattnet. Gunnars fyra toner hörs en sista gång, fast ingen visslar. Dimman stiger. Kameran stiger med den: träkyrkan, en kyrka av sten, det vita tornet från 1821, trappgavlarna, ställningen 1959.

Spelaren står på nocken i juniskymningen. Lyktan hänger där den alltid har hängt. Sotringen i träet. Handtaget är varmt.

### Krok mot nästa kapitel

I lågan syns en ny bild: män med mejslar vid en kyrkvägg, putsen som faller, en grå sten därunder. Spelaren ropar ”Gunnar?” utan att veta varför. En okänd mansröst svarar genom tiden:

> **MURARE 1813** *[excited, distant]* Vi har hittat honom!

Samma ord som står på avritningens baksida i kapitel 1. Kapitlet slutar med titelkortet *Fortsättning följer*.

## Val och följder

| Val | Var | Vad det påverkar |
|---|---|---|
| Sjunga igen eller ställa sig framför altaret | 1.4 | Gröpes replik på tinget i 2.3 och om Ylva tar första tonen på sjön i väg B |
| Visa karet eller ljuga för Unaman | 1.6 | Unamans repliker i 2.4 |
| Vinamans tre frågor | 2.2 | Vinamans sista replik i 2.4 |
| Vilka spår som hinner granskas | 2.2 | Vad som kan läggas fram på midsommartinget |
| Bevispar på midsommartinget | 2.3 | Om Grim behåller budkaveln eller bränner den, Grims ord till Gunnar, Grim i 4.1 och början av kungens ting |
| **Väg A eller B** | 2.5 | Vilka bevis spelaren har, Kåres och Ylvas roller, vem som ger Ylva klockan |
| Vända eller rida vidare | Väg A | Om dimrodden börjar med en riktning, och om ryktet eller sanningen når Sigfrid först |
| Låt Kåre gå eller ta honom med | Väg A | Om Kåre vittnar frivilligt eller om spelaren behöver kniven |
| Ta Gunnars sista toner | 4.5 | Om spelaren eller Tyke avslutar psalmen |
| Vad ljuset säger om Gröpe | E.2 | Sigfrids och Gröpes repliker. Gröpe får leva i båda fallen. |

## Från kapitel 1

Sparade val i kapitel 1 ger extra repliker men ändrar aldrig vad som måste hända.

| Fält i kapitel 1 | Ger i kapitel 2 |
|---|---|
| `S.sketch` (arkitektens teckning) | Spelaren känner igen Gunnars båt i 1.1 och karet i 4.4 |
| `S.beam===3` (svalans märke) | Gunnar säger att ”svalorna alltid hittar hem”, samma ord som muraren använde |
| `S.reply` | Tyke reagerar på spelaren i 1.5. Med `whisper` viskar Tyke namnet i 4.5 i stället för att säga det. |
| `S.inquiry.choice==='class'` | Ylva vill lära barnen läsa runor ”som fröken i framtiden” |
| `S.inquiry.choice==='quiet'` | Spelaren förstår varför Elsa valde tystnad: ”Ibland är ett namn tryggast på en sten.” |
| `S.photos` | Kameran fungerar men bilderna visar bara ljus. Den sista bilden från nocken blir fotografiet i skrivbordslådan. Se [manus.md](manus.md). |

## Nya spelmoment

| Moment | Bygger på | Nytt |
|---|---|---|
| Tidsskimmer | Lyktan, `assets/vision.js` | Halvgenomskinlig 1959-scen ovanpå 1008 |
| Runpinnen | Runpusslet i `1959.html` | Nytt ord, samma runrad |
| Fyra toner | Sjögåtan i `assets/seals.js` | Tonerna samlas i miljön |
| Vilken Gunnar? | Dagbokens jämförelse i `assets/inquiry.js` | Ett bevispar på midsommartinget. Vid kungens ting avgör spelarens väg genom natten. |
| Ritten | `assets/ascent.js` och `assets/scaffold.js` | Horisontell bana med förgreningar |
| Över sjön och Dimrodden | Båten i `assets/twilight.js` | Rodd, ljud som kompass, skärma av lyktan |
| Repet | Lyktan som ljuskälla | Skära loss karet i lyktans sken |
| Stenen | Runradskortet | Sätta ihop texten på Tykes sten |

Sparning föreslås i ett eget fält, `S.k2`, så att kapitel 1 är orört: `{akt, vag:'rida'|'stanna', spar:{}, vaka:'sjung'|'altare', ting:'ratt'|'fel', vande, kare, nad, vinaman:[]}`.

## Inspelningsmanus

Samma format som i [kyrkbacken.md](kyrkbacken.md). Ljudtaggarna är skrivna för `eleven_v4`. Filnamnen följer mönstret `roll-ord`. Repliker som bara visas som text står inte här.

| Fil | Roll | Manus |
|---|---|---|
| k2-berattare-01 | Berättaren | [calm, intimate] Namnet på stenen var räddat. |
| k2-berattare-02 | Berättaren | [low] Men lyktan visste något som ingen på kyrkbacken visste. |
| k2-berattare-03 | Berättaren | För nästan tusen år sedan levde två män vid Växjösjön som hette Gunnar. |
| k2-berattare-06 | Berättaren | I Västergötland döper en engelsk biskop en kung. |
| k2-berattare-07 | Berättaren | Han heter Sigfrid. Hemma i Värend har han lämnat sina tre systersöner. |
| k2-berattare-08 | Berättaren | [slowly] Unaman. Sunaman. Vinaman. |
| k2-berattare-09 | Berättaren | Och en lykta som aldrig får slockna. |
| k2-berattare-10 | Berättaren | [quietly] Sägnen minns en Gunnar. Stenen minns en Gunnar. Var det samma man? |
| gunnar-hager | Gunnar | [amused] Du står i vassen som en häger. Ska du över, eller ska du bara bli blöt? |
| gunnar-lykta | Gunnar | [suddenly serious] Vänta. Den där lyktan hänger i prästernas kyrka. Hur kommer det sig att du har den? |
| gunnar-namn | Gunnar | Kliv i. Jag heter Gunnar. Grims son, från Hov. |
| hjalp-gunnar | Lyktbäraren | [stunned, whispering] Gunnar, Grims son… Det är han. |
| unaman-lykta | Unaman | [stern] Sigfrid gav oss den där lyktan att vårda när han red till kungen. Ändå står du här med den i handen. |
| vinaman-lagor | Vinaman | [excited, whispering] Unaman, titta! Lågorna rör sig likadant. |
| sunaman-psalm | Sunaman | [warm, teasing] Två lyktor och en låga. Det låter som början på en psalm, bror. Eller på ett bråk. |
| unaman-signal | Unaman | Två korta och ett långt. Det betyder kom. Till mässan, till maten eller när det brinner. |
| grope-vaga | Gröpe | [smooth, friendly] Vacker sång. Och ett vackert kärl. Vad tror ni att det väger? |
| sunaman-lagom | Sunaman | [light, but careful] Lagom mycket för att dricka ur, Gunnar. För mycket för att bära hem. |
| grope-sjung | Gröpe | Sjung ni. Det låter fint härifrån. |
| grope-lanat | Gröpe | [amused] Främlingen med prästernas lykta vaktar prästernas silver. Vi får se vem av oss som har lånat mest. |
| grope-bara | Gröpe | [quiet] Allt går att bära. Om man är tillräckligt många. |
| ylva-grope | Ylva | [whispering] Han heter också Gunnar. Men alla säger Gröpe. Fast aldrig när han hör det. |
| hjalp-grope | Lyktbäraren | Gunnar Gröpe. Det var det namnet vaktmästaren sa. |
| tyke-england | Tyke | [gruff, low] Jag har varit i England. Där brann deras kyrkor lika bra som våra hov. |
| uno-mor | Uno, 7 år | [small, uncertain, distant] Mor? Är det du som ropar på mig? |
| tyke-fisk | Tyke | [gruff, dry] Fisk. [pause] [low] Den andra la jag i sjön när jag kom hem. |
| unaman-stanna | Unaman | [calm, thoughtful] Vi skulle kunna vara långt inne i skogen före gryningen. [pause] [quietly] Men vem tänder ljuset då? |
| hjalp-sent | Lyktbäraren | [uneasy, quietly] I sägnen kommer Sigfrid hem för sent. |
| unaman-uno | Unaman | [gently] Nej, lille vän. Men säg mitt namn, så finns det någon som minns det. Unaman. |
| ylva-budkavle | Ylva | [worried] Min bror? Det är ju far som kallar männen till Hov. Om han tror att Gunnar har gjort det bakom hans rygg … |
| grim-sten | Grim | [stunned, then quietly] Mitt namn? … Så jag står där också. |
| grope-namn | Gröpe | [smooth, cold] Gunnar heter jag också. Det är ett vanligt namn. Lite för vanligt, kanske. |
| grope-hov | Gröpe | [whispering] Hov är inte överallt. |
| grim-ylva | Grim | [low] Ylva sover hos dem i natt. Se efter henne. |
| sunaman-fly | Sunaman | [laughs softly] Fly? Vart då? Sigfrid sa: håll ljuset tänt. Han sa inte: håll det tänt om det är lugnt. |
| unaman-namn | Unaman | [quietly, resolute] Om ingen annan minns oss, så minns ljuset. Unaman. |
| sunaman-namn | Sunaman | [softly, almost singing] Sunaman. |
| unaman-sag | Unaman | [quietly, ashamed] Jag såg det också. Vid sjön, förra natten. Ni hinner undan om ni går nu. |
| vinaman-namn | Vinaman | [trying to sound brave] Vinaman. Och säg det rätt. |
| vinaman-vapen | Vinaman | [trying to sound brave] Vinaman. Han som är snyggast. |
| tyke-pojken | Tyke | [very quietly] Det är pojken. Han ringer efter hjälp. |
| tyke-vander | Tyke | [tense] Då vänder vi. Men vi kommer inte fram i tid, och det vet du. |
| tyke-hamta | Tyke | Pojken ringer för att någon ska komma. Vi hämtar den som kan. |
| gunnar-tillbaka | Gunnar | [quiet, decided] Det är min kyrka också nu. Sjung tills jag kommer, Ylva. |
| sigfrid-lykta | Sigfrid | [old, gentle] Det där är min lykta. Den har brunnit länge, ser jag. Längre än jag kommer att leva. |
| sigfrid-aska | Sigfrid | [broken, quiet] Jag lämnade dem ett ljus. Jag borde ha lämnat dem fler. |
| grim-vilken | Grim | [hard, tired] Vilken Gunnar? |
| sigfrid-hela | Sigfrid | [firm] Säg hela namnet, eller säg ingenting. |
| gunnar-visslade | Gunnar | [weak, smiling] Jag visslade så länge jag kunde. Någon måste ju höra det. |
| gunnar-repet | Gunnar | [weak] Jag fick inte loss det sista. Stenen drar. |
| tyke-kniv | Tyke | [hoarse] Ta min. Den har bara skurit fisk. |
| gunnar-morker | Gunnar | [barely, relieved] Där. Nu ligger de inte i mörkret. |
| gunnar-dop | Gunnar | [weak] Gunnar. Grims son. Så att ingen tar fel. |
| sigfrid-namn | Sigfrid | [gentle] Det är aldrig för sent för ett namn. |
| gunnar-ibland | Gunnar | [barely audible] Tyke… säg mitt namn ibland. |
| tyke-lasa | Tyke | [breaking] Så länge det finns någon som kan läsa. |
| kare-morbror | Kåre | [scared, then steady] Det var morbror som ristade käppen. Han sa att prästernas silver skulle betala hans skuld. |
| ylva-kungen | Ylva | [small, then steady] Det var honom de ropade på. Och det var han som bar kalken. |
| olof-vilken | Kung Olof | [dry, commanding] Vilken Gunnar? |
| sigfrid-silver | Sigfrid | Jag tar inte silver för mina systersöner. De var inte till salu när de levde. |
| sigfrid-ljuset | Sigfrid | Du bär min lykta. Vad säger ljuset? |
| tyke-viking | Tyke | Det finns tre Tyke i Värend. Skriv viking, så vet de vilken. |
| murare-1813 | Murare 1813 | [excited, distant] Vi har hittat honom! |

### Röstbeskrivningar

Till ElevenLabs röstdesign, med svenska som språk.

- **Gunnar:** Warm young Swedish man in his mid twenties, slightly husky, smiling voice, a fisherman who laughs easily, natural and unpolished.
- **Sigfrid:** Elderly English bishop speaking careful Swedish with a soft English accent, warm, calm and unhurried, gentle authority.
- **Unaman:** Serious English priest around thirty speaking Swedish with a light English accent, dark baritone, measured and steady.
- **Sunaman:** Cheerful young English deacon speaking Swedish with a light English accent, bright tenor, playful, musical phrasing.
- **Vinaman:** Fifteen year old boy with an English accent speaking Swedish, voice just breaking, quick and enthusiastic.
- **Ylva:** Eleven year old Swedish girl, lively and direct, becomes very serious when frightened.
- **Grim:** Swedish man around sixty, deep, slow and worn bass, dignified and sorrowful.
- **Gröpe:** Swedish man around forty, soft, cold and almost friendly, quiet menace without raising his voice.
- **Kung Olof:** Swedish king around thirty, firm and dry, used to being obeyed, short sentences.
- **Uno, 7 år:** Small Swedish boy, uncertain and curious, recorded as if from far away.

### Inspelat för akt 1

19 repliker med `eleven_v4` i flödet `SMsiVuuC3tlOvzPfUEGX`. Första omgången kostade 1 172 krediter för två tagningar per replik. När manuset polerades från början togs fyra av dem om och fyra nya repliker till akt 1 kom till. Berättaren har samma röst som i kapitel 1 (`fiBRSxpuB9VRZSuD2Mna`), Tyke spelas av Bertil (`1YQIr4lPAfxMwOCTwqAb`) och lyktbärarens tankar av Filip (`ISDDl0xPNLMD73L5PQj4`). Berättarens sista rad är delad i `k2-berattare-10a` och `k2-berattare-10b`, eftersom filmen visar dem i olika bilder.

Tagningarna transkriberades automatiskt. Där de skilde sig åt valdes den som följde manus bäst. De valda tagningarna har jämnats till omkring −23 LUFS med ren förstärkning och kodats som mono-MP3 i 112 kbit/s, samma format som replikerna i kapitel 1. `tyke-ansikte` begränsades av toppnivån och ligger på −24,8 LUFS. Inledningsfilmen väntar in varje berättarklipp innan nästa rad börjar.

| Fil | Vald tagning |
|---|---|
| k2-berattare-01 | `294ETWMwccbAzHktYLpG` |
| k2-berattare-02 | `dyudBhOSh252udirHku0` |
| k2-berattare-03 | `kEG0ER5SGMh8qPbV0iol` |
| k2-berattare-06 | `9lVbDPC31jPSrD1lPQEc` |
| k2-berattare-07 | `pGXi0OWkQh2bjXdU64fd` |
| k2-berattare-08 | `6gH4mv2fd991b2wYjyOf` |
| k2-berattare-09 | `mS5bDeSvJ5twwNpBAgqE` |
| k2-berattare-10a | `cMjX8VJ96DJfpMzrBx2a`, omtagen |
| k2-berattare-10b | `xeQsgZ6uCjLe9ZbmHtIe`, omtagen |
| tyke-england | `CkRdNCTWHzOVHku7ygtf` |
| tyke-kande | `Vdi6lYTIOnLM2cN03kDu` |
| tyke-ansikte | `pQoxDwyEiP9Imzx4Q0k6` |
| hjalp-gunnar | `mRIuNBhatvrVVaGfjr8R` |
| hjalp-signal | `H7Gg4keZyH9Lz5QqKksj`, omtagen |
| hjalp-elsa | `0WXEMuAOYV1ZY0e1CWcY` |
| hjalp-uno | `48l38WeBgLEhdUy7TZLR`, omtagen |
| hjalp-gammal | `3vlFsASdNTFDA5O9Oacq` |
| hjalp-sent | `IshEV0XusNIyheLfnMXo` |
| tyke-fisk | `82tuVn8HCsOr3vllmhJd` |

#### Gunnar, bröderna, Ylva och Uno

28 repliker till, i samma flöde och med samma format. Två tagningar per replik kostade 2 300 krediter för de första 27.

Gunnar, Unaman och Sunaman har egna röster gjorda med röstdesign. Tre förslag togs fram per roll och mättes med Praat: grundton, hur mycket tonhöjden varierar och hur hes rösten är. Gunnar fick det hesaste och mest levande förslaget, Unaman det mörkaste och lugnaste och Sunaman det med mest melodi i rösten.

Röstdesignen gör inga barnröster, så Vinaman (15), Ylva (11) och Uno (7) spelas av svenska röster ur ElevenLabs bibliotek. Vinaman är Niklas, Ylva är Saga, som lät mest levande, och Uno är Lisa, den ljusaste rösten.

| Roll | Röst |
|---|---|
| Gunnar | Sigfrids lykta - Gunnar `DbpHlPtCU9hqtpXeJhNf` |
| Unaman | Sigfrids lykta - Unaman `VIppjCwHUcgnevcD4srF` |
| Sunaman | Sigfrids lykta - Sunaman `OYZq6rHGmolgK3IqhDxt` |
| Vinaman | Niklas `09QCNBNMGAQv9kxVeKaK` |
| Ylva | Saga `tPrL2xYfkQnwJhHMMdRM` |
| Uno | Lisa `ycdKCM2Fj0Us7dTwCGoM` |

Utöver manusets regianvisningar fick sex repliker en egen ton: viskande i `unaman-hordu`, torr och varm i `unaman-ljuger`, ivrig i `sunaman-toner` och `vinaman-framtid`, en suck i `vinaman-namn-forut` och livlig i `ylva-visslar`. Tagningarna valdes på samma sätt som ovan.

| Fil | Vald tagning |
|---|---|
| gunnar-hager | `Vj0G9vsrFACYT1lr418U` |
| gunnar-var | `ibK56E4ZkWQPUsIPokGb` |
| gunnar-melodi | `Nf9g9lfdBLwK6LOZxED6` |
| gunnar-teckning | `Ydy6vKFiN4lCiCxBVYh3` |
| gunnar-lykta | `u8UZ803DdHy5oy8AdeZx` |
| gunnar-unaman | `IsfuiWknWQ5cqfmmllgH` |
| gunnar-namn | `rYrtBuoelQeKqIuUManH` |
| unaman-lykta | `L4QuiIRcuEsMV3NaBGBw` |
| unaman-behall | `ETj16FYfApPrq1M9hIfP` |
| unaman-trollkarl | `jX5le2EHvTPxnpbwAzjO` |
| unaman-hjalpa | `yOW9azW4fZyG0MybWebE` |
| unaman-tusen | `bwAN0SnhB81AnEqGiO7J` |
| unaman-forgaves | `2QTLX4r7MHKB6gV5L14W` |
| unaman-signal | `j48uTaaHrk6gFR2M0vic` |
| unaman-uno | `gnV5fjANKIrEiyNdwVmE` |
| unaman-hordu | `g9pg5v5piIdx1ea6yD5M` |
| unaman-davetjag | `ACVamO5yBzVmpMP2IlyX` |
| unaman-ljuger | `WXiljGsADAWPRn3BcV5d` |
| unaman-stanna | `7KosH14kHh8Wnc5jhPjw` |
| sunaman-psalm | `yKiluE33BzD67YA79CkH` |
| sunaman-toner | `ZqXdOvLz7nbsD9xiFwPf` |
| sunaman-sjung | `DgJjYFzp5yAo7bCHf4m0`, omtagen när flickan fick namnet Ylva |
| vinaman-lagor | `hWkvrdB4e9gpEHZmSbVn` |
| vinaman-framtid | `VLvz74KcI6bTwIk7iGB5` |
| vinaman-namn-forut | `Qhu5K201qoftA7K2Bya1` |
| vinaman-oron | `O4aGpWk9NSFZ5mwdNiVW` |
| ylva-visslar | `XpN6HefoBNHEZrbbHVRu` |
| uno-mor | `zCm8sf26U9mPirOLoDrI` |

#### Gröpes besök

Sju repliker i samma flöde och format. Gröpe spelas av Henrik (`SrEXuatZsaPiMUKtNYnc`) ur ElevenLabs bibliotek. `grope-vaga` togs om med lägre röstläge, eftersom de första tagningarna låg klart ljusare än hans övriga repliker.

| Fil | Vald tagning |
|---|---|
| grope-vaga | `B72icLyXLA2w2ZpAy4VT` |
| grope-sjung | `XXnn8aj2FQ1zhFGxIVCw` |
| grope-lanat | `PaeNDkCs3l0hksWpVpSP` |
| grope-bara | `UyZv1lRl8fC9wE65nJwA` |
| sunaman-lagom | `hRADhX75WGDUhV4hCuKe` |
| ylva-grope | `dafPzFe7O34AguTXkVbY` |
| hjalp-grope | `KiRghMZZpeuSJ54PDZvh` |

#### Samtalen mellan scenerna och akt 2

61 repliker i samma flöde och format. Varje figur spelades in i en enda tagning, som sedan delades vid pauserna. Det gör tonläget jämnt inom rollen och kostade 2 675 krediter.

| Figur | Tagning | Repliker |
|---|---|---|
| Ylva | `pGKHTDAU5KjzPhXHwWmD` | 13 |
| Unaman | `WUwIl63gEiiAiJXWZ9Ms` | 17 |
| Gunnar | `UosmzBbOADgXZdGI1x6s` | 13 |
| Tyke | `WYgqG4fdrQrAmupqjJh8` | 7 |
| Sunaman | `ZW0eDAakC4TmZs9jVrKD` | 4 |
| Vinaman | `5zxdFoDQFr98lZ7aPsb6` | 7 |

| Fil | Vem | Text |
|---|---|---|
| ylva-kapp | Ylva | Här! Någon har kilat in en käpp mellan brädorna. |
| ylva-froken | Ylva | Kan du lära mig läsa, som din fröken gör? Vad står det? |
| ylva-krok | Ylva | Kan du läsa det? Vad är det för konstig krok på slutet? |
| ylva-minbror | Ylva | Min bror? Det är ju far som kallar männen till Hov. Om han tror att Gunnar har gjort det bakom hans rygg … |
| ylva-kom | Ylva | Kom ner till båten. Det är något jag vill visa dig. |
| ylva-metspo | Ylva | Jag bad Gunnar rista mitt namn på mitt metspö en gång. Han fick börja om tre gånger. |
| ylva-fisk | Ylva | Till slut ritade han en liten fisk. ”Där står det Ylva”, sa han. |
| ylva-marke | Ylva | Titta på hans eget märke. Det sitter längst fram på båten. |
| ylva-konstigt | Ylva | Är du en sådan som Sigfrid? Från andra sidan havet? Du talar konstigt. |
| ylva-hogst | Ylva | Sunaman säger att Gud sitter långt bak. Därför sjunger jag högst. |
| ylva-imorgon | Ylva | Gunnar har lovat att ta med mig ut på sjön i morgon. Han har lovat det förut också. |
| ylva-runor | Ylva | Kan du läsa runor? Lär mig! Jag vill kunna läsa vad som står på stenarna. |
| ylva-fiskarna | Ylva | Fiskarna hör oss också. Gunnar säger det. |
| unaman-grim | Unaman | Grim måste få se den här. Jag tar med den till tinget. |
| unaman-skamt | Unaman | Sunaman berättade det. Han skämtade inte en enda gång. |
| unaman-silver | Unaman | För det silvret får man en hel gård. Gröpe behövde inte fråga vad det väger. |
| unaman-minhand | Unaman | Grim ska få budkaveln ur min hand, inte ur någon annans. |
| unaman-integlomt | Unaman | Jag har inte glömt vad du visade mig. Inte ett ord till mina bröder än. |
| unaman-fragainte | Unaman | Jag ska inte fråga igen vad du såg. Men du vet var jag finns. |
| unaman-sjong | Unaman | Barnen säger att du började sjunga när alla andra hade tystnat. De tänker göra likadant nästa gång. |
| unaman-altaret | Unaman | Du ställde dig mellan Gröpe och altaret. Nästa gång kommer han kanske inte ensam. |
| unaman-vila | Unaman | Gå och vila. Jag vakar. Det är det minsta jag kan göra. |
| unaman-var | Unaman | Var har du hört dem? |
| unaman-barnen | Unaman | Nu kommer barnen. Sunaman ska lära dem en psalm till midsommarvakan. |
| unaman-raknat | Unaman | Jag har räknat altarsilvret två gånger sedan gästen gick. Inget saknas. Ändå räknar jag. |
| unaman-vakaover | Unaman | Lyktan i taket har brunnit sedan Sigfrid red. Vi turas om att vaka över den. Nu har vi en till att vaka över. |
| unaman-sova | Unaman | Du kan inte heller sova. |
| unaman-ennatt | Unaman | Sigfrid säger att man ska vaka en natt om året för att minnas vad ljuset är till för. |
| unaman-ljushus | Unaman | Vad är det där? Ett hus av ljus … där kyrkan står. |
| unaman-kappen | Unaman | Käppen satt där när jag öppnade för morgonbönen. Jag har inte rört den. |
| gunnar-hov | Gunnar | Vi ses på Hov. Ta med dig det du ritat av. |
| gunnar-naten | Gunnar | En budkavle? I mitt namn? Ylva såg mig ge mig ut med näten före gryningen. |
| gunnar-batmarke | Gunnar | Den där båten lärde far mig att rista innan jag fick gå ut själv. |
| gunnar-lovade | Gunnar | Hon lovade att aldrig berätta det för någon. |
| gunnar-visa | Gunnar | Visa mig kroken. |
| gunnar-dorr | Gunnar | Den har jag sett förut. Ovanför en dörr. |
| gunnar-ting | Gunnar | Far kallar till ting på Hov. Skynda dig. |
| gunnar-porten | Gunnar | Porten är däruppe, där det lyser. Följ stigen. Jag har nät att lägga i ordning. |
| gunnar-fosterbror | Gunnar | Han på stocken är Tyke, min fosterbror. Han biter inte. Han slipar bara. |
| gunnar-behalla | Gunnar | Har de låtit dig behålla den? Då tycker Vinaman om dig. Det är början. |
| gunnar-artag | Gunnar | Sunamans psalm? Jag visslar den, men orden får du ta av honom. Mitt årtag kan du få gratis. |
| gunnar-grope | Gunnar | Var Gröpe på vakan? Honom har jag aldrig hört sjunga. |
| gunnar-tyke | Gunnar | Tyke tycker inte om prästerna. Men han tycker om mig, så han står ut med dem. |
| tyke-gadda | Tyke | Vad stirrar du på? Har du aldrig sett någon rensa en gädda? |
| tyke-prasterna | Tyke | Jag tycker inte om prästerna. Men Gunnar tycker om dem. Det räcker för mig. |
| tyke-slipar | Tyke | Jag slipar. Du tittar. Gå och titta på något annat. |
| tyke-racker | Tyke | Tyke. Gunnars fosterbror. Det räcker att du vet det. |
| tyke-fangst | Tyke | Du är den som Gunnar fiskade upp ur vassen. Jag får alltid höra om fångsten sist. |
| tyke-fangst-namn | Tyke | Du är den som Gunnar fiskade upp ur vassen. Jag är Tyke, hans fosterbror. Jag får alltid höra om fångsten sist. |
| tyke-inte-mig | Tyke | Gäddan är min. Ylva ropade på dig, inte på mig. |
| sunaman-somnar | Sunaman | Barnen somnar snart. Sedan sjunger vi igen i gryningen, om Gud vill. |
| sunaman-glomt | Sunaman | Barnen ska sjunga i natt, och de har glömt psalmen. Jag har också glömt den. Nästan. |
| sunaman-byte | Sunaman | En käpp i dörren och inget bröd till morgonmålet. Det är en dålig byteshandel. |
| sunaman-vers | Sunaman | Jag har försökt skriva en vers om käppen. Ingenting rimmar på budkavel. Det är ett dåligt tecken. |
| vinaman-forsok | Vinaman | Försök du! Dra kort två gånger. Sedan länge. |
| vinaman-inteilla | Vinaman | Inte illa för en främling! |
| vinaman-gasten | Vinaman | Gästen hälsade när han gick förbi klockan. Han sa våra namn rätt, alla tre. Det gör ingen annan här. |
| vinaman-isomnen | Vinaman | Två korta, ett långt. Jag kan ringa det i sömnen. Sunaman säger att jag gör det också. |
| vinaman-hem | Vinaman | Sigfrid kommer hem från kungen om några dagar. Han kommer att vilja veta var du fick lyktan ifrån. Det vill jag också. |
| vinaman-ingenting | Vinaman | Jag hörde ingenting i natt. Och jag sover bredvid klockan. |
| vinaman-hord | Vinaman | Den som ristade käppen vill bli hörd men inte sedd. Annars hade han ringt i klockan. |

## Ljud och musik

- **Tema:** *Ljuset över sjön* kan byggas på huvudtemats rytm, två korta och ett långt, och på Sunamans fyra toner. Förslag till Suno: *Instrumental cinematic Nordic folk score for a time-travel adventure, Värend in the year 1008. Low drone, frame drum and nyckelharpa, a four-note hymn melody passed from a whistling fisherman to a boys' choir, a small bronze bell ringing two short strokes and one long, rising tension, then a hushed dawn over a misty lake.*
- **Miljö:** Årtag, vass, lommar, eld, hästhovar på stig, brons­klocka, gryningskör. Klockan och tonerna ska låta likadant som i kapitel 1.
- **Tystnad:** Överfallet har inget ljud utöver klockan och ropet. Låt tystnaden vara lång.

## Fakta och fri tolkning

| Uppgift | Källa | I spelet |
|---|---|---|
| Sigfrid var en engelsk missionsbiskop som verkade i Norge och Sverige under första halvan av 1000-talet. Han är begravd i Växjö. | [Sigfrid (missionär)](https://sv.wikipedia.org/wiki/Sigfrid_(mission%C3%A4r)) | Som i källan |
| Enligt legenden var Sigfrid i Västergötland för att döpa Olof Skötkonung i Husaby källa när systersönerna dödades. Dopet brukar enligt traditionen dateras till omkring 1008. Uppgiften om dopet är osäker. | Samma | Dopet visas i inledningsfilmen. Året anges som ”omkring 1008”. |
| Unaman var präst, Sunaman diakon och Vinaman subdiakon. | [Unaman, Sunaman och Vinaman](https://sv.wikipedia.org/wiki/Unaman,_Sunaman_och_Vinaman) | Som i källan. Åldrar och personligheter är påhittade. |
| Enligt legenden byggde bröderna en kyrka vid Växjösjöns strand. En ängel i en dröm ska ha visat platsen Östrabo. | [Sigfrid (missionär)](https://sv.wikipedia.org/wiki/Sigfrid_(mission%C3%A4r)), [Sigfrid of Sweden](https://en.wikipedia.org/wiki/Sigfrid_of_Sweden) | Träkyrkan står där koret står i dag. Ljuset från 1959 som tecken är påhittat. |
| Bröderna dödades av en skara värendsbor under ledning av Gunnar Gröpe. Sigfrid fann deras huvuden i ett träkar som flöt på Växjösjön. | [Sigfrid (missionär)](https://sv.wikipedia.org/wiki/Sigfrid_(mission%C3%A4r)) | Överfallet visas aldrig. Att Gunnar, Grims son, och lyktbäraren skär loss karet är påhittat. |
| Kungen tvingade förövarna att betala skadestånd i guld och silver. Sigfrid tog inte emot pengarna. Kyrkan fick gårdarna Hov och Tiutursby. | Samma | Som i källan. Att Grim ger bort Hov och att Sigfrid ber för Gröpes liv är påhittat. |
| Tre huvuden finns i Växjö stifts vapen. | [Unaman, Sunaman och Vinaman](https://sv.wikipedia.org/wiki/Unaman,_Sunaman_och_Vinaman) | Vinaman får veta det |
| Legenden skrevs ner först på 1200-talet och räknas som en opålitlig källa. | [Sigfrid (missionär)](https://sv.wikipedia.org/wiki/Sigfrid_(mission%C3%A4r)) | Därför kan spelet leka med vem Gunnar var |
| Sm 10: Tyke reste stenen efter Gunnar, Grims son. Gud hjälpe hans själ. Tyke viking. Stenen hittades 1813 i korets östra vägg. | [Smålands runinskrifter 10](https://sv.wikipedia.org/wiki/Sm%C3%A5lands_runinskrifter_10) | Att stenens Gunnar och legendens Gunnar Gröpe är två olika män, och varför stenen är utformad som den är, är spelets tolkning. Det finns inget känt samband mellan stenen och legenden. |
| Gunnar, Grim, Ylva, Gröpes person, Kåre, Uno Lind och lyktan | | Påhittade |

Spelet bör säga i dagboken, som i kapitel 1, att personerna är påhittade och att berättelsen om Sigfrid är en legend.
