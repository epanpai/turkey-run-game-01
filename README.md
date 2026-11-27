# Turkey Run — The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/epanpai/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/epanpai/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Tom the turkey is on the menu tonight — run for the forest! An original
2D canvas runner for make.fun's **turkey-run-game-01** bounty: jump the
ovens, dodge the falling carving knives, hide in the hay when the farmer
gets close, and reach the forest gate at 1500 m to escape.

## How to play

- **SPACE / ↑ / click** — jump
- **↓** — duck & hide behind a hay bale (the farmer loses your trail)
- **P** — pause · **M** — mute · **R** — restart

Three stages grow harder: Farmyard → Barn → Kitchen. The farmer chases
from behind — every stumble lets him close in; hiding wins the gap back.
Corn is 10 points, golden corn 50, pumpkin pie 25. Three hearts; lose
them all (or let the farmer catch you) and dinner is served.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network requests, no libraries — plain static files
under `game/`, all art drawn on canvas and all sound synthesised with
WebAudio.

---

<sub>Entered on [make.fun](https://make.fun/?ref=xweavw8m&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
