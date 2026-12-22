# Röster och ljud i Runorna vid koret

## Rollista

Använd **röst-ID** för att spela in nya repliker med samma röst i ElevenLabs. Inspelningens ID identifierar en enskild tagning.

| Roll | Röst | Röst-ID | Spelplats |
|---|---|---|---|
| Berättaren | Egenskapad | `fiBRSxpuB9VRZSuD2Mna` | Filmens inledning |
| Muraren | Egenskapad | `iA24kOZl9uPyKTMnKSCf` | Klockslagen och den tappade mursleven |
| Arkitekten | Kalle | `ralbuCZ5vQOe3OwaYhYc` | Grälet på kyrkbacken |
| Vaktmästaren | Brage | `nEJYXtiAMFuP7hh9yoi4` | Grälet på kyrkbacken |
| Elsa Lind | Karin | `2z4pujvcLHrr5ilDhLnD` | Första samtalet |
| Tyke | Bertil – Swedish Documentary Narrator | `1YQIr4lPAfxMwOCTwqAb` | Ropet från ställningen och minnet vid sjön |
| Sommarhjälpen (spelaren) | Filip | `ISDDl0xPNLMD73L5PQj4` | Ropet och de fyra tankarna |

Kalle, Brage, Karin och Filip spelades in med `eleven_v4`. Vilken modell som användes för de egenskapade rösterna är ännu inte dokumenterat.

## Filmens ljudspår

[Introfilmens färdiga mix](../assets/intro.mp3) innehåller berättarröst, musik, klockslag, murarens reaktioner, grälet och spelarens rop. De enskilda originalfilerna ingår inte i repot. [Filmens tidslinje](../assets/summer.js) innehåller undertexterna, inklusive berättarens text i `lines`. Undertexterna kan avvika något från inspelningsmanuset.

- **Berättarröst** från `sigfrids lykta - intro.mp3`.
- **Musik** från Suno, *Distant Church Bells* (instrumental), artist `bhasslebro`, spår-ID `5c00beda-d812-461d-9a07-7204fed5150a`.
- **Klockslag** från `A_mysterious_sequenc_#2-1797323056141.mp3`, bearbetad till den mjuka varianten B. Två korta slag vid 50 och 51,5 sekunder följs av ett långt vid 55 sekunder.

### Murarens reaktioner

Tiderna anger när undertexten börjar i filmen.

| Tid (s) | Källfil | Undertext |
|---|---|---|
| 50,62 | `murare_grunt.mp3` | Hm? |
| 53,08 | `murare_reaction_02.mp3` | Va i… |
| 56,76 | `murare_reaction_03.mp3` | Men… vad i all sin dar?! |
| 59,24 | `murare_reaction_04.mp3` | Oj! |
| 60,43 | `murare_reaction_05.mp3` | Se upp där nere! |

### Grälet på kyrkbacken

De fyra inspelningarna hör till `assets/intro.mp3`. Undertexter och talpauser finns i `assets/summer.js`. ElevenLabs-modellen är eleven_v4. Kalle spelar arkitekten och Brage spelar vaktmästaren.

| Start (s) | Roll | Röst-ID | Inspelningens ID | Manus |
|---|---|---|---|---|
| 63.18 | Arkitekten | ralbuCZ5vQOe3OwaYhYc | BTyVpsjAHg8pgEX297HH | [annoyed] Men vad i all världen håller du på med? Varför ringde du precis när jag skulle sätta upp skylten? |
| 69.08 | Vaktmästaren | nEJYXtiAMFuP7hh9yoi4 | DGPFb0422qn1eb6iTbNh | [incredulous] Jag? Men käre nån… kläppen ligger ju på verkstaden! |
| 74.06 | Arkitekten | ralbuCZ5vQOe3OwaYhYc | n3cVEUBzWeUBfmv9yWUY | [suspicious] Hur kan det då ha ringt? |
| 77 | Vaktmästaren | nEJYXtiAMFuP7hh9yoi4 | audOidAk1kIyAOixImZ7 | [quietly] Ja… det undrar jag också. |

