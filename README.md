# Sigfrids lykta – Växjö genom tiden

Öppna `index.html` i en modern webbläsare. Hela spelet, inklusive typsnitt, modeller och 3D-motor, kan köras offline. Behåll mappstrukturen när du packar upp det. Det går också att starta en lokal webbserver med `python -m http.server 3000` i projektmappen och öppna [spelet på port 3000](http://localhost:3000/).

## Huvudäventyret

Startknappen öppnar **Runorna vid koret**. Kameran rör sig från Växjösjön till en lykta i ställningen sommaren 1959. Tryck på bilden för att hoppa över inledningen. Den hoppas över automatiskt om du har valt minskad rörelse eller redan har fått ditt första uppdrag eller löst det första sigillet.

- På mobil går du med styrspaken och springer i ytterläget. Svep över bilden för att se dig omkring och nyp för att zooma. Under klättringen visas separata knappar.
- I sakristian kan du svepa åt sidan eller växla mellan föremålen med pilarna. *Alla föremål* visar alla åtta vyerna och vilka fynd du har tagit. Tryck på *Undersök* eller direkt på föremålet. *Gå ut* finns uppe till vänster.
- På dator går du med WASD eller piltangenterna. Håll ned Skift för att springa. Dra för att vrida kameran, använd E för att prata och mellanslag för att hoppa på ställningen.
- Tryck på en plats eller välj *Gå till målet* för att gå automatiskt. Öppna *Dagbok* för att se ledtrådar, föremål, väder och lugn klättring. När du har hittat lyktan kan du lyfta den igen i dagboken.
- Musik och steg börjar efter första inmatningen i spelet. Högtalaren styr ljudet. Väderljud kan också väljas i dagboken.

### De tre lågorna

Följ det blå ljuset på grusgången för att utforska ett frivilligt mysterium kring Sigfrids tre systersöner. Välj *Karta* eller tryck M. Den blå punkten visar var du står. Välj *Lågorna* och *Följ lågan* för att byta mål. Du kan gå själv eller välja *Gå till målet*. Byt tillbaka med *Huvudäventyret* och *Följ huvudspåret*.

Rista med fingret eller tryck punkt för punkt, vrid delarna på nästa sigill och svara på melodin från sjön. Det går att följa tonerna med blicken om ljudet är avstängt. Efter första sigillet kan du växla mellan dagsljus och skymning på kartan. Lösta sigill, ljus och valt spår sparas med kapitlet. Om du börjar om kapitlet nollställs även mysteriet.

## Fler äventyr

- **Tidsresan** (`tidsresan.html`). Följ lyktan genom tio epoker från 1844 till 2000. Välj ett platsnamn eller tryck direkt i modellen. Dra för att vrida, skift-dra eller dra med två fingrar för att flytta, nyp eller rulla för att zooma. Byt år med tidslinjen eller vänster och höger pil. I spelguiden kan du börja om.
- **Stadens bud** (`wexio-2d.html`). Leverera åtta ärenden i en ritad stad. Gå med piltangenter, WASD eller pekstyrning. M öppnar kartan. Byt mellan de fyra åren med 1–4. Att fråga om vägen kostar halva betalningen. Liggaren visar dina upptäckter och pausar dagen.

3D-spelen kräver WebGL. Stadens bud fungerar även utan WebGL. Tidsresans fynd, uppdragssteg i 1959, upptäckta platser och rekord i Stadens bud sparas i webbläsarens lokala lagring. Pågående leveranser, figurens position och enskilda penseldrag sparas inte vid omladdning. Spela från samma webbadress och webbläsarprofil för att fortsätta. Lagringen för direktöppnade filer kan fungera olika i olika webbläsare.

## Underlag och resurser

Kartor och fotografier tillhör Växjö kommun (Samhällsbyggnadsförvaltningen). De används som underlag och ingår inte i repot. Avstånd, hus och miljöer är fritt gestaltade. Historien om S:t Sigfrid, Unaman, Sunaman och Vinaman är en legend. Se även `referens.md`.

- `assets/tidsresan.js` innehåller kartdata, gåtor, 3D-modell och styrning. De övriga äventyrens logik finns i respektive HTML-fil. I 1959 beräknar `assets/walk.js` gångvägar. `assets/characters.js` bygger ansiktsdrag, kläddetaljer, gester och gångcykler för huvudpersonerna. `assets/sacristy.js` styr sakristians kameravinklar och navigering. `assets/summer.js` innehåller kamerasekvens, styrspak, figurens kläder, miljödetaljer och musik. `assets/vision.js` gestaltar lyktans minne i en separat scen. Träkyrkan och mötet med Tyke är fiktion.
- `assets/mystery.js` styr kartan, vägvisningen och lågorna. `assets/seals.js` innehåller gåtorna och `assets/twilight.js` bygger himlen, skymningsljuset och båten. Sigillen och båten är fritt gestaltade.
- `assets/ui.js` och `assets/ui.css` innehåller gemensamma kontroller, ljudeffekter och grafiska detaljer. Bilderna i `assets/koret.webp` och `assets/vaxjo.webp` är AI-genererade för spelet.
- `vendor/` innehåller three.js r147 och GLTFLoader under MIT-licens. Typsnitten Cinzel, Cormorant Garamond, Manrope och Noto Sans Runic kommer från Fontsource. Licenstexterna ligger intill filerna.

## Modeller från Blender

Landmärken byggs med Python-skript i `blender/` och exporteras till `models/*.glb`. Andra argumentet till byggskripten är en valfri mapp för provbilder. Kör packningen efter modelländringar så att även de inbäddade modellerna uppdateras.

```bash
pip install bpy
python blender/domkyrkan.py models docs/renders
python blender/stationen.py models docs/renders
python blender/packa.py
python blender/packa.py modeller1959.js domkyrkan_spiror.glb stallning.glb putshus2.glb putshus3.glb trahus.glb bibliotek.glb person.glb bil.glb
```

## Webbläsartester

Kör från projektmappen med Python 3, Playwright och Chromium. Testerna startar en tillfällig lokal webbserver.

```bash
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

Testerna täcker de tio gåtorna, sparning, omstart, kartan och årsbyten i Stadens bud samt styrspak, kamera, dagbok och uppdragskedjan fram till lyktans minne i 1959. Mobiltesterna löser även alla tre sigillen, byter spår, kontrollerar att framstegen finns kvar efter omladdning och spelar upp sjöscenen igen. Ett test löser sakristians gåta med svep och tryck, inklusive fel kod och nytt försök. För att testa 1959 från start till mål stegar testet fram tiden, stänger av bildritningen och väljer lugn klättring.
