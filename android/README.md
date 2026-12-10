# Solitaire for Android

The Solitaire games as a real Android app. They run fully offline, and progress, settings and results stay on the phone.

## Install or update
GitHub builds the app every time something in this folder changes.

1. On your phone, open **https://github.com/mtyoung99/solitaire/releases/latest**.
2. Tap **Solitaire.apk** to download it, then open it.
3. The first time, Android asks you to allow installs from your browser. Allow it, then tap **Install**.

Later builds install over the old one and keep your progress.

## How it's organised
```
app/src/main/
  java/.../MainActivity.kt      Android side: shows the games, back button, game shortcuts
  res/                          icon, game shortcut icons, app name
  assets/www/
    index.html                  page and styles
    shared/engine.js            card engine: piles, legal moves, drawing, hints
    shared/app.js               screens: home, setup, table, undo, hints, rewind, results
    shared/settings.js          saved style and sound settings (the Style screen itself is in app.js)
    shared/sound.js             sound effects and music (generated, no audio files)
    games/klondike/             one folder per game:
    games/spider/                 rules.js   the deal and any special rules
    games/freecell/               screen.js  options, rules text, tutorial, table layout
    games/pyramid/                solver.js  finds winning lines (winnable deals, Hint, Rewind)
                                  deals.js   verified winnable deals and their difficulty
    fonts/                      Outfit font (SIL Open Font License)
```

The web version (`index.html` at the repo root) is built from these same files with `python3 tools/build-web.py`.

Long-press the app icon to jump straight into Klondike, Spider, FreeCell or Pyramid.

The signing key (`app/solitaire.keystore`) is kept in the repo so that every build can update the installed app. That's fine for a personal app. It would need to move to a private GitHub secret before publishing on the Play Store.