## Första samtalet med Elsa

Kvinnan i rött är Elsa. Ropet i slutet av filmen riktas till henne. Innan spelaren har antecknat skolsignalen eller lagt ihop bevisen spelas `assets/elsa-halsning.mp3` upp. Spelaren kan svara direkt. Frågan om Uno leder till `elsa-bror` och kan följas av `elsa-signal` i samma samtal.

Efter anteckningen och före bevisningen har Elsa två nya textrepliker i [manuset](manus.md). Återbesöket och påminnelsen om signalen saknar ännu inspelning.

Karin (`2z4pujvcLHrr5ilDhLnD`), ElevenLabs eleven_v4, inspelning `761vpj623UglJ3vWZK1q`. Ljudnivån har höjts med 5 dB i spelet.

> [warmly] Du ser ut som en av mina elever när de har en fråga, men inte riktigt vågar ställa den.

## Spelaren ropar efter Elsa

Vid 81,00 sekunder i `assets/intro.mp3` ropar sommarhjälpen efter Elsa. Hon hejdar sig under ”Hallå!” och börjar vända sig bort när spelaren ropar ”Vänta!”.

Filip (`ISDDl0xPNLMD73L5PQj4`), ElevenLabs eleven_v4, inspelning `7AlskytZTcWLWTNME9Iz`.

> [calling out urgently] Hallå! Du i rött! Vänta!

## Sommarhjälpens tankar

Filip (`ISDDl0xPNLMD73L5PQj4`), ElevenLabs eleven_v4. Ljudet ligger i `assets/tankar/<spår>.mp3`. Varje tanke hörs första gången spelaren antecknar spåret, förutsatt att ljudet är på och spelaren ännu inte har pekat ut Elsa. Texten visas även med ljudet av.

| Spår | Inspelningens ID | Manus |
|---|---|---|
| bell | ireLPWg5g4qk0rFuuG8Q | [curious] K sjutton… Vem håller reda på alla de här numren? |
| ledger | hs9EpNzTvEhdg3Rd80vk | [thoughtfully] Så varje nummer hör ihop med ett namn… |
| mason | BvAuwUmOTyBm2BTlVR8g | [puzzled] Två korta och ett långt… Det låter ju som en signal. |
| lesson | CARAkGBZBy0AisRjq5Su | [amused] Undrar hur länge man minns en sån där skolsignal. |

## Ljud under spelet

- [Elsas hälsning](../assets/elsa-halsning.mp3) och [spelarens tankar](../assets/tankar/) är separata ljudfiler. [Samtalen och ledtrådarna](../assets/inquiry.js) styr när replikerna hörs.
- [Kyrkbackens miljöljud](../assets/kyrkbacken.js) skapas lokalt med Web Audio. Stegen följer underlaget och gånganimationen. Lövsus, fågelsång och hammarslag varierar med väder, plats och tid på dygnet.
- [Summer.score](../assets/summer.js) skapar spelmusiken, träknackningen och årtagen. [1959.html](../1959.html) hanterar ljudinställningarna och väderljuden.

## Huvudtema – Två korta, ett långt

Två instrumentala förslag till *Sigfrids lykta*, skapade i Suno med `v6-mini`. **Version B** är [huvudmenyns musik](../assets/huvudtema.mp3). Spelfilen är sänkt med 8 dB och har mjuk in- och uttoning. Version A är ett alternativ som inte används i spelet. Introfilmen använder fortfarande *Distant Church Bells*.

Utgångspunkten var att låna rytmen från mysteriets klocksignal och låta en ljus sommarmelodi glida över i moll. Som musikalisk miljö föreslogs en liten akustisk ensemble i Växjö, juni 1959.

| Version | Längd | Kännetecken enligt Sunos ljudanalys | Suno-ID |
|---|---|---|---|
| A | 1 min 48 s | Akustisk gitarr, lätta slagverk och en lång efterklang. Lyssna på öppningens första 15 sekunder. | `fc5da396-7576-400e-b1cb-40a4a30e584e` |
| B | 1 min 48 s | Ensamt piano som får sällskap av cello. Lyssna efter den låga cellotonen runt 0:45. | `c3bf201c-c44e-40d2-9153-cae57e042463` |

