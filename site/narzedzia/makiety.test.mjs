// The drawings of the product window: saved as the mods' own code draws them today, dark, whole and in both languages.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildFiles } from "./makiety.mjs";
import { darkOnly, LANGUAGES, loadCore, strictTranslator, TABS } from "./okno.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SITE = join(ROOT, "site");
const files = await buildFiles(ROOT);
const drawings = Object.entries(files).filter(([name]) => name.startsWith("grafika/okno/"));
const same = (bytes) => Buffer.from(bytes).toString("utf8").replaceAll("\r\n", "\n");
/** Ids that stand twice with two meanings. The road brings the same three gradients with every tile: the same is allowed. */
function clashes(svg) {
  const meaning = new Map();
  const wrong = [];
  for (const [whole, , id] of svg.matchAll(/<(\w+)[^>]*?\bid=["']([^"']+)["'][^>]*>(?:(?:<stop [^>]*>)*<\/\w+>)?/g)) {
    if (meaning.has(id) && meaning.get(id) !== whole) wrong.push(id);
    meaning.set(id, whole);
  }
  return { ids: [...meaning.keys()], wrong };
}

describe("saved files", () => {
  for (const [name, content] of Object.entries(files)) test(`${name} is what the tool makes today`, () => assert.equal(same(readFileSync(join(SITE, name))), same(content)));
  test("no old drawing stays in the folder", () => assert.deepEqual(readdirSync(join(SITE, "grafika/okno")).sort(), drawings.map(([name]) => name.split("/").pop()).sort()));
});

describe("drawings", () => {
  test("every tab and both rows of bars, wide and slim, in both languages", () => {
    const names = drawings.map(([name]) => name);
    for (const lang of LANGUAGES) for (const part of [...TABS, "paski", "agenci"]) for (const size of ["szeroki", "waski"]) assert.ok(names.includes(`grafika/okno/${part}-${size}-${lang}.svg`), `${part}-${size}-${lang}`);
  });
  test("each has its size, one frame and no id with two meanings", () => {
    const sizes = JSON.parse(files["dane/okno.json"]);
    for (const [name, svg] of drawings) {
      const { width, height } = sizes[name.split("/").pop()];
      assert.ok(svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`), name);
      const { ids, wrong } = clashes(svg);
      assert.deepEqual(wrong, [], `${name}: an id stands twice with two meanings`);
      const used = [...svg.matchAll(/url\(#([^)]+)\)|href=["']#([^"']+)["']/g)].map((m) => m[1] ?? m[2]);
      assert.deepEqual(used.filter((id) => !ids.includes(id)), [], `${name}: points at an id that is not there`);
      assert.doesNotMatch(svg, /undefined|NaN|\[object/, name);
    }
    assert.deepEqual(clashes('<g id="a"/><path id="a"/>').wrong, ["a"], "positive control");
  });
  test("dark only: no drawing changes with the system, and the filter does cut", () => {
    for (const [name, svg] of drawings) assert.doesNotMatch(svg, /prefers-color-scheme:\s*light/, name);
    assert.equal(darkOnly("<style>a{x:1}@media (prefers-color-scheme:light){a{x:2}b{x:3}}c{x:4}</style>"), "<style>a{x:1}c{x:4}</style>");
  });
  // The words are drawn as outlines, so they cannot be read back; instead a word without its English pair stops the tool.
  test("a word of the panel without its English pair stops the English window, not the Polish one", async () => {
    const core = await loadCore(ROOT);
    const [known, english] = Object.entries(Object.assign({}, ...core.words)).find(([pl, en]) => pl !== en && !pl.includes("{") && !pl.includes("|"));
    try {
      core.setLanguage("en");
      assert.equal(strictTranslator(core)(known), english);
      assert.throws(() => strictTranslator(core)("zdanie, którego nikt nie przełożył"), /brak angielskich słów/);
      core.setLanguage("pl");
      assert.equal(strictTranslator(core)("zdanie, którego nikt nie przełożył"), "zdanie, którego nikt nie przełożył");
    } finally { core.setLanguage("pl"); }
    for (const [name, svg] of drawings.filter(([n]) => n.endsWith("-en.svg"))) assert.notEqual(svg, files[name.replace("-en.svg", "-pl.svg")], `${name} is the Polish drawing`);
  });
  test("a second run draws the same", async () => assert.deepEqual(await buildFiles(ROOT), files));
});
