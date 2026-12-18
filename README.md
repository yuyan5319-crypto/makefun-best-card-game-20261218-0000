# EMBERCOURT: outplay 9 court rivals by chaining 36 cards across 5 suits, 12 relics and 8 status effects

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/yuyan5319-crypto/makefun-best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/yuyan5319-crypto/makefun-best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A complete deckbuilding card duel in the browser. Nine court rivals stand between you and the Ember Crown; every rival telegraphs its next two moves, so each hand is a decision: block the heavy hit, stun the charge, or race it down with Burn and Venom.

**Contents, counted:** 36 hand-authored cards · 5 suits (Ember 🔥, Tide 💧, Thorn 🌿, Gilt 🪙, Void 🌙) · 9 rivals with readable intent cycles · 12 relics · 8 status effects (Burn, Chill, Venom, Vulnerable, Curse, Stunned, Strength, Regen) · 3 court objectives · 3 difficulties · title, battle, draft/reward, win and loss screens · synthesized sound, no audio files.

## How to play

- Each turn you have **3 energy** and draw **5 cards**. Click a card or press **1–8**; **Space** ends the turn and the rival acts on its telegraphed intent.
- **Suit Resonance:** the 2nd+ card of the same suit in one turn deals **+3 damage** (chain counter shown).
- **Court Harmony:** playing **3 different suits** in one turn refunds **1 energy**.
- Win a duel → **draft 1 of 3 cards**, heal for 30 gold, upgrade cards (+3) for 40 gold; claim **1 of 3 relics every 3rd win**. Gold also fuels Gilt cards and counts toward your score.
- Beat all 9 rivals for the crown screen; fall at any court for the loss screen. **H** opens the tutorial; sound and animations toggle in the header/title.

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Hand-in (writes `game/`, `screenshots/` and `dossier.json` to the output dir):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — bright court-table page, no network requests, no build step
- `game/src/cards.js` — the 36-card pool, 5 suits, 12 relics, 8 status definitions
- `game/src/rivals.js` — the 9-rival ladder and their intent cycles
- `game/src/engine.js` — pure duel rules: energy, resonance/harmony, status ticks, rewards
- `game/src/render.js` — title / battle / reward / win / loss / help screens
- `game/src/audio.js` — WebAudio synth effects · `game/src/main.js` — boot, mouse + keyboard input
- `main.ts` — copies `game/` + `screenshots/` out and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — 4 real renders: mid-duel battle (cover), title, draft + relic reward, crown win screen