### Musikprompt

> Instrumental main title for a Swedish mystery adventure. Växjö, June 1959. Intimate Scandinavian folk chamber score, lilting slow 6/8, D major with a fleeting B minor shadow. A warm upright piano opens alone with a memorable three-note call: two short notes rising to a long held note, D E A. A single Swedish fiddle answers with a tender, hummable eight-bar melody. Soft pizzicato cello and fingerpicked nylon guitar give the pulse of footsteps on gravel. Airy clarinet takes the melody under the birches. Halfway, a hushed minor variation with a glint of celesta suggests an ancient lantern stirring. Return to the sunny fiddle tune, then the three piano notes alone with a soft natural decay. Spacious pauses, gentle dynamics, small acoustic ensemble, warm vintage recording, childlike curiosity and quiet wonder.

## Elsa Linds 3D-modell

`models/elsa.glb` är den riggade exporten från Meshy Pro. Modellen har 15 675 trianglar, en färgtextur på 2048 × 2048 pixlar och ett Mixamo-skelett med fingerben. Meshy använde 21 krediter för modell, kontroll och riggning.

- Modell med Meshy T2.5 och textur med N1 – `01a2885c-ac34-75ab-a3bf-189fbcdbb808`
- Riggning – `01a2885e-03b8-74c6-80cf-57e647c30616`

Kör `python blender/packa.py elsa.js elsa.glb` efter en ändring. Bara 1959 laddar den inbäddade filen. Om modellen saknas används den tidigare figuren.

Exporten saknar animationsklipp och ansiktsrigg. `assets/mixamo.js` överför gång, gester och huvudrörelser från spelets figur till skelettet. Blinkningar, ögonbryn och munrörelser simuleras genom små förskjutningar av ansiktets hörnpunkter. Kontrollera ansiktszonerna i viloposen om modellen byts ut.

Elsas pupiller, ögonlock och munöppning ritas i figurens material. Talrörelserna för hälsningen följer en tabell med ljudstyrkan i talbandet i 50 ms steg. Vid ny inspelning av `elsa-halsning.mp3` behöver även `elsaSpeech` uppdateras. Övriga repliker har förenklad mimik.

## Murarens 3D-modell

`models/murare.glb` är en riggad export med 13 746 trianglar, en färgtextur på 2048 × 2048 pixlar och ett Mixamo-skelett med fingerben. I spelet är muraren 1,82 m hög med keps. Kör `python blender/packa.py murare.js murare.glb` för att uppdatera den inbäddade filen för 1959.

| Steg | Meshy-ID | Krediter |
|---|---|---:|
| Referensbild med Nano Banana 2 Lite | `01a2887e-a1db-7605-a853-da4f176abbea` | 3 |
| T3 Preview, 15 000 trianglar som mål, N1 | `01a2887f-b0fd-7009-bcfd-97048d7f4210` | 20 |
| Riggkontroll | `01a28881-f725-75af-851d-7872ffd48948` | 1 |
| Riggning | `01a28882-3e79-74e3-8fa1-350340c8a670` | 5 |

Ett tidigare T2.5-utkast kostade ytterligare 15 krediter och används inte i spelet.

`assets/mixamo.js` fäster sleven i vänster hand och kompenserar för figurens skala. När fingrarna öppnas tar `assets/trowel.js` över rörelsen från handtagets aktuella position och vinkel. Kontrollera särskilt övergången vid 60 sekunder efter byte av rigg.

### Puts och murslev

I `blender/restaurering.py` bygger `plaster` den röda putsen från marken och ett skikt färskt bruk vid murarens arbetsplan. Arbetskanten är en tolkning för spelet. Dess läge är inte belagt i fotografierna. Materialet `bruk` får putsens textur och en ljusare ton mot den färska kanten i `assets/materials.js`.

