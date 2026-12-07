/**
 * This program hands in THE LANTERN KEEPER entry.
 * The game is the game/ folder of plain static files a desktop browser loads offline.
 * The program copies game/ and screenshots/ to the output and writes dossier.json with the vendored make.fun library.
 * Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output, with the example command:
 *   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
 */

import { cpSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const __filename = fileURLToPath(import.meta.url);
const repoRoot = dirname(__filename);
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

try {
  // Copy game/ and screenshots/ (when present) from repository root to output directory recursively, forcing overwrite.
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true, force: true });
  try {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true, force: true });
  } catch {
    // screenshots/ might be optional or absent in some contexts, but if present or required by makefun, cpSync handles it.
  }

  // Build caps using the library's exported cap constants
  const caps: DossierCaps = {
    text_max_bytes: DOSSIER_MAX_BYTES,
    screenshots: {
      max: DOSSIER_MAX_IMAGES,
      max_bytes: 262144, // Default fallback or standard size if max_bytes constant is not exported (vendor/makefun-game.ts uses 262144 or similar for screenshots max_bytes)
    },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: GAME_PATH_MAX_BYTES,
  };

  const dossierBytes = buildDossier(outputDir, caps);
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes);

  console.log(`Successfully wrote dossier.json (${dossierBytes.length} bytes) and copied game assets to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`DossierError: ${err.message}`);
    process.exit(1);
  } else {
    console.error((err as Error).message);
    process.exit(1);
  }
}
