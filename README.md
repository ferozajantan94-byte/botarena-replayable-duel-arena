# BotArena — a replayable duel arena for autonomous bots

Two autonomous bot strategies duel over **30 sealed-bid delivery orders**, played
twice with the seats swapped. Watch a duel live, replay a loss move by move with
the reason every order was won or lost, run a round-robin leaderboard, and
compare two versions of your own bot on identical tasks.

## How to open the app

Open **`game/index.html`** in desktop Chrome (double-click it, or drag it into a
Chrome window). That is all — the app is static files, needs no build step, no
server and makes **no network requests**. Deep links work too, e.g.
`game/index.html?screen=replay&seed=arena-2026&a=taktik&b=sprint&step=14`.

Repository layout:

- `game/index.html` — the complete app (engine + UI, single file)
- `main.ts` — Node 22 entrypoint: `node main.ts [output-dir]` writes `game/`,
  `screenshots/` and `dossier.json` to `/output` (or the given directory)
- `screenshots/` — live duel, replay, leaderboard, version comparison
- `tests/test.mjs` — engine tests: `node tests/test.mjs`
- `LICENSE` — MIT

## The discipline: sealed-bid delivery orders

- A duel has exactly **30 delivery orders**. Each needs **1–5 capacity units**
  and pays at most **8–28 points** (the price ceiling).
- Each bot starts with **24 capacity units**. Cost is **3 points per unit**.
- On every order both bots see the order size, the price ceiling and their own
  remaining capacity, and submit one hidden integer bid, or pass.
- A bid is valid only if it is **above the bot's cost** (3 × size), **not above
  the ceiling**, and the bot has enough capacity left.
- The **lowest valid bid wins**; on equal bids a fixed seat priority (seat 0)
  decides. The winner spends the capacity and earns **bid − cost**.
- The same order sequence is played **twice with the seats swapped**. The higher
  total score wins the duel; equal totals are a draw.

## Screens

1. **Arena / live duel** — choose bot A, bot B and a seed; play order by order
   with both bids, the winner, capacity left and running score visible; play,
   pause, step forward and back, or scrub. Seed and duel-log hash are shown.
2. **Replay** — open any finished duel from its seed and step through every
   order, with the reason each order was won or lost.
3. **Leaderboard** — round-robin of all built-in bots (each pair, both seat
   orders, several seeds): wins, draws, losses, league points (3 per win, 1 per
   draw) and average score.
4. **Version comparison** — run bot version X and version Y against the same
   three opponents on the same seeds; see the score difference and every order
   where the result changed.
5. **Developer** — the bot interface, a live "add your bot" box, and JSON
   export/import of a full duel log (import re-verifies the log hash).

## Determinism

The same seed and the same two bots always produce exactly the same duel log.
The seed and a short hash of the duel log are shown on the arena and replay
screens. Built-in bots: **Sprint** (bids low to win volume), **Marge** (bids for
margin), **Taktik** (adapts to remaining capacity and orders left), **Taktik v2**
(tuned variant for version comparison), **Zufall-fix** (seeded pseudo-random)
and **Hemat** (conservative sniper). All behaviour is deterministic.

## The bot interface

A bot is a JavaScript function. On every order it receives only what it may see
and returns one hidden integer bid, or `null` to pass:

```js
function myBot(state) {
  // state = { orderIndex, ordersLeft, size, ceiling, cost,
  //           capacity, score, random }   // random: deterministic, in [0, 1)
  if (state.capacity < state.size) return null;      // pass
  const margin = Math.max(1, Math.round((state.ceiling - state.cost) * 0.4));
  return Math.min(state.ceiling, state.cost + margin);
}
```

Invalid bids (not an integer, at/below cost, above the ceiling, or beyond the
bot's remaining capacity) are rejected and recorded with the reason in the log.

## How to add a bot

Add one entry to the `BOTS` registry in `game/index.html`:

```js
{ id: "mybot", name: "MyBot", emoji: "🤖",
  desc: "What this strategy does.",
  bid: state => /* return an integer bid, or null to pass */ null },
```

It then appears in every screen, including the leaderboard and version
comparison. You can also prototype a bot without editing files: paste its
function into the Developer screen and press **Add bot to arena**.

## License

MIT — see `LICENSE`.