Arbetsytan ligger vid z = 9,77 i spelet. `attachTrowel` i `assets/mixamo.js` vinklar bladet utifrån greppets läge när muraren arbetar. Vid ändringar av vägg, rigg eller slev kontrollerar `tests/smoke.py` kontakten med bruket under tre delar av rörelsen samt övergången till fritt fall.

## Arkitekten och vaktmästaren

Båda modellerna är riggade med Mixamo och fingerben. Referensbilderna skapades med Nano Banana 2 Lite. Meshy T3 Preview använde 15 000 trianglar som mål och N1 skapade färgtexturerna. Kostnaden var 29 Meshy-krediter per figur, inklusive referensbild, kontroll och riggning.

| Steg | Arkitekten | Vaktmästaren |
|---|---|---|
| Referens | `01a2899f-9661-73b6-acd5-e07e1298de71` | `01a2899f-bc37-75a6-8350-5b8d3b22ddf6` |
| Modell | `01a289a0-4077-7554-a3e7-e8332e1b3641` | `01a289a0-6358-70d5-928d-448c2ae95160` |
| Riggkontroll | `01a289a0-fd2c-7274-b23d-5ce54a4ae676` | `01a289a1-5b11-7139-bc30-fc2c8bbcba95` |
| Riggning | `01a289a1-3d5d-7421-aa1f-6d879064955e` | `01a289a1-d227-74dc-8f96-c78389e7708b` |
| Modell i spelet | `models/arch.glb`, 13 749 trianglar | `models/vakt.glb`, 13 929 trianglar |
| Höjd med huvudbonad | 1,88 m | 1,75 m |

Spelfilerna använder JPEG i 2048 × 2048 med kvalitet 92 och full färgupplösning. Arkitektens geometri och skelett är oförändrade.

Vaktmästaren kom från Meshy med stort huvud och korta ben och såg ut som en seriefigur bredvid arkitekten. `blender/proportioner.py` förlänger benen och överarmarna och gör huvudet, händerna, axlarna och ärmarna mindre, i både geometri och skelett. Skriptet utgår från originalet i commit `3ca312b` och får inte köras två gånger på samma fil. Ögonhöjden i spelet är 1,59 m, och kamerorna i grälet och samtalen följer den.

Kör `python blender/packa.py kyrkbacken.js arch.glb vakt.glb` för att uppdatera den inbäddade versionen.

`attachPlans` fäster ritningsrullen i arkitektens högra hand. Under grälet styr `stageBell` blickar och gester. `churchDialogue` i `assets/mixamo.js` innehåller ljudstyrkan för varje klipp i 50 ms steg från klippstarten i `assets/summer.js`. Uppdatera tabellen vid ny ljudmix eller ändrade klipptider. Talpauserna följer replikernas tidsgränser. Detta är förenklad mimik utan fonemanalys.

## Sommarhjälpens 3D-modell

Spelaren är 1,71 m lång i scenen. `models/hero.glb` har 13 798 trianglar och en färgtextur på 2048 × 2048 pixlar (JPEG, kvalitet 92, 4:4:4). Packa för offlinebruk med `python blender/packa.py hero.js hero.glb`.

| Steg | Meshy-ID | Beräknade krediter |
|---|---|---|
| Referens, Nano Banana 2 Lite | `01a289ab-0966-7310-bd08-36fbaaf6f38e` | 3 |
| T3 Preview, 15 000 trianglar som mål, N1 | `01a289ac-e6b5-733e-9fdc-514d7c509abc` | 20 |
| Riggkontroll | `01a289ad-d385-7359-8f64-09359af2e4d4` | 1 |
| Mixamo med fingerben | `01a289ae-0c47-7054-907d-632ac259a7c3` | 5 |

`Characters.walk` driver ben och armar utifrån tillryggalagd sträcka. `attachGear` i `assets/mixamo.js` flyttar väskan och lyktan från reservfiguren till spelaren. Lyktans vridpunkt ligger i ringen och följer höger hand. Axelremmens mått och handens grepp är anpassade till den här modellen. Klättringen har en separat tecknad figur i `assets/scaffold.js`.

## Kroppsspråk i samtalen

