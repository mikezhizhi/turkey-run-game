# gobble-dash

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/mikezhizhi/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/mikezhizhi/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original Thanksgiving escape runner that plays offline in a desktop browser from static files. A turkey flees the farm before dinner: outrun the farmer, dodge the oven and the falling carving knives, grab the corn, and reach the Wild Forest 1,200 metres away.

## The game

- **A real chase**: the farmer runs right behind you with his pitchfork, closing in every time you stumble. Three hits and he catches you — the oven is already hot.
- **Dodge or slide**: jump hay bales, fences, pumpkins and the oven; double-jump for the high corn arcs; slide under the scarecrow's arms; watch for carving knives dropping out of the sunset sky.
- **Collect to survive**: corn cobs (+10), pumpkin pie (+25) and the golden feather (+50 and a life back) — the feather is the only way to win a heart back.
- **A run that heats up**: speed, spawn rate and new dangers (oven, knives) grow with distance across 9 levels, with a HUD of score, distance to the forest, corn, lives and a farmer-proximity meter.
- **Two endings**: reach the Wild Forest and you escape; get caught and it is Thanksgiving dinner. Both end screens show your stats and restart instantly.
- **Sound**: all effects are synthesised with WebAudio — gobbles, jump boings, corn dings, the farmer's shout, a win fanfare and a looping banjo-ish hoe-down. M mutes.
- **Keyboard, mouse and touch**: Space / ↑ / click / tap jumps (twice in the air) · ↓ / S or the lower screen slides · P pauses · R restarts · Enter starts.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static server and open `game/index.html`. The game loads nothing over the network: every script and style is a file under `game/`, and all art is drawn on the canvas.

`main.ts` (Node 22, standard library only) hands the entry in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
