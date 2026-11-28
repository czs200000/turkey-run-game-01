# Turkey Run — Escape from Thanksgiving

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/czs200000/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/czs200000/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escape game for [make.fun's "Make the best turkey escape game" bounty](https://make.fun/bounty/turkey-run-game-01) ($250 in USDC).

You are the turkey. Thanksgiving is coming, the farmer is right behind you
with his carving fork, and the only way out is a 1000 m run through the
farmyard, the old barn, the kitchen — past the oven — and into the forest.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. No network, no build step.

- **SPACE / ↑ / click** — jump (press again mid-air for a double jump)
- **↓** — duck under the swinging carving knives
- **P** — pause, **R** — restart after you are caught or escape

Jump the fences and hay bales, duck the knives, clear the oven, grab corn
for points — golden corn is worth triple — and feathers patch you up by one
life. Every stumble pulls the farmer closer; if he catches you, dinner is
served. Reach 1000 m and you are free.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into the output directory and writes `dossier.json` with the
kit's vendored `buildDossier` library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=mn0d9xfv&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