`Characters.converse` i `assets/characters.js` körs efter gång och grundpose men före `poseModel`. Blicken utgår från samtalspartnerns riktning och höjd. Sommarhjälpen nickar med en kort fördröjning. Arkitekten lyfter ritningen med höger hand och muraren gestikulerar med handen som är fri från sleven.

`say` i `1959.html` kan ta en tabell med gester som sjätte argument. Index börjar på noll. `{1:"pocket"}` får vaktmästaren att titta ner mot fickan på andra sidan i samtalet. `{1:"roof"}` får muraren att lyfta blicken mot taket. En gest följer den sida som visas även när spelaren bläddrar bakåt.

Elsas hälsning följer ljudets uppspelningstid när ljudet är på. Repliker utan inspelat tal använder tiden sedan repliken visades. I filmens gräl styr `stageBell` lyssnarens reaktion utifrån tiden i respektive klipp. Inställningen för minskad rörelse stänger av de nya gesterna.

## Röstsatta samtal efter filmen

17 repliker med Kalle, Brage, Karin och murarens egen röst. Samma röst-ID som i rollistan. ElevenLabs-modellen är `eleven_v4`. Flödet är `SMsiVuuC3tlOvzPfUEGX`. Förhandsberäkningen var totalt 2 027 krediter för två tagningar per replik.

Ändra undertexterna i [manus.json](../assets/repliker/manus.json). Spara ljudfilerna med motsvarande namn i samma katalog och kör `python3 tools/repliker.py` med ffmpeg installerat. Det bygger [repliker.js](../assets/repliker.js) för direkt laddning även från fil. Ljudet läses först när respektive replik visas. Munöppningen följer talenergin mellan 180 och 1 500 Hz i steg om 50 ms. Pauser, betoningar och replikspecifika gester använder samma ljudklocka. Vid omtagning behöver även tidpunkterna i `Characters.converse` kontrolleras.

Vid första mötet med Uno är originalet `arch-namn.mp3` delat i pausen vid 8,95 sekunder. `arch-rosten` slutar efter ”två ord”. Först när spelaren frågar ”Vad sa han?” hörs `arch-fel`. Båda använder Kalles ursprungliga tagning. Musik och utomhusljud dämpas från 6,65 sekunder i första klippet och återkommer när spelaren lämnar citatet. Vid omtagning behöver även `listeningToTower` och kamerans tider i `1959.html` kontrolleras.

| Fil utan ändelse | Vald tagning i ElevenLabs |
|---|---|
| arch-spik | `7H8LsLkNeb8TAnGQfWzd` |
| arch-rosten och arch-fel | `OUPPD1XHUoP4BOzvApvx` |
| arch-tidning | `Kmv4zRYJjutUs3Gr4XRJ` |
| vakt-kort | `JWIyha8clWoVssRPYwrA` |
| vakt-sak | `aH4cIoEiYRvpOogc4V1u` |
| vakt-ficka | `7TPjuVXSA3gUNMysp5IJ` |
| murare-signal | `0Yw3h8rAOv5dlCrxEDU4` |
| murare-grus | `udnWypvfNMp5vKS2tMX6` |
| elsa-signal | `6vHFlcqfPqHl25vrq53r` |
| elsa-kort | `zZwntUCj1jSVUWkQY77p` |
| elsa-rytm | `BstQInk6luZTKi6R2dDx` |
| elsa-elev | `3LYjkharSHHDcm3hLzxZ` |
| elsa-spik | `Cmlnoa0Eti7MByY7xvAB` |
| elsa-ljus | `03AXPUr3tUZWqDNwEy47`, omtagen med ny text |
| arch-efter | `yPB7CNrJmIi3dLdEbwWh` |
| arch-gunnar | `sW9ZjWVT1o9YHYnkmraz` |
| arch-rad | `2wY0KMlOgBbJQZwo67VM` |

### Vad spelaren vet

