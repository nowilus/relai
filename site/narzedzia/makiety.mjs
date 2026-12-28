// Saves the drawings of the product window (okno.mjs, drawn by the mods' own code from core/panel) with their sizes,
// and brings the logo and the icons of the page from docs/zasoby/branding, so nothing on the page is a second original.
// Run: node site/narzedzia/makiety.mjs. A second run changes nothing.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadCore, windowDrawings } from "./okno.mjs";
import { writeIfChanged } from "./zbuduj.mjs";

const DEFAULT_ROOT = resolve(fileURLToPath(import.meta.url), "..", "..", "..");
/** File of the page → its original in docs/zasoby/branding. */
export const BRANDING = Object.freeze({
  "grafika/logo.svg": "logo.svg",
  "grafika/logo-maly.svg": "logo-maly.svg",
  ...Object.fromEntries(["changelog", "help", "humanize", "stage"].map((name) => [`grafika/ikony/${name}.svg`, `ikony/${name}.svg`])),
});

/** Everything this tool saves: path under site/ → content. */
export async function buildFiles(root = DEFAULT_ROOT) {
  const drawings = windowDrawings(await loadCore(root));
  const sizes = Object.fromEntries(drawings.map(({ file, width, height }) => [file, { width, height }]));
  return {
    "dane/okno.json": `${JSON.stringify(sizes, null, 2)}\n`,
    ...Object.fromEntries(drawings.map(({ file, svg }) => [`grafika/okno/${file}`, svg])),
    ...Object.fromEntries(Object.entries(BRANDING).map(([file, original]) => [file, readFileSync(join(root, "docs", "zasoby", "branding", original))])),
  };
}

export async function main(root = DEFAULT_ROOT) {
  try {
    for (const [name, content] of Object.entries(await buildFiles(root))) console.log(`${writeIfChanged(join(root, "site", name), content)} site/${name}`);
    return 0;
  } catch (error) {
    console.error(error.message);
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await main();
