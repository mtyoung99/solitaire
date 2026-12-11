# Solitaire

Klondike, Spider, FreeCell and Pyramid for my phone: tap or drag cards, hints that explain the move, tutorials, sound, styles and results tracking. Works offline.

Play: https://mtyoung99.github.io/solitaire/

## Style
The palette button (on the game list and in every game) opens Style: twelve tables including
five moving liquid ones (bold Flow, and calmer Lagoon, Deep sea, Dusk and Smoke); day or night; large-print or classic card faces; white,
cream or night cards; Modern, Book or Bold card fonts; two- or four-color suits; six card-back
colors in four patterns; switches for time and moves, hint explanations, card motion and
Flow's movement; and sound.

## Editing
The game's code lives in `android/app/src/main/assets/www` (see `android/README.md`).
After changing it, run `python3 tools/build-web.py` to rebuild this folder's `index.html`
(the web version) from the same files, and bump `CACHE` in `sw.js`.
