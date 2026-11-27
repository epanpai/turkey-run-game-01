# Turkey Run — The Great Thanksgiving Escape

[![make.fun](https://make.fun/badge.svg)](https://make.fun/c/turkey-run-game-01)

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
