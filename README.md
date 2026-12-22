# Sigfrids lykta – Växjö genom tiden

Öppna `index.html` i en modern webbläsare. Hela spelet, inklusive typsnitt, modeller och 3D-motor, kan köras offline. Behåll mappstrukturen när du packar upp det. Det går också att starta en lokal webbserver med `python -m http.server 3000` i projektmappen och öppna [spelet på port 3000](http://localhost:3000/).

[Röster och ljud](docs/kyrkbacken.md) samlar rollistan, ElevenLabs-ID:n, manus, musik och ljudeffekter för *Runorna vid koret*.

[Seriens manus](docs/manus.md) beskriver lyktans regler, de återkommande motiven och kapitlen från 1959 till i dag. [Kapitel 2, *Ljuset över sjön*](docs/kapitel-2.md), är spelmanuset för resan till Värend omkring år 1008.

I huvudmenyn kan du spela och pausa *Två korta, ett långt* med notknappen. Tryck på den om webbläsaren hindrar musiken från att starta automatiskt. Högtalaren styr allt ljud.

## Huvudäventyret

Om du har spelat tidigare kan du välja *Fortsätt äventyret* eller *Spela från början* i huvudmenyn. En ny omgång sparas separat i webbläsaren med egna uppdrag, fynd och fotografier. Under *Fortsätt äventyret* väljer du mellan dina omgångar, med den nyaste överst.

Startknappen öppnar **Runorna vid koret**. Kameran rör sig från Växjösjön till en lykta i ställningen sommaren 1959. Inledningen är 84 sekunder lång och har svensk berättarröst, undertexter och musik från *Distant Church Bells*. Om webbläsaren kräver ett tryck för ljud väljer du *Spela inledningen*. Tryck på bilden eller Esc för att hoppa över. Den hoppas över automatiskt om du har valt minskad rörelse eller har kommit en bit in i något uppdrag. Från kyrkbacken kan du välja *Se inledningen igen* i dagboken. Du återvänder till samma plats efteråt. Filmknappen är dold när minskad rörelse är aktiverad.

- På mobil kan du dra nedtill till vänster för att gå. Spaken följer tummen vid långa drag. När ringen blir gul springer du. Svep med andra tummen för att se dig omkring och nyp med två fingrar över bilden för att zooma. Tryck på centreringsknappen eller R för att få kameran bakom figuren igen. Under klättringen visas separata knappar.
- Under *Dagbok → Styrning* kan du justera kamerans känslighet, välja en fast spak, flytta spaken och klätterpilarna till höger eller slå av gång med tryck på marken. Du kan fortfarande trycka på personer och föremål. Inställningarna sparas lokalt i webbläsaren.
- Med handkontroll styr du med vänster spak och tittar med höger. Tryck in höger spak för att centrera kameran. Håll B för att springa. A väljer eller hoppar, styrkorset byter svar och Start pausar på ställningen.
- Första gången du går in i sakristian öppnas dörren i en kort scen. Välj *Hoppa över*, tryck Esc eller använd A eller B på handkontrollen för att gå direkt till rummet. Vid återbesök eller med minskad rörelse hoppar spelet över scenen automatiskt.
- I sakristian kan du svepa åt sidan eller växla mellan föremålen med pilarna. *Alla föremål* visar alla åtta vyerna och vilka fynd du har tagit. Tryck på *Undersök* eller direkt på föremålet. I moraklockans närbild kan du trycka direkt på fyndet eller använda knappen. Med nyckeln kan du öppna skrivbordslådan. Tryck på föremålen eller välj med pilarna och Enter. Välj *Stäng*, tryck Esc eller använd B för att stänga närbilden. *Gå ut* finns uppe till vänster.
- På dator går du med WASD eller piltangenterna. Håll ned Skift för att springa. Kameran följer svängarna och håller riktningen när du backar. Under *Dagbok → Styrning* kan du stänga av följningen. Med minskad rörelse är den avstängd från början. Vrid kameran med Z och X eller centrera den med R. Använd E för att prata och mellanslag för att hoppa på ställningen. Flytta mellan runorna med pilarna och välj med Enter.
- Tryck på marken eller på ett föremål för att gå dit. Tryck på *Stanna* eller Escape för att avbryta promenaden. I samtal kan du trycka på texten för att gå vidare och på bakåtpilen för att läsa om en replik. Öppna *Dagbok* för att se ledtrådar, föremål, väder och lugn klättring. När du har avslutat huvuduppdraget kan du lyfta lyktan igen i dagboken.
- Under spelet börjar bakgrundsmusik och steg efter första inmatningen i spelet. Stegen låter olika på grus, gräs, sten och trä och följer farten. Vid björkarna hörs lövsus och fågelsång. Hammarslagen tilltar nära ställningen och tystnar vid kraftigt regn och i skymning. Miljöljuden skapas lokalt med Web Audio och dämpas under samtal. Högtalaren styr ljudet. Väderljud kan också väljas i dagboken.

Öppna fönsterluckan i sakristian och undersök avritningen. Välj *Mot solen* för att läsa blekt bläck och *Vänd bladet* för att undersöka baksidan. Zooma in och rulla över bladet för att följa runorna. När du har tagit avritningen kan du undersöka den igen vid den tomma ramen.

### Fri blick på dator

Tryck F eller välj *Fri blick* på kyrkbacken. Rör musen för att se dig omkring. Vänsterklick eller E låter dig prata med en person eller undersöka något i närheten. Om webbläsaren blockerar muslåset fungerar rörelser över spelytan fram till kanten. Tryck Esc för att återgå till att klicka på marken för att gå. Spelet släpper också musen när du öppnar en meny eller inleder ett samtal. Tryck F igen för att återuppta fri blick.

### Uppdrag och karta

Tryck på uppdraget i skärmens övre kant eller använd J. Du kan följa ett uppdrag i taget eller välja *Sluta följa* för att utforska fritt. Uppdragslistan visar aktuella och avklarade delmål. Det går att göra framsteg i alla fem berättelserna oavsett vilket uppdrag du följer.

- I **Namnet i stenen** har en röst ifrågasatt namnet på arkitektens minnesskylt. Ta reda på vem stenen restes efter. Efter mötet vid lyktan återvänder du till arkitekten för att göra färdigt skylten tillsammans. Öppna *Tidigare i berättelsen* i dagboken eller under huvuduppdraget för att läsa om hur du hamnade här.
- **Vem ringde?** börjar med ett gräl om den nya skylten. Du kan undersöka föremål på kyrkbacken eller fråga vittnen vad de hört. Dra på ett föremål för att vrida det, använd piltangenterna eller välj *Vänd*. Tryck på *Anteckna* när du ser en märkning. I *Dagbok → Vem ringde?* kan du jämföra två spår och pröva din teori. Dina val påverkar samtalen, vägen till sakristian och vad som händer nästa morgon.
- **De tre lågorna** börjar med ett blått sken på grusgången. Ett sigill kan ristas med fingret eller punkt för punkt. Melodin går att följa med blicken. Efter första sigillet kan du växla mellan dagsljus och skymning på kartan.
- **Svalans märke** handlar om ett löfte till en liten pojke. Du kan tala med muraren först eller upptäcka spåret själv. De tre lågorna och Svalans märke kan ge nya svarsalternativ i huvudberättelsens slutscen.
- I **Morgondagens tidning** får du fotografera tre motiv åt lokaltidningen. Uppdraget är frivilligt. Du kan ta bilder när du vill ute på kyrkbacken.

Öppna kartan med kompassen eller M. Den blå punkten visar din position. Om du kör fast, välj *Ledtråd* under uppdraget för en vink. Välj sedan *Visa vägen* för en markör, en gångväg och knappen *Gå till målet*. Hjälpen slutar när delmålet är klart, du byter uppdrag eller du laddar om. Uppdragssteg, valt uppdrag och ljus sparas med kapitlet. Om du börjar om nollställs alla fem berättelserna.

### Kameran och albumet

Tryck på kameran eller C för att se genom sökaren. Dra över bilden eller använd piltangenterna för att sikta. Använd reglaget för att zooma och välj färg eller svartvitt. Tryck på avtryckaren för att ta bilden. Kameran visar bara spelvärlden.

Under *Album* sparas den senaste bilden av varje uppdragsmotiv och ett eget motiv i din webbläsare. Tryck på en bild för att hämta den. När alla tre uppdragsbilder finns i albumet kan du välja *Tidningen* och hämta din egen förstasida. Albumet finns även i dagboken. Om du börjar om raderas bilderna ur albumet.

### Över taken

Stegen vid ställningen öppnar en separat actionbana med en egen startskärm. Håll vänster eller höger för att springa. Glid mellan pilarna för att vända utan att släppa. Använd A och D eller piltangenterna på dator. Hoppa med mellanslag eller med *Hoppa* på mobilen. Du klättrar automatiskt vid stegarna. På högre våningar finns rörliga hissflak. Ett fall tar dig tillbaka till början av samma våning.

Pausa med pausknappen eller Escape. Där kan du fortsätta, börja om, välja en lugn bana med hela plankor eller gå ner till marken. Om du lämnar banan får du börja från marken nästa gång.

## Kapitel 2 · Ljuset över sjön

I `1008.html` kan du spela hela *Främlingen med lyktan* och inledningen av akt 2, *Vilken Gunnar?*. Kapitlet låses upp när namnet i stenen är räddat. Då leder delmålet *Bär lyktan till runstenen* tillbaka till runstenen. Där slår tornklockan två korta och ett långt, lyktan tänds och spelaren kan lyfta den till stranden vid Östrabo, år 1008. Kapitlet finns också under *Fler äventyr* i menyn och använder samma spelomgång (`?spel=N`) som kapitel 1. Framstegen sparas i `S.k2`.

I vassen kan du gå och vrida kameran direkt. Lyssna efter fyra toner och leta efter det randiga seglet i dimman. Tryck på båten eller välj **Ge tecken med lyktan** med E eller L. Roddaren väntar tills du svarar. Den längre prologen finns under **Dagbok → Se prologen**.

Gå med WASD, piltangenterna eller styrspaken. Dra för att vrida kameran och nyp eller rulla för att zooma. E, mellanslag eller Enter pratar och väljer. L lyfter lyktan, R centrerar kameran och J öppnar dagboken. Akt 1 går från vassen till Unamans syn vid sjön. Den innehåller klockspelet med två korta slag och ett långt, sökandet efter Sunamans fyra toner och Gröpes besök på midsommarvakan.

Välj **Kliv i båten** efter samtalet med Gunnar. Under rodden kan du dra i bilden eller använda piltangenterna för att se dig omkring. **Hoppa över**, Escape, Enter och mellanslag avslutar färden eller skymningen efter mötet med Tyke. Om du har valt minskad rörelse i systemet går spelet direkt vidare. Nästa steg sparas när scenen är slut.

Från bryggan kan du klicka på **Kyrkporten** för att följa stigen. Du kan avbryta promenaden genom att styra själv. Vid träkyrkans port kan du lyfta lyktan med **L** eller **E**. Du kan också klicka på porten. Titta på brödernas blickar och lågorna. När du vill prata väljer du **Tala med bröderna**. Ditt svar syns i dagboken efter samtalet. Följ Unaman och Vinaman till klockan.

När Unaman har bestämt sig för att stanna, välj **Vila till gryningen**. Knappen finns också under målet om du sparat efter akt 1. Läs käppen vid kyrkdörren och undersök spår vid kyrkan och båtlänningen. Öppna dagboken, jämför två spår, spara din slutsats och tala med Gunnar. Den spelbara delen slutar vid hornsignalen från Hov. Det går att leta vidare efter fynd.

- `assets/runrad.js` innehåller runorna på kortet för båda kapitlen. `assets/budkavel.js` hanterar närbilden, runläsningen och jämförelser i dagboken.
- `assets/ristning.js` ritar runorna i sten och trä under ett ljus som följer musen, i båda kapitlen.
- `assets/sparvav.js` ritar spårtavlan med teckningar och tråd för *Vem ringde?* och *Vilken Gunnar?*.
- `assets/varend-spel.js` styr klockan och Sunamans psalm, som spelas i 3D-världen.
- `assets/varend-world.js` bygger stranden, träkyrkan, klockstapeln, bryggan och Gunnars båt.
- `assets/vassen.js` styr öppningen i vassen, dimman och roddarens svar på lyktans signal.
- `assets/tva-lyktor.js` styr mötet i porten, brödernas reaktioner och hur de går vidare till klockan och elden.
- `assets/vakan.js` styr midsommarvakan i träkyrkan och Gröpes besök.
- `assets/varend-scenes.js` samordnar kameran, båten och figurerna under färden och skymningen.
- `assets/varend-rig.js` poserar de riggade figurerna och ger dem talrörelser. Gunnar, Unaman, Sunaman, Vinaman, Ylva och Gröpe är egna Meshy-modeller i `models/varend.js`, se [kapitel 2](docs/kapitel-2.md#figurernas-modeller).
- `assets/varend.js` styr berättelsen, dialogerna, inledningsfilmen och ljudet. Den nya delen av akt 2 har textdialog och miljöljud. För inspelningarna i akt 1, se [kapitel 2](docs/kapitel-2.md#inspelat-för-akt-1).

## Fler äventyr

- **Tidsresan** (`tidsresan.html`). Följ lyktan genom tio epoker från 1844 till 2000. Välj ett platsnamn eller tryck direkt i modellen. Dra för att vrida, skift-dra eller dra med två fingrar för att flytta, nyp eller rulla för att zooma. Byt år med tidslinjen eller vänster och höger pil. I spelguiden kan du börja om.
- **Stadens bud** (`wexio-2d.html`). Leverera åtta ärenden i en ritad stad. Gå med piltangenter, WASD eller pekstyrning. M öppnar kartan. Byt mellan de fyra åren med 1–4. Att fråga om vägen kostar halva betalningen. Liggaren visar dina upptäckter och pausar dagen.

3D-spelen kräver WebGL. Stadens bud fungerar även utan WebGL. Tidsresans fynd, uppdragssteg i 1959, upptäckta platser och rekord i Stadens bud sparas i webbläsarens lokala lagring. I Runorna vid koret sparas position och kameravinkel på kyrkbacken. Om du laddar om i sakristian eller på ställningen börjar du utanför. Pågående leveranser och enskilda penseldrag sparas inte. Spela från samma webbadress och webbläsarprofil för att fortsätta. Lagringen för direktöppnade filer kan fungera olika i olika webbläsare.

## Underlag och resurser

Kommunens kartor och fotografier tillhör Växjö kommun (Samhällsbyggnadsförvaltningen). De används som underlag och ingår inte i repot. Avstånd, hus och miljöer är fritt gestaltade. Historien om S:t Sigfrid, Unaman, Sunaman och Vinaman är en legend. Se även `referens.md`.

- `assets/tidsresan.js` innehåller kartdata, gåtor, 3D-modell och styrning. De övriga äventyrens logik finns i respektive HTML-fil. I 1959 beräknar `assets/walk.js` gångvägar. `assets/characters.js` bygger ansiktsdrag, kläddetaljer, gester och gångcykler för huvudpersonerna. `assets/threshold.js` bygger dörren och animerar stegen över tröskeln. `assets/sacristy.js` styr sakristians kameravinklar och navigering. `assets/sacristy-interior.js` bygger möbler och fönsterljus. `assets/mora.js` bygger moraklockan och animerar pendelluckan. `assets/summer.js` innehåller kamerasekvens, styrspak, figurens kläder, miljödetaljer och musik. `assets/vision.js` gestaltar lyktans minne i en separat scen. Träkyrkan och mötet med Tyke är fiktion.
- `assets/ytor1959.js` innehåller fyra AI-genererade WebP-texturer för västtornets tegel, kalkputs, furu och grus. De är inbäddade för att fungera även utan webbserver. `assets/materials.js` följer träets riktning och lägger teglet i samma höjd på alla väggar. Regnet påverkar både fasader och gångar. Om en bild saknas behåller spelet det procedurgenererade materialet.
- `assets/explore.js` hanterar kameran, tryck på marken och sparad position. `assets/press.js` sköter fotograferingen, albumet och tidningens förstasida.
- `assets/promenad.js` bygger barnvagnen och styr dem som promenerar på kyrkbacken. `assets/steg.js` skapar stegljuden i båda kapitlen.
- `assets/ascent.js` hanterar actionbanans inmatning och fysik i steg om 1/120 sekund. `assets/scaffold.js` ritar tornet och figuren utifrån samma plattformskoordinater som används vid landning.
- `assets/inquiry.js` hanterar vittnena, fynden, dagbokens jämförelse av spår och slutscenen vid runstenen. Skolklockan, läraren och hennes klass är påhittade.
- `assets/quests.js` styr uppdragen och vägvisningen. `assets/mystery.js` ritar kartan och hanterar lågorna. `assets/seals.js` innehåller gåtorna och `assets/twilight.js` bygger himlen, skymningsljuset och båten. Sigillen och båten är fritt gestaltade.
- `assets/ui.js` och `assets/ui.css` innehåller gemensamma kontroller, ljudeffekter och grafiska detaljer. Bilderna i `assets/koret.webp` och `assets/vaxjo.webp` är AI-genererade för spelet.
- `vendor/` innehåller three.js r147 och GLTFLoader under MIT-licens. Typsnitten Cinzel, Cormorant Garamond, Manrope och Noto Sans Runic kommer från Fontsource. Licenstexterna ligger intill filerna.

### Miljön vid koret

`assets/choir.js` skapar sockeln, lövskuggorna, växterna och småstenarna vid östväggen. Ljuset följer väder och skymning. Vyn när du undersöker stenen anpassar sig till dialogrutans storlek och respekterar inställningen för minskad rörelse. Sockeln och växtligheten är fria gestaltningar.

### Runstenen Sm 10

[Runestone Sm10.JPG](https://commons.wikimedia.org/wiki/File:Runestone_Sm10.JPG) av Pieter Kuiper (2008), Wikimedia Commons, används under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Fotot och spelets bearbetningar av stenen i `assets/sm10-data.js` och `assets/sm10.js` delas under samma licens. Fotot har förminskats och konverterats till WebP. Konturen och de röda spåren ligger till grund för modellen, den slitna framsidan, avritningen och ytan som går att måla. Sidor och baksida har en AI-genererad textur med fotot som förlaga.

Höjd och bredd följer de publicerade [måtten för Sm 10](https://sv.wikipedia.org/wiki/Sm%C3%A5lands_runinskrifter_10), cirka 1,15 × 0,58 meter. Djup och välvning är uppskattade.

## Modeller från Blender

Landmärken byggs med Python-skript i `blender/` och exporteras till `models/*.glb`. Andra argumentet till byggskripten är en valfri mapp för provbilder. Kör packningen efter modelländringar så att även de inbäddade modellerna uppdateras.

```bash
pip install bpy
python blender/domkyrkan.py models docs/renders
python blender/stationen.py models docs/renders
python blender/packa.py
python blender/packa.py modeller1959.js domkyrkan_spiror.glb stallning.glb putshus2.glb putshus3.glb trahus.glb bibliotek.glb person.glb bil.glb
python blender/packa.py elsa.js elsa.glb
python blender/packa.py murare.js murare.glb
python blender/packa.py kyrkbacken.js arch.glb vakt.glb
python blender/packa.py mamma.js mamma.glb
python blender/packa.py hero.js hero.glb
```

## Tester av kamera och förflyttning

Kör `node tests/camera.js` för att testa styrning och muslås med simulerade tangenttryck och musrörelser.
Kör `node tests/walk.js` för att kontrollera passagerna vid koret, vägen runt kyrkan och kollisioner vid hörn. Uppdatera `churchFootprint()` i `assets/walk.js` när väggarna i Blender flyttas.
Kör `node tests/stride.js` för att kontrollera fotisättning, armrörelser och lyktgrepp under gång och löpning.
Kör `node tests/dialogue.js` för att testa gester, lyssnande och minskad rörelse.

## Webbläsartester

Kör från projektmappen med Python 3, Playwright och Chromium. Testerna startar en tillfällig lokal webbserver.

```bash
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

Testerna täcker de tio gåtorna, sparning, omstart, kartan och årsbyten i Stadens bud samt styrspak, kamera, dagbok och uppdragskedjan fram till lyktans minne i 1959. Mobiltesterna löser även alla tre sigillen, byter spår, kontrollerar att framstegen finns kvar efter omladdning och spelar upp sjöscenen igen. Ett test löser sakristians gåta med svep och tryck, inklusive fel kod och nytt försök. Testerna för 1959 stegar fram tiden och hoppar över den tunga 3D-renderingen. Huvuduppdraget spelas igenom med alla hinder, inklusive ett fall och ett kort tryck mellan två bildrutor. Styrningen testas med samtidiga svep, sparade inställningar, spegelvända knappar, vändning under hopp och en simulerad handkontroll. Mobiltestet för Svalans märke prövar två samtidiga fingrar, paus, skärmrotation, lugn bana och sparad belöning. Fototestet kontrollerar tre motiv, sidouppdragets avslut, nedladdningslänken till tidningen och att bilder och position finns kvar när spelet laddas om. Testet av Vem ringde? följer båda vägarna till sakristian, provar felaktiga kombinationer, läser en äldre sparning och kontrollerar båda varianterna av slutscenen. Testet av kapitel 2 lyfter lyktan vid stenen, öppnar 1008, pratar med Gunnar i båten och kontrollerar att hans replik spelas från inspelningen. Testet `vassen` följer samma sparning från den första rörelsen i vattnet till hornsignalen från Hov. Det flyttar spelaren mellan platserna och använder spelets vanliga interaktioner, dialoger och gåtor. Mobiltestet för akt 2 kontrollerar två äldre sparningar, en halvtydd budkavle, felaktiga kombinationer, båda försvaren och omstart av ett enskilt kapitel.
