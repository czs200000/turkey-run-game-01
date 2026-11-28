// Turkey Run — the entry program (Node 22, standard library only).
// It hands the game in: copies game/ and screenshots/ from beside this
// file into the output directory and writes dossier.json, the summary the
// judge reads, using the kit's vendored buildDossier library. It writes
// nothing into the repository and makes no network request.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR set:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');

function fail(message) {
  console.error(`turkey-run: ${message}`);
  process.exit(1);
}

if (!existsSync(join(gameDir, 'index.html'))) fail(`game/index.html is missing next to main.ts (${gameDir})`);
if (!existsSync(shotsDir)) fail(`screenshots/ is missing next to main.ts (${shotsDir})`);

// Start from a clean output directory so a second run writes exactly the
// same bytes as the first.
mkdirSync(outputDir, { recursive: true });
rmSync(join(outputDir, 'game'), { recursive: true, force: true });
rmSync(join(outputDir, 'screenshots'), { recursive: true, force: true });
cpSync(gameDir, join(outputDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });

// The scorer's own caps, from the kit's gate: only text_max_bytes shapes
// the dossier's bytes; the rest refuse an entry the scorer would refuse.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`turkey-run: wrote ${join(outputDir, 'dossier.json')} (${dossier.length} bytes)`);
