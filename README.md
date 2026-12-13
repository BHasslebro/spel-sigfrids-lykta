# Sigfrids lykta – Växjö genom tiden

Öppna `index.html` i en modern webbläsare. Hela spelet, inklusive typsnitt, modeller och 3D-motor, kan köras offline. Behåll mappstrukturen när du packar upp det. Det går också att starta en lokal webbserver med `python -m http.server 3000` i projektmappen och öppna [spelet på port 3000](http://localhost:3000/).

## Tre sätt att spela

- **Tidsresan** (`tidsresan.html`). Följ lyktan genom tio epoker från 1844 till 2000. Välj ett platsnamn eller tryck direkt i modellen. Dra för att vrida, skift-dra eller dra med två fingrar för att flytta, nyp eller rulla för att zooma. Byt år med tidslinjen eller vänster och höger pil. I spelguiden kan du börja om.
- **Runorna vid koret** (`1959.html`). Hjälp arkitekten vid Växjö domkyrka, utforska sakristian, tyd runorna på Sm 10 och klättra efter lyktan. Gå med WASD eller piltangenter, prata med E och hoppa med mellanslag. Du kan också peka på en plats eller välja *Gå till målet*. Öppna *Fickan* för att läsa uppdraget, se föremål, ändra väder eller välja lugn klättring.
- **Stadens bud** (`wexio-2d.html`). Leverera åtta ärenden i en ritad stad. Gå med piltangenter, WASD eller pekstyrning. M öppnar kartan. Byt mellan de fyra åren med 1–4. Att fråga om vägen kostar halva betalningen. Liggaren visar dina upptäckter och pausar dagen.

3D-spelen kräver WebGL. Stadens bud fungerar även utan WebGL. Tidsresans fynd, uppdragssteg i 1959, upptäckta platser och rekord i Stadens bud sparas i webbläsarens lokala lagring. Pågående leveranser, figurens position och enskilda penseldrag sparas inte vid omladdning. Spela från samma webbadress och webbläsarprofil för att fortsätta. Lagringen för direktöppnade filer kan fungera olika i olika webbläsare.

## Underlag och resurser

Kartor och fotografier tillhör Växjö kommun (Samhällsbyggnadsförvaltningen). De används som underlag och ingår inte i repot. Avstånd, hus och miljöer är fritt gestaltade. Historien om S:t Sigfrid, Unaman, Sunaman och Vinaman är en legend. Se även `referens.md`.

- `assets/tidsresan.js` innehåller kartdata, gåtor, 3D-modell och styrning. De övriga äventyrens logik finns i respektive HTML-fil. `assets/walk.js` beräknar gångvägar i 1959.
- `assets/ui.js` och `assets/ui.css` innehåller gemensamma kontroller, ljudeffekter och grafiska detaljer. Menyillustrationen i `assets/vaxjo.webp` är AI-genererad för spelet.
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

Testerna täcker de tio gåtorna, sparning, omstart, kartan och årsbyten i Stadens bud samt uppdragskedjan i 1959. För att testa 1959 från start till mål stegar testet fram tiden, stänger av bildritningen och väljer lugn klättring.
