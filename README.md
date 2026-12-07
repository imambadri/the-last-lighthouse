# The Last Lighthouse

[![Best point and click game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/imambadri/the-last-lighthouse/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/imambadri/the-last-lighthouse/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A point-and-click adventure for the make.fun "best point and click game" bounty.
One stormy night, the great lamp of the lighthouse has gone dark — and a ship is
coming for the rocks. Play Mara, the keeper's daughter: find the oil, borrow the
flint, and strike the lamp alight before midnight.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). Click the floor to walk. Click a glowing thing to look at it, take it,
or talk to it. Click an inventory item to pick it up, then click the lamp to use
it there. Tab cycles the hotspots, Enter uses the focused one, 1/2 pick an
inventory item, Esc closes a dialogue.

## The puzzle

1. Talk to Bram, the old keeper — he remembers everything you do.
2. Take the oil can from the shelf and oil the lamp.
3. Take the flint from Bram's toolbox and strike the lamp.
4. The beam sweeps the storm, the ship turns away, and the lighthouse lives
   another night.

## Files

- `game/index.html` — the page; `game/src/*.js` — the game, one job per file:
  `config.js` (sizes, palette, hotspots), `state.js` (the world and its flags),
  `dialogue.js` (every line Bram and Mara say), `world.js` (walking, taking,
  using, talking), `render.js` (all the painted art), `input.js` (mouse and
  keyboard), `audio.js` (WebAudio bleeps), `shots.js` (the four staged
  screenshots), `main.js` (boot and the game loop).
- `screenshots/` — four real renders of the game in a browser.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the vendored make.fun
  library (`vendor/makefun-game.ts`, the kit's copy, unchanged).

All art is drawn in code on a canvas and all sound is synthesized with
WebAudio — no external images, fonts, or audio files, and no network requests.
