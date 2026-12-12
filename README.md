# 🗺️ Ember Atlas

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/jinan86/roguelike-deckbuilder/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/jinan86/roguelike-deckbuilder/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

Entry for the make.fun bounty **[Make the best roguelike deckbuilder game](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)**.

The atlas is burning, page by page. You are the cartographer climbing its ash
islands: pick a path up a branching 10-floor map, fight turn-based card battles
against ash imps, kiln golems and scorpion scribes, draft new cards, buy relics,
rest at campfires — and face **The Ash Cartographer** at the top.

## How to play

- 🗺️ **Map**: click a glowing node — ⚔️ battle, 💀 elite (drops a relic),
  🔥 campfire (heal or upgrade a card), 🛒 shop, ❓ mystery event, 👑 boss.
- 🂠 **Combat**: 3 Energy per turn, draw 5 cards. Click a card, then click its
  target (single-enemy fights auto-target). **End Turn** button or Space/Enter.
- ⚔️ **Intents** above enemies show exactly what's coming: `⚔ Attack 9`,
  `🛡 Defend`, `☠ Venom 3`, `🌀 Hex` — block before the big hits land.
- ☠ **Statuses**: Venom ticks through Block, Exposed takes +50% damage,
  Frail deals −25%, Might adds permanent damage for the fight.
- 🏆 **Deckbuilding**: 24 cards with draw / energy / venom / block-scaling /
  exhaust / multi-hit synergies, 7 passive relics, card removal and upgrades.
  Win a fight → draft 1 of 3 cards (or skip) and take the gold.
- ⌨️ Keys: **1–9** play a card, **Space/Enter** end turn, **D** deck viewer,
  **M** mute, **Esc** cancel. Procedural WebAudio sound, no audio files.

## Run it

Static files, no build step, no network requests — fully offline:

```sh
python3 -m http.server -d game 8000
# open http://localhost:8000
```

Add `?seed=123` for a reproducible run, or `?scene=combat|map|reward|boss`
for the rich mid-run demo poses used in the screenshots.

The make.fun entrypoint is `main.ts` (Node 22): it copies `game/` and
`screenshots/` to `MAKEFUN_OUTPUT_DIR` (default `/output`) and writes
`dossier.json` via `vendor/makefun-game.ts`.

## Layout

- `game/src/cards.js` — 24 card definitions + reward drafting
- `game/src/enemies.js` — 10 enemy types + boss, intent patterns
- `game/src/map.js` — branching run-map generation
- `game/src/combat.js` — damage math, status ticks, intent execution
- `game/src/deck.js` — draw / discard / exhaust piles
- `game/src/rewards.js` — relics, shop stock, mystery events
- `game/src/render*.js` — HUD, combat, map and panel rendering
- `game/src/audio.js` — procedural WebAudio effects
- `game/src/main.js` — game state, screen flow, input, demo scenes
