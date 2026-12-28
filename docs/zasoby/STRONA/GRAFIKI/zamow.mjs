// Orders drawings made for the page from Codex, all at once. node zamow.mjs <name…>
import { spawn } from "node:child_process";
import { copyFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { ORDERS } from "./zlecenia.mjs";

const HERE = fileURLToPath(new URL("./", import.meta.url)); const REFS = path.join(HERE, "../../PANEL_RELAI/GRAFIKI");
const newest = (dir) => readdirSync(dir).map((f) => path.join(dir, f)).filter((f) => /[.](png|webp)$/.test(f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];

const order = (name) => new Promise((done) => {
  const { prompt, refs } = ORDERS[name]; const started = Date.now(); let out = "";
  const images = refs.flatMap((r) => ["-i", `"${path.join(HERE, r.startsWith("./") ? r : path.join(path.relative(HERE, REFS), r))}"`]);
  const run = spawn("codex", ["exec", "--ignore-user-config", "--skip-git-repo-check", "-s", "read-only", "-m", "gpt-6.2-sol", "-c", "model_reasoning_effort=low", "--json", ...images, "-"], { shell: true });
  run.stdout.on("data", (d) => { out += d; }); run.stderr.on("data", (d) => { out += d; });
  run.on("close", () => { const id = /"thread_id":"([^"]+)"/.exec(out)?.[1];
    try { const file = newest(path.join(homedir(), ".codex/generated_images", id)); copyFileSync(file, path.join(HERE, `${name}-surowy${path.extname(file)}`)); done(`${name}: ${Math.round((Date.now() - started) / 1000)} s`); }
    catch (error) { writeFileSync(path.join(HERE, `${name}-blad.txt`), out); done(`${name}: FAILED ${error.message}`); } });
  run.stdin.end(`${prompt}\n\nGenerate it once. Read no files, write no files. Then answer in one short sentence.`);
});
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ORDERS);
process.stdout.write(`${(await Promise.all(names.map(order))).join("\n")}\n`);
