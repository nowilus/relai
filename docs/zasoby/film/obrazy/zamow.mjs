// Orders one illustration of the film from Codex (gpt-6.2-sol, on the person's own limit; only after their "tak").
// node docs/zasoby/film/obrazy/zamow.mjs <name>  ->  <name>-surowy.webp|png beside this file
import { spawn } from 'node:child_process';
import { copyFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ZLECENIA } from './zlecenia.mjs';

const TU = fileURLToPath(new URL('./', import.meta.url));
const nazwa = process.argv[2] ?? '';
const zlecenie = Object.hasOwn(ZLECENIA, nazwa) ? ZLECENIA[nazwa] : null;
if (!zlecenie) throw new Error(`which one? ${Object.keys(ZLECENIA).join(', ')}`);

const najnowszy = (dir) => readdirSync(dir).map((f) => path.join(dir, f)).filter((f) => /[.](png|webp)$/.test(f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
const obrazy = zlecenie.refs.flatMap((r) => ['-i', `"${path.join(TU, r)}"`]);
const run = spawn('codex', ['exec', '--ignore-user-config', '--skip-git-repo-check', '-s', 'read-only', '-m', 'gpt-6.2-sol', '-c', 'model_reasoning_effort=low', '--json', ...obrazy, '-'], { shell: true });
let out = '';
run.stdout.on('data', (d) => { out += d; });
run.stderr.on('data', (d) => { out += d; });
run.on('close', () => {
  const id = /"thread_id":"([^"]+)"/.exec(out)?.[1];
  try {
    if (!id) throw new Error('no thread id in the answer');
    const plik = najnowszy(path.join(homedir(), '.codex/generated_images', id));
    copyFileSync(plik, path.join(TU, `${nazwa}-surowy${path.extname(plik)}`));
    process.stdout.write(`${nazwa}: ${path.basename(plik)}\n`);
  } catch (error) {
    const log = path.join(tmpdir(), `relai-film-${nazwa}-blad.txt`);
    writeFileSync(log, out);
    process.stderr.write(`${nazwa}: ${error.message}; answer in ${log}\n`);
    process.exitCode = 1;
  }
});
run.stdin.end(`${zlecenie.prompt}\n\nGenerate it once. Read no files, write no files. Then answer in one short sentence.`);
