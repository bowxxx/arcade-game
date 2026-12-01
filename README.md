# Emberwing — Glowmoth Run

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/bowxxx/arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/bowxxx/arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

https://make.fun/bounty/best-arcade-game-20261201-2000

An original arcade game for the make.fun "Make the best arcade game" bounty.
You are Emberwing, a glowmoth guarding the last lantern grove. Guide the moth
with Arrow keys / WASD or the mouse, gather drifting pollen sparks, and dodge
the shade wisps that drift down in ever-faster waves. Graze a wisp up close
for bonus points — but never touch one. Press Space or click to fire a lantern
pulse that clears nearby wisps (it needs a moment to recharge). Sparks build a
combo multiplier; clearing a whole wave pays a bonus. You have 3 lives.

## How to play

- **Move:** Arrow keys / WASD, or steer with the mouse
- **Pulse:** Space or click (clears wisps in a radius, 1.6 s cooldown)
- **Start / restart:** Enter or click
- **Goal:** survive as many waves as you can and chase the high score

## How to run

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` (Canvas 2D + synthesized WebAudio,
no network requests, no build step). `main.ts` hands the entry in with the
vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
