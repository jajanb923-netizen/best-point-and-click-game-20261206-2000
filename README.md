# Mira and the Midnight Conservatory

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jajanb923-netizen/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jajanb923-netizen/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Midnight, and the great clock-flower has stopped: no bloom, no bells, no dawn. You are
**Mira**, lantern in hand, and the conservatory's gardener Bram — plus Pip the cat, who
supervises — needs the morning back before the kettle boils.

The puzzle chain is told by the story itself, never by combining everything with everything:

1. The clock-flower is thirsty: fill the copper can at the moonlit fountain and pour slowly.
2. Its bloom gathers fireflies: borrow their light in a clean jam jar.
3. Firefly light reads the faded star chart: *three bells, one moon, four stars*.
4. The brass key in the observatory desk unlocks the clockwork workshop.
5. Set the three dials to **3 · 1 · 4**, pull the great lever, and walk into the dawn garden.

Bram and Pip remember what you did — promise him a dawn, ask about the cat, water the flower
the slow way — and their lines at sunrise answer your earlier choices.

## Play

- **Click** a glowing hotspot: Mira walks to it and uses it. Hovering shows its verb
  (Look / Talk / Take / Use / Go).
- **Click an inventory object**, then a hotspot, to use one on the other.
- **Tab** cycles hotspots, **Enter** uses one, **arrows / WASD** walk, **Space** advances
  dialogue, **1–4** pick a dialogue choice, **H** re-reads the notebook for a hint,
  **M** toggles the music-box waltz, **R** replays the night after the ending.

Four painted rooms (conservatory, observatory library, clockwork workshop, dawn garden),
every background and character drawn in code, a WebAudio waltz, and an ending card that
counts your solved puzzles and explored hotspots.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/` is plain static files and plays offline in a desktop browser.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).
