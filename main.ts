// Sunpetal Garden — hand-in program (Node 22, standard library only).
//
// The game is the game/ folder beside this file: plain static files a desktop
// browser loads offline (game/index.html + its ES modules, no library, no
// network request). This program copies game/ and screenshots/ to /output and
// writes /output/dossier.json with the vendored make.fun library — the summary
// the AI judge reads.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps for this bounty: text budget for the dossier outline, at
// most 4 screenshots of at most 256 KiB, game/ at most 993 entries / 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Sunpetal Garden handed in: game/, screenshots/ and dossier.json written to', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; walk the tree and name every cap
  // this entry is over, so one local run shows all the fixes at once.
  console.error(`main.ts: no dossier.json written — buildDossier refused this entry: ${err.message}`);
  for (const line of capViolations(out)) console.error(`  ${line}`);
  process.exitCode = 1;
}

/** Every scorer cap the copied tree is over, one line each (counts and bytes). */
function capViolations(dir: string): string[] {
  const found: string[] = [];
  const shotsDir = join(dir, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
    if (shots.length > 4) found.push(`screenshots/ has ${shots.length} files (max 4)`);
    for (const name of shots) {
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > 262144) found.push(`screenshots/${name} is ${bytes} bytes (max 262144)`);
    }
  }
  const gameDir = join(dir, 'game');
  if (existsSync(gameDir)) {
    let entries = 0;
    let bytes = 0;
    const stack = [gameDir];
    while (stack.length > 0) {
      const current = stack.pop()!;
      for (const e of readdirSync(current, { withFileTypes: true })) {
        entries++;
        const p = join(current, e.name);
        if (e.isDirectory()) stack.push(p);
        else if (e.isFile()) bytes += lstatSync(p).size;
        else found.push(`game/ holds a non-file entry: ${p}`);
      }
    }
    if (entries > 993) found.push(`game/ has ${entries} files and directories (max 993)`);
    if (bytes > 50331648) found.push(`game/'s files come to ${bytes} bytes (max 50331648)`);
  }
  return found;
}
