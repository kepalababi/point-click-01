# The Lighthouse Keeper's Last Night

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kepalababi/point-click-01/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kepalababi/point-click-01/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure that plays offline in a
desktop browser from its own files. No libraries, no network requests, no
build step — just `game/index.html` and its ES modules.

## The game

A storm night on a cliff. Mara, the lighthouse keeper's apprentice, finds
the lamp dark and the ships blind. Old Bram waits by the cottage, and the
sea chest by the door holds the spare wick — if she can open it.

- **Click to walk.** Mara walks to wherever you click.
- **Three hotspots:** the lighthouse lamp, Old Bram, and the locked sea chest.
  Each one glows, answers the cursor with its name, and does something.
- **A story puzzle, not a combination lock:** talk to Bram to learn what the
  lamp needs, open the chest with the brass key, fit the spare wick, then
  strike the tinderbox. Bram remembers what you have done — his lines change
  as the night goes on.
- **Inventory strip:** Mara starts with a Brass Key and a Tinderbox. Click
  an item, then click a hotspot, to use it.
- **Feel:** a cursor that names what answers back, footsteps and a storm bed
  synthesized live with WebAudio, rain, and a beam that sweeps the sea once
  the lamp is lit.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Keys: `1`/`2`/`3` walk to Bram, the chest, the lamp. `Space`/`Enter`
advances dialogue, `Esc` puts an item away.

## Files

- `game/index.html`, `game/style.css` — the stage and the HUD
- `game/src/config.js` — layout, hotspots, items, dialogue script
- `game/src/world.js` — state and puzzle rules (no DOM; the logic test imports it)
- `game/src/render.js` — the painted scene, all drawn in code
- `game/src/input.js` — mouse and keyboard
- `game/src/dialogue.js` — the typewriter dialogue bar
- `game/src/audio.js` — synthesized sound (WebAudio, no files)
- `game/src/shots.js` — scripted `?shot=1..4` states for screenshots
- `game/src/main.js` — boot and game loop
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library

## Tests

```sh
node --test test/logic.test.mjs
```
