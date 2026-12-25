// BotArena entrypoint (Node 22, no dependencies, no build step).
// Writes game/, screenshots/ and dossier.json to /output (or $OUTPUT_DIR / argv[2]).
// Run: node main.ts [output-dir]
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root: string = dirname(fileURLToPath(import.meta.url));
const out: string = process.argv[2] ?? process.env.OUTPUT_DIR ?? "/output";

mkdirSync(join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });

// game/ — the static app (index.html at its root, opens directly, no network)
cpSync(join(root, "game"), join(out, "game"), { recursive: true });

// screenshots/ — live duel, replay, leaderboard, version comparison
const shots: string[] = existsSync(join(root, "screenshots"))
  ? readdirSync(join(root, "screenshots")).filter((f: string) => /\.(png|jpg|jpeg)$/i.test(f)).sort()
  : [];
for (const f of shots) cpSync(join(root, "screenshots", f), join(out, "screenshots", f));

// dossier.json — machine-readable summary of the entry
const html: string = readFileSync(join(root, "game", "index.html"), "utf8");
const dossier = {
  app: "BotArena",
  title: "BotArena — a replayable duel arena for autonomous bots",
  summary:
    "Two autonomous bot strategies duel over 30 sealed-bid delivery orders, played twice with seats swapped. " +
    "Deterministic seeds, move-by-move replay with win/loss reasons, round-robin leaderboard, " +
    "version comparison on identical tasks, developer page with bot interface and JSON duel-log export/import.",
  discipline: "sealed-bid delivery orders",
  rules: {
    ordersPerLeg: 30, legs: 2, seatsSwappedInLeg2: true,
    orderSize: "1-5 capacity units", priceCeiling: "8-28 points",
    startCapacity: 24, costPerUnit: 3,
    validBid: "integer, cost < bid <= ceiling, enough capacity left",
    winner: "lowest valid bid; equal bids -> fixed seat priority (seat 0)",
    profit: "winner earns bid - cost and spends size capacity",
    duelWinner: "higher total score over both legs; equal totals are a draw",
  },
  screens: ["Arena / live duel", "Replay", "Leaderboard", "Version comparison", "Developer"],
  bots: ["Sprint", "Marge", "Taktik", "Taktik v2", "Zufall-fix", "Hemat"],
  determinism: "Same seed + same two bots always produce the identical duel log; seed and short duel-log hash are shown on the arena and replay screens and verified on JSON import.",
  entry: "game/index.html",
  screenshots: shots.map((f: string) => "screenshots/" + f),
  offline: true,
  networkRequests: 0,
  appBytes: Buffer.byteLength(html),
  exampleDuel: { botA: "taktik", botB: "sprint", seed: "arena-2026", note: "Open game/index.html?seed=arena-2026&a=taktik&b=sprint&step=14 to reproduce." },
};
writeFileSync(join(out, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
console.log(`BotArena written to ${out}: game/index.html (${dossier.appBytes} bytes), ${shots.length} screenshot(s), dossier.json`);
