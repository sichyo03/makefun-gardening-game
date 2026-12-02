# Sunpetal Garden — 6 Crops, 4 Seasons, 24 Beds

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sichyo03/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sichyo03/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

<sub>Entered on [make.fun](https://make.fun/?ref=p3gwn12d&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>

A complete, original 2D gardening game that plays offline in a desktop browser
from its own files — no libraries, no network requests, plain canvas and ES
modules.

## The game

You are the gardener of Sunpetal Garden: **24 soil beds**, **6 crops** and
**4 seasons** of 14 days each. Till a bed, plant a seed, keep it watered, and
watch it climb five visible growth stages — seed, sprout, young, mature, ripe.

| Crop | Grows in | Seed | Sells for | Loves |
| --- | --- | --- | --- | --- |
| Radish | 2 days | 4c | 9c | Spring |
| Lettuce | 3 days | 5c | 12c | Spring |
| Carrot | 4 days | 6c | 16c | Summer |
| Tomato | 6 days, regrows | 10c | 22c | Summer |
| Pumpkin | 8 days | 14c | 38c | Autumn |
| Moonberry | 10 days, regrows | 18c | 52c | Winter |

- **Water and soil carry between days** — moisture is per-bed, weather (sun,
  cloud, rain, drought) changes how fast it dries, and rain waters everything.
- **The season is a real choice** — a crop in its loved season grows a day
  faster and sells for +50%; unripe crops can wither when winter turns.
- **Aphids** move in overnight and eat a crop's growth until you spray them.
- **Fertilizer** (4 coins a bed) buys one extra growth step tonight — spend
  coins to race a crop into its loved season, or save them for seeds.
- **Energy and the can** — 12 actions a day, 6 waterings per can, refill at
  the well. Sleep to end the day cleanly and watch everything grow.
- **The season festival** pays 15 coins for every distinct crop you harvested
  that season, so variety beats a monoculture.

## Controls

- Mouse: click a tool, then click a bed. Click the well to refill the can.
- Keys `1`–`6`: hoe, seeds, watering can, harvest hand, pest spray, fertilizer.
- `B`: buy a seed of the picked crop. `S`: sell the whole basket.
- `N` or Space: sleep (end the day). Arrow keys walk the gardener.

## Run it

```sh
node serve.ts        # then open http://localhost:8080/game/
```

Hand-in (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot scenes are deterministic: `game/?shot=garden`, `?shot=day1`,
`?shot=harvest`, `?shot=autumn` stage the garden across days so growth shows
between shots.

## Layout

- `game/` — the playable game (`index.html` + `src/` modules, one job each:
  `config`, `crops`, `state`, `garden`, `calendar`, `weather`, `economy`,
  `render`, `input`, `shots`, `main`)
- `main.ts` — copies `game/` + `screenshots/` to the output and builds the dossier
- `vendor/makefun-game.ts` — the make.fun hand-in library, copied unchanged
- `screenshots/` — 4 real renders of the game's own code

Built with Muse (Venka) for make.fun — referral code `p3gwn12d`.
