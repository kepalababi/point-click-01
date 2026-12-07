// Point Click entry — "The Lighthouse Keeper's Last Night" (Node 22, stdlib only).
//
// main.ts hands the game in: it copies this directory's game/ and screenshots/
// to /output and writes /output/dossier.json with the vendored make.fun library.
// The game itself is plain static files under game/ (index.html + ES modules,
// no library, no network request). Serve it locally with `node serve.ts`,
// then open http://localhost:8080. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function walk(dir: string, rel: string, found: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const child = join(dir, entry.name);
    const childRel = rel ? `${rel}/${entry.name}` : entry.name;
    found.push(childRel);
    if (entry.isDirectory()) walk(child, childRel, found);
  }
}

/** Every cap the entry breaks, as one line each; empty when it breaks none. */
function violations(): string[] {
  const bad: string[] = [];
  const gameDir = join(here, 'game');
  const files: string[] = [];
  walk(gameDir, '', files);
  if (files.length > (caps.game_max_files ?? 993)) {
    bad.push(`dossier cap: game has ${files.length} entries, over ${caps.game_max_files}`);
  }
  let bytes = 0;
  for (const rel of files) {
    const st = statSync(join(gameDir, rel));
    if (st.isFile()) bytes += st.size;
    if (Buffer.byteLength(rel, 'utf8') > (caps.game_path_max_bytes ?? 1000)) {
      bad.push(`dossier cap: game path over ${caps.game_path_max_bytes} bytes: ${rel}`);
    }
  }
  if (bytes > (caps.game_max_bytes ?? 50331648)) {
    bad.push(`dossier cap: game is ${bytes} bytes, over ${caps.game_max_bytes}`);
  }
  const indexHtml = join(gameDir, 'index.html');
  if (!existsSync(indexHtml)) bad.push('dossier: game/index.html is missing');
  else if (statSync(indexHtml).size > 1024 * 1024) bad.push('dossier cap: game/index.html is over 1 MiB');
  const shotDir = join(here, 'screenshots');
  if (!existsSync(shotDir)) bad.push('dossier: screenshots/ is missing');
  else {
    const shots = readdirSync(shotDir).filter((name) => !name.startsWith('.'));
    if (shots.length < 3 || shots.length > 4) {
      bad.push(`dossier cap: screenshots/ holds ${shots.length} images, need 3 or 4`);
    }
    for (const name of shots) {
      const st = statSync(join(shotDir, name));
      if (st.size > 262144) bad.push(`dossier cap: screenshots/${name} is ${st.size} bytes, over 256 KiB`);
    }
  }
  return bad;
}

const problems = violations();
if (problems.length > 0) {
  // Refuse before copying anything: a failing entry must not leave a
  // half-written /output behind for the grader to mistake for a hand-in.
  for (const line of problems) console.error(line);
  process.exitCode = 1;
} else {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log('dossier written');
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`dossier: ${err.message}`);
    process.exitCode = 1;
  }
}
