// Ember Atlas — make.fun entrypoint (Node 22, standard library only).
// Copies the static game and its screenshots into the output directory and
// writes dossier.json with the vendored make.fun game library.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(name: string): void {
  const from = join(here, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ next to main.ts`);
  cpSync(from, join(outDir, name), { recursive: true });
}

function assertPlayableLayout(): void {
  // Fail loudly before copying if the static game is incomplete: the entry
  // page plus its stylesheet and module entry must all be present.
  for (const required of ['game/index.html', 'game/styles.css', 'game/src/main.js']) {
    if (!existsSync(join(here, required))) throw new Error(`incomplete game: ${required} is missing`);
  }
}

function main(): void {
  assertPlayableLayout();
  mkdirSync(outDir, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`Ember Atlas: game + screenshots copied to ${outDir}, dossier.json written (${dossier.length} bytes)`);
}

try {
  main();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused${err.limit ? ` (${err.limit})` : ''}: ${err.message}`);
  } else {
    console.error(err instanceof Error ? err.message : String(err));
  }
  process.exitCode = 1;
}
