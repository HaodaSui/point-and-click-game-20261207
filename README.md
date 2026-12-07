# The Last Light of Marrow Bay

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/HaodaSui/point-and-click-game-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/HaodaSui/point-and-click-game-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A point and click story, built for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000) **“Make the best point and click game”**.

## The story

Storm’s coming in off the bay, and the *Meridian Star* is out there. Mara, the
lighthouse keeper of Marrow Bay, has one night to light the lamp before the
rocks find her ship.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No network, no build step.

- **Click the glowing things.** Mara talks back — her hints are the walkthrough.
- **Collect** the oil can from the shelf and the flint striker from the desk drawer.
- **Fill the brass lantern** with oil, then **strike a spark** to light it.
- **Click the storm window** with the lantern lit to carry the light up to the
  lamp room and light the lighthouse beam.
- The cat, the sea chart and the fireplace all answer back too.

Keyboard works as well: `Tab` cycles the hotspots, `Enter` clicks.

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only): copies
  `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `game/index.html` + `game/style.css` — the page.
- `game/src/config.js` — canvas, palette, hotspots, Mara’s lines.
- `game/src/art.js` — every picture, painted on canvas (no image files).
- `game/src/world.js` — state and the puzzle: oil → lantern → flint → beam.
- `game/src/audio.js` — tiny WebAudio sound effects, no audio files.
- `game/src/main.js` — render loop, mouse and keyboard input, screenshot states.
- `screenshots/` — four real renders of the game (`?shot=start|play|puzzle|end`).
- `vendor/makefun-game.ts` — the kit’s dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE). Original story, art, sounds and names.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
