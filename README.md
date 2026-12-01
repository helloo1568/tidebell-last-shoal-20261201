# Tidebell: The Last Shoal

[![make.fun: Make the best survival game](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200) [![Rank](https://make.fun/badge/best-survival-game-20261130-2200/helloo1568/tidebell-last-shoal-20261201/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard) [![Reward](https://make.fun/badge/best-survival-game-20261130-2200/helloo1568/tidebell-last-shoal-20261201/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

An offline survival game for desktop browsers. You are the last watchkeeper of a drowned tide station. Scavenge the shoals at low tide, craft a refuge, then protect your signal bell through the night surge.

[![Tidebell during the storm surge](screenshots/01-storm-surge.jpg)](screenshots/01-storm-surge.jpg)

## Play

Download or clone this repository, extract it, and open **`game/index.html`** in desktop Chrome. The game runs directly from the local file. No installation, account, internet, server, or browser extension is needed. Click **Enter the Shoal**. Sound is optional and off by default.

| Input | Action |
| --- | --- |
| WASD / arrows | Move |
| Shift | Sprint (extra hunger drain) |
| E | Gather the nearest resource or feed a Wickfire with one reed |
| F | Eat a saltplum to restore hunger and health |
| Left click / Space | Swing toward the pointer / swing in your facing direction |
| 1 / 2 / 3 or side panel | Select a recipe, then left click clear ground close by |
| Right click / Escape | Cancel placement |
| P or Escape outside placement | Pause or resume |

**Wickfire** (2 reed + 1 flint) keeps ordinary skitters at bay. **Reed screen** (2 reed) absorbs attacks. **Tidebell** (2 reed + 2 flint + 2 stormglass) unlocks rescue. Find glass on the three bridged islets; any two will do. Stay within 140 world pixels of the bell for 30 seconds during the surge. Reef brutes will go through the light, so keep food and a swing ready. If the bell breaks, recover its glass and rebuild. The run ends in rescue or defeat, with an immediate restart.

## Art and implementation

All map paths, sprites, lighting, and shoreline details are drawn with local Canvas 2D code. All cues are synthesized with local Web Audio oscillators. There are no external assets, runtime packages, web fonts, analytics or network connections. The same coordinates that draw the island and bridges define collision and resource placement. The game updates in the browser; the submission entrypoint only packages the finished static files and builds the kit's dossier.

| Real playtest frames | |
| --- | --- |
| [Building at low tide](screenshots/02-low-tide.jpg) | [Harvesting stormglass](screenshots/03-glass-bank.jpg) |
| [The night surge](screenshots/01-storm-surge.jpg) | [Receiving rescue](screenshots/04-rescue.jpg) |

## Reproduce the checks

The official game kit entrypoint runs on Node.js 22.18 or later without package installation:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

For optional browser QA, install Playwright somewhere outside the submission tree and its Chromium build. Run `node qa/playtest.cjs` with `PLAYWRIGHT_MODULE` pointing to that package if it is not installed locally. Set `CHROME_PATH` to verify a particular Chrome executable, or `CAPTURE=1` to record the four JPEGs from gameplay. This test drives real key and mouse input, advances the browser clock to exercise the tide cycle without a real-time wait, and rejects non-local page requests. It does not seed inventory, position, structures, or progress.

Main repository license: MIT, © 2026 helloo1568. `vendor/makefun-game.ts` is copied byte-for-byte from the official bounty kit.
