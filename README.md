# Sigfrids lykta – Växjö genom tiden

Ett pusselspel i 3D (three.js) där Växjö byggs upp i tio epoker, 1844–2000, efter kartor från Växjö kommun. En lykta leder spelaren genom gåtor kopplade till legenden om S:t Sigfrid och hans systersöner Unaman, Sunaman och Vinaman.

- `index.html` – spelet, en fristående sida. Öppna den i en webbläsare. three.js laddas från jsDelivr.
- `referens.md` – anteckningar från historiska fotografier, och ändringar som återstår.

Kartor och fotografier tillhör Växjö kommun (Samhällsbyggnadsförvaltningen). De används bara som underlag och ingår inte i repot. Modellen är fritt omritad.

## Modeller från Blender

Landmärkena byggs med Python-skript i `blender/` och exporteras som glTF (`models/*.glb`), som spelet laddar med three.js GLTFLoader. Vanliga hus skapas fortfarande med kod i `index.html`.

```bash
pip install bpy            # Blender som Python-modul (5.x)
python blender/domkyrkan.py models docs/renders
python blender/stationen.py models docs/renders
```

Andra argumentet är valfritt. Med det renderas provbilder.

- `domkyrkan_torn.glb`: ett västtorn med urtavla, som på fotona från 1900 och 1905.
- `domkyrkan_spiror.glb`: två spiror. Årtalet då spelet byter version (`DOM_SPIROR` i `index.html`) är inte bekräftat.
- `stationen.glb`: stationshuset efter fotot från 1905.

## Kapitel 1 – 1959 (prototyp)

`1959.html` är en spelbar prototyp av äventyrsversionen: domkyrkan i byggnadsställning sommaren 1959,
en figur man styr, tre personer att prata med och ett runpussel kring runstenen Sm 10 (Tyke Vikings sten).
Modellerna läses från `models/modeller1959.js` (`python blender/packa.py modeller1959.js domkyrkan_spiror.glb stallning.glb`).
