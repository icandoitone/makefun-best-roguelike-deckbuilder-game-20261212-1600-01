[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/icandoitone/makefun-best-roguelike-deckbuilder-game-20261212-1600-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/icandoitone/makefun-best-roguelike-deckbuilder-game-20261212-1600-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# 🏮 Lanternfall — a tide-witch roguelike deckbuilder

Entered in the make.fun contest **best-roguelike-deckbuilder-game-20261212-1600**:
https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

You are the tide-witch, climbing a drowned lighthouse-clocktower with a deck of
tide-and-lantern cards. Twelve floors of branching rooms — battles, elites, a
shop, rest sites, strange events — and at the top, the Heart of the
Clocktower, tolling your name. One run, no second chances: death sends you
back to the shore with a fresh seed.

## How to play

Open `game/index.html` in desktop Chrome (any static server works too — no
build step, no network requests). Click **Begin the Climb**, pick a glowing
room on the map, and fight your way up.

- **Battle:** 3 Energy and 5 cards drawn each turn. Enemies telegraph their
  **intent** above their heads (attack damage, block, buff, debuff) — plan
  around it. Block absorbs damage and expires each turn.
- **Statuses:** 🔥 Burn ticks at turn start, 💔 Weak cuts attack damage by
  25%, 🎯 Vulnerable adds 50% attack damage, 💪 Strength adds flat damage.
- **Build:** draft 1 of 3 cards after every battle (or skip), take a relic
  from elites, buy cards/potions/relics and card removal at the shop, heal
  or upgrade a card at rest sites, and gamble on events.
- **Win** by silencing the Heart on floor 12. **Lose** and the tide takes
  another — restart instantly with a new seed (`#seed=12345` for a fixed run).

## Controls

| Input | Action |
|---|---|
| Click card | Play it (click a target next if it needs one) |
| Click enemy | Select target / confirm a targeted card |
| `1`–`9` | Select / play hand card |
| `Enter` / `Space` | Confirm target, otherwise End Turn |
| `D` | View deck |
| `H` / `Esc` | Help overlay / close (pause) |
| `M` | Mute sound |

## Features

- Branching 12-floor node map (battles, 2 elite types, shop, rest, events, boss)
- 26 distinct cards — Attack / Skill / Power, common → rare, all upgradeable
- 8 enemy types + boss, each with telegraphed intents and move patterns
- Energy, draw/discard reshuffle, Block, Burn/Weak/Vulnerable/Strength, thorns
- Card rewards, gold, shop with removal, rest heal/upgrade, 8 relics, 4 potions
- Deck / draw / discard viewers, run stats, win & lose screens, seeded runs
- Hand-drawn inline-SVG scenery and figures; WebAudio synthesized SFX with mute
- Floating damage numbers, card fan with hover lift, intent badges, help overlay

## Tech notes

Plain static files under `game/` (`index.html`, `style.css`, `src/data.js`,
`src/art.js`, `src/audio.js`, `src/game.js`) — no libraries, no build step, no
external fonts or images; every visual is CSS or code-drawn SVG and every
sound is synthesized. `main.ts` (Node 22) copies `game/` and `screenshots/`
to the output directory (`MAKEFUN_OUTPUT_DIR`, default `/output`) and writes
`dossier.json` via the kit's `buildDossier` in `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
