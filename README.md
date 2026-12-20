# Emmadoku Games

Calm little browser puzzles with a fresh game every visit. Plain HTML, CSS and JavaScript, with no build step, published with GitHub Pages.

## What's here

```
index.html            Home page: every game, the player's day streak and stats
stats/index.html      Stats page: records for every game, recent games, backup and restore
shared/games.js       The games list, each game's stats and the game switcher (edit this to add a game)
shared/save.js        The shared save system: saved games, history, day streak, backups
shared/games.css      Shared styles for the switcher, the home cards and page fades
assets/               Site icons
emmadoku/index.html   Emmadoku: number logic on a 9×9 grid
wordma/index.html     Wordma: find the hidden word in six guesses
```

## Adding a game

1. Make a folder for it, for example `mygame/`, with the game in `mygame/index.html`.
2. In that page, add `data-game="mygame"` to the `<html>` tag, load `../shared/games.css` and `../shared/save.js` in the `<head>`, and add `<script src="../shared/games.js"></script>` before `</body>`. Copy these from `wordma/index.html`.
3. Add one line to the `GAMES` list at the top of `shared/games.js`:

   ```js
   {id:'mygame', name:'My Game', about:'One short line', letter:'M', tint:'#cfeee3', path:'mygame/'},
   ```

   Leave `path:''` to show it as "Coming soon".
4. Optional: describe the game's stats in the `STATS` section of `shared/games.js` so they appear on the home card and the stats page.

The home page, the stats page, every game's Games menu and the "More games" row update on their own.

## Publishing

The site is served by GitHub Pages from the `main` branch (repository Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`). A change pushed to `main` goes live within a minute or two.

## Saved data

Everything is kept in the player's browser (`localStorage`), so it stays on that device and browser and is lost if the browser's site data is cleared. Players can back up and restore their progress on the stats page, with a code they can paste or a file.

Keys are named `<game id>.<thing>`, for example `wordma.stats`, plus `site.days` and `site.finished` for the site-wide day streak. Backups include every key that starts with a game's id or `site.`.

In a game's own code:

```js
const save = Saves.store('mygame');
save.get('stats', {});              // read, with a fallback
save.set('current', state);         // a game in progress, so it can be continued later
save.remove('current');             // when that game ends
Saves.finish('mygame', {won: true}); // adds it to the history and the day streak
```

Emmadoku and Wordma both save a game in progress after every move, show it as "Continue" on their home screens, and record each finished game.