* Arkitekten hörde ”Fel namn” när slagen hade tystnat. Den som gått direkt till Elsa kan missa det samtalet. Den vägen får spelaren själv undra vem som ropar från tornet.
* Handklockan och lånekortet ger K 17. Muraren och lärarinnan ger signalen. Bara ett av dessa par behövs. Elsas första svar följer det bevis som spelaren faktiskt valde.
* Har spelaren knippan får Elsa lämna tillbaka den. Har spelaren börjat leta får muraren hitta den. Innan dess känner spelaren bara till körens nyckel.
* Efter att skylten är klar kan Elsa fortfarande avslöjas. Då beskriver hon ett framtida besök i stället för en uppläsning som aldrig ägde rum.
* Vid sjön berättar Tyke vad han lovade Gunnar. När skylten rättas blir både den som reste stenen och den som skulle bli ihågkommen nämnda.

[Slutscenens vissling](../assets/gunnars-vissling.mp3) återger de fyra tonerna i sjögåtan i `assets/seals.js`, en oktav högre. Den hörs även om spelaren hoppade över sidospåret. Den är syntetiserad utan rösttjänst och pausas med samma ljudkontroll som replikerna.

### Var finns spåren?

Handklockan ligger i gräskanten vid södra gången efter att mursleven har fallit. Antecknar spelaren K 17 visas klockan i väskan tills den lämnas tillbaka till Elsa. Detta använder befintliga sparfält för klockan och spelarens val. Om spelaren löser gåtan enbart via vittnena berättar Elsa var hon tappade klockan.

Vaktmästaren visar lånekortet ur sin anteckningsbok på begäran. Samtalsvalet är oberoende av nyckeluppdraget. Repliken `vakt-kort` är klippt från den dokumenterade tagningen för att ta bort den gamla platshänvisningen. Tabellen för munrörelser är ombyggd efter klippet.

### Fler samtal om skolklockan, nycklarna och svalan

Ytterligare 24 repliker spelades in med samma fyra röster och `eleven_v4` i samma flöde. Förhandsberäkningen var 2 303 krediter. Tabellen nedan gäller dessa nya klipp. Totalt finns nu 41 repliker i `assets/repliker` utöver den separata hälsningen.

Murarens sju nya repliker följer arbetet vid ställningen och berättelsen om hans far. När teckningen är klar berättar han vad han ska göra med den när han kommer hem. Vaktmästaren använder samma ljudklipp för ledtråden om var tiden står still även om Elsa lånade ut nyckeln. Arkitektens slutreplik beror på vad spelaren lovade Elsa eller om klockans gåta fortfarande är olöst.

`spoken(clip,extra,before)` visar texten från manuset med eventuell text efter eller före repliken. Scenanvisningar om klockan, knippan och skylten visas i kursiv stil. De läses inte upp av rollfigurerna.

| Fil utan ändelse | Vald tagning i ElevenLabs |
|---|---|
| vakt-bok | `V51MysbBCLDdw1eRnUXE` |
| vakt-cykel | `QpJxPd6O8lAW5mu6GyqY` |
| vakt-nyckel | `tkGpxwwV23yjHFMv7r4N` |
| vakt-skrin | `0vl8E1ktJvnkM6Xbsop9` |
| vakt-tid | `Os2Wlj5RKP0x35M5XXNK` |
| vakt-gunnar | `XUWryI7uYqbOi818uay3` |
| murare-sommar | `iC4SoUB4nCqO6EAoB7JI` |
| murare-tak | `pSu6H95tPQzjHumg1GR9` |
| murare-virke | `k8Wn3LfOQ1SkDqSmV4fa` |
| murare-nils | `DrnOwFMkokWkXgHeH7Xy` |
| murare-minne | `nRGLiXnXa078kigtlv9U` |
| murare-penna | `HrKgPnFVxgRzkfkIDcKX` |
| murare-pojk | `eBVNY5FTKVF7R9Mum3I0` |
| elsa-bror | `BkEAu2cAHhPyNw2LDOrn` |
| elsa-klass | `eGJe5sJwvPRAd5vlk3k5` |
| elsa-tyst | `3lfrk7Qgwz0yg1dsZR7N` |
| elsa-koren | `ICwiZin4QotldblSYdQV` |
| elsa-slag | `jA6cTdN6veWNPobjLVGc` |
| arch-hammare | `QzZi4ErseezYDj1riNpD` |
| arch-kvinna | `2MxHiaIeDPVWChCPe0Le` |
| arch-torn | `Z8V1Qc4oSNivHyQIiAgk` |
| arch-svar | `F1i3LBPf4xVu3zywWJqt` |
| arch-elever | `B9HghmA0IdxHSvdfw6tN` |
| arch-tyst | `6QOnoojZZMqpPMaX6zaj` |
| arch-bild | `Phkc77qIfJFKM35EovuG` |

