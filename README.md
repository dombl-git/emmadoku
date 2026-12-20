# Emmadoku Games

Calm little browser puzzles with a fresh game every visit. Plain HTML, CSS and JavaScript, with no build step, published with GitHub Pages.

## What's here

```
index.html            Home page: every game, with the player's stats
shared/games.js       The games list and the game switcher (edit this to add a game)
shared/games.css      Shared styles for the switcher, the home cards and page fades
assets/               Site icons
emmadoku/index.html   Emmadoku: number logic on a 9×9 grid
wordma/index.html     Wordma: find the hidden word in six guesses
```

## Adding a game

1. Make a folder for it, for example `mygame/`, with the game in `mygame/index.html`.
2. In that page, add `data-game="mygame"` to the `<html>` tag, load `../shared/games.css` in the `<head>`, and add `<script src="../shared/games.js"></script>` before `</body>`. Copy these from `wordma/index.html`.
3. Add one line to the `GAMES` list at the top of `shared/games.js`:

   ```js
   {id:'mygame', name:'My Game', about:'One short line', letter:'M', tint:'#cfeee3', path:'mygame/'},
   ```

   Leave `path:''` to show it as "Coming soon".

The home page, every game's Games menu and the "More games" row update on their own.

## Publishing

The site is served by GitHub Pages from the `main` branch (repository Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`). A change pushed to `main` goes live within a minute or two.

## Saved data

Stats, best times and settings are kept in the player's browser (`localStorage`). They stay on that device and browser, and are lost if the browser's site data is cleared. All games share one site address, so the home page can read every game's stats.
