[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/androbuddiesgit/turkey-run-game-20261128/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/androbuddiesgit/turkey-run-game-20261128/reward.svg)](https://make.fun/c/turkey-run-game-01)

# Turkey Run — Thanksgiving Escape

A turkey escapes the farmer across a sunset farm in this side-scrolling runner,
built for the [make.fun turkey escape game bounty](https://make.fun/c/turkey-run-game-01)
($250, entries close 29 Nov 2026 09:00 WIB).

## What it is

The farmer is coming for Thanksgiving dinner. Run for the forest: jump fences,
hay bales, bear traps and falling carving knives, slide under low branches, and
grab corn (+10), pumpkins (+25) and golden feathers (+50) on the way. Every hit
lets the farmer close the gap behind you — when the gap closes, you are caught.
The further you run, the faster it gets, with a new level every 150 m.

- **Controls:** Space / ↑ / W / click / tap — jump. ↓ / S — slide. ← / → — slow
  down / speed up. P / Esc — pause.
- **Screens:** title, play, paused, and caught (game over) with score, distance
  and best score (kept in the browser between visits).
- **Look:** a sunset farm in parallax layers — glowing sun, barn and windmill
  silhouettes, autumn trees, fences, drifting leaves, dust puffs and feather
  bursts, with the farmer running behind you, pitchfork raised.

## How it is built

- `game/` — plain static files, no build step, no network requests: `index.html`
  plus ES modules under `game/src/` (world simulation, canvas renderer, input,
  deterministic RNG, screenshot autopilot). Open `game/index.html` from any
  static server; `node serve.ts` serves it on http://localhost:8080.
- `main.ts` — the entrypoint (Node 22, standard library only). It copies `game/`
  and `screenshots/` to `/output` and writes `/output/dossier.json` with the
  vendored make.fun library. Run it locally with
  `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
- `shots.json` — the four screenshot scenes (`?shot=start|play|chase|end`), each
  staged by the autopilot from a fixed seed so the frame is a real render of a
  short game, never a mock-up.
- `screenshots/` — the four frames, taken from the game itself in headless Chrome.

## Play it

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```
