# Solitaire

Klondike, Spider, FreeCell and Pyramid for my phone: tap or drag cards, hints that explain the move, tutorials, sound, styles and results tracking. Works offline.

Play: https://mtyoung99.github.io/solitaire/

## Style
The palette button (on the game list and in every game) opens Style: twelve tables including
five moving liquid ones (bold Flow, and calmer Lagoon, Deep sea, Dusk and Smoke); day or night; large-print or classic card faces; white,
cream or night cards; Modern, Book or Bold card fonts; two- or four-color suits; six card-back
colors in four patterns; switches for time and moves, hint explanations, card motion and
Flow's movement; and sound.

## Coach
Pick Coach "Guided game" when you deal (Klondike, Spider, FreeCell or Pyramid) and the coach walks
you through a whole winnable deal, one move at a time. It lights up the next move, says what it is
and why, and adds a short strategy lesson the first time each idea comes up (aces go straight up,
turning over hidden cards, free cells are short-term parking, and so on). Tap the lit-up cards or
press "Do it for me". Play a different move and it works out a new winning line from there, or says
it can't find one and offers Undo. "Stop coaching" turns the game into an ordinary one. Coached games
show as "coached" in your results. Ordinary games get no coaching: Hint is there for those.
The steps follow the solver's winning line, the same one Hint follows in winnable deals.
Code: `shared/coach.js`.

## Editing
The game's code lives in `android/app/src/main/assets/www` (see `android/README.md`).
After changing it, run `python3 tools/build-web.py` to rebuild this folder's `index.html`
(the web version) from the same files, and bump `CACHE` in `sw.js`.
