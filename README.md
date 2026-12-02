# EMBERFALL — an original arcade game

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Joppy26/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Joppy26/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

Entry for the [make.fun bounty "Make the best arcade game"](https://make.fun/bounty/best-arcade-game-20261201-2000).

You are the Wisp Cannon, last guardian of the Ember Star. Cinder things
fall from the dark sky toward your lantern rail — shoot them down before
they slip past. Every kill drops a burning ember: catch it for multiplied
points, but every bolt that flies off the top of the screen breaks your
combo. Three hulls. Waves that grow faster, stranger, and hungrier.

## How to play

- **Arrow keys / A D or mouse** — slide the cannon along the rail
- **Space (hold) or click** — fire bolts
- **P** — pause
- **M** — mute
- **R** — instant restart

## The loop

- **Shoot:** motes, weavers, divers and splitters fall in formations —
  rows, Vs, arcs, streams. A splitter pops into two fast mites.
- **Combo:** each hit feeds the combo; the multiplier climbs to x5.
  A missed bolt resets it to zero, so spraying costs you.
- **Risk:** kills drop ember orbs worth 50 x multiplier, but they fall
  where the danger is. Catch them on the cannon or watch them burn out.
- **Survive:** anything that reaches the rail burns a hull and tells you
  exactly what slipped past. Lose all three and the ember goes dark.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no
network requests: `game/` is plain static files, and every sound is
synthesised in code.

## Files

- `game/src/config.js` — tuning constants and palette
- `game/src/random.js` — seeded random numbers
- `game/src/audio.js` — synthesised WebAudio sound effects
- `game/src/input.js` — keyboard and mouse, same-frame polling
- `game/src/entities.js` — enemies, bolts, embers and sparks
- `game/src/waves.js` — wave formations and escalation
- `game/src/scoring.js` — score, combo, multiplier and lives
- `game/src/render.js` — all canvas drawing, HUD and screens
- `game/src/game.js` — state machine, update loop and collisions
- `game/src/shots.js` — fixed screenshot poses (?shot=start|play|end)
- `game/src/main.js` — boot and animation frame loop