## Tyke vid sjön

Eleven v4 på svenska. Ropet har tre korta ekon (109, 226 och 383 ms). Vid stenen hörs samma röst nära och utan eko. Spelarens ord och scenanvisningarna visas i kursiv text. Dagboken återanvänder svaret som hör till `S.reply`. Hammarslaget och vågorna skapas med Web Audio. Tyke vänder sig från stenen när han talar.

`tyke-lofte` spelades in på nytt inför [kapitel 2](kapitel-2.md). Tyke lovar nu att Gunnars namn ska höras tillsammans med faderns, så att ingen tar honom för en annan Gunnar. Den tidigare tagningen var `VQJOrKZOVOca6UG8ZyrM`. Samtidigt tillkom vaktmästarens `vakt-gunnar` om Gunnar Gröpe i Sigfridslegenden. Han säger den morgonen efter mötet med Tyke. Båda klippen ligger i flödet `SMsiVuuC3tlOvzPfUEGX` och kostade 388 krediter för två tagningar vardera. De valda tagningarna har fått ren förstärkning med ffmpeg, 1,6 dB för Tyke och 8,6 dB för vaktmästaren, så att nivån ligger nära de övriga replikerna.

| Replik | Tagning |
|---|---|
| tyke-igen | `Oy1GvB8LwZVHKw6MaCgE` |
| tyke-lofte | `hZPypysKGKnrb9hGUdJ5` |
| tyke-school | `J0TpIqOV4RmNSOJYygQD` |
| tyke-whisper | `olfIMTUTyaarvVI4n6es` |
| tyke-boat | `a1pQ4muVPLVcdkjBZTUx` |
| tyke-bird | `ZYEMoPNjjS1FUgtDBxXf` |
| tyke-name | `h4yFYNhxcUjQgdZu7hyM` |
| tyke-hem | `WQHHyi0cH3JeBf5rp47W` |

### Tykes 3D-modell

Tykes utseende är en fri tolkning av en småländsk hantverkare kring år 1050. Han bär en roströd ulltunika med vävd kant, läderbälte, benlindor och låga skor. Sm 10 ger oss namnet men säger inget om hans utseende eller vem som högg runorna.

| Steg | Meshy-ID |
|---|---|
| Referens, Nano Banana 2 Lite | `01a28f3c-1f61-71a8-ae71-0f1550b56c8f` |
| T3 Preview, 15 000 trianglar som mål, N1 | `01a28f3c-c999-7127-803c-d1746c233ac6` |
| Riggkontroll | `01a28f3d-574f-7683-ab90-c3f7fa08b412` |
| Mixamo | `01a28f3d-b88a-7790-ba32-6c1b988881a8` |

Totalt 29 Meshy-krediter. `models/tyke.glb` har 13 514 trianglar och en färgtextur i 1024 × 1024, JPEG med kvalitet 92. Modellen är 1,78 m i spelet. Kör `python3 blender/packa.py tyke.js tyke.glb` för att uppdatera den inbäddade filen.

I `assets/vision.js` styr `bindTyke` slaget, vändningen och hur Tyke lägger ner hammaren vid `tyke-hem`. Riggen saknar separata fingerleder. Två formförändringar styr greppet och käken. Käken följer ljudstyrkan i repliken, vilket ger förenklade talrörelser. Vid minskad rörelse visas de färdiga poserna direkt. Kameran utgår från utrymmet ovanför dialogrutan.
