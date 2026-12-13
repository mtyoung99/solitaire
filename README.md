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
An optional coach (Off/On when you deal, or the switch in Style; off by default) watches as you play:
- After a move, it points out a clearly better move you just passed up (one that went to a
  foundation, turned over a face-down card, freed a card or emptied a column), or a move that
  hurts (splitting a same-suit run in Spider, using up a free cell or empty column in FreeCell).
  "Undo, show me" takes the move back and lights up the better one.
- In Klondike, FreeCell and Pyramid it checks with the solver, a moment after each move, whether
  the deal can still be won, and warns you if that move lost it ("Undo" then shows a move that
  keeps it winnable). Spider's solver is too slow to run after every move, so Spider gets tips only.
- If you sit still for 40 seconds it nudges you towards where to look, with "Show me" for the full hint.
The coach never contradicts Hint: its "better move" is always the move Hint would show. In winnable
deals (and, with the coach on, in any Klondike/FreeCell/Pyramid deal the solver knows can still be
won) Hint follows the solver's winning line and the coach only warns about losing moves.
Code: `shared/coach.js`.

## Editing
The game's code lives in `android/app/src/main/assets/www` (see `android/README.md`).
After changing it, run `python3 tools/build-web.py` to rebuild this folder's `index.html`
(the web version) from the same files, and bump `CACHE` in `sw.js`.
