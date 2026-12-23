import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildMakiety, buildDrawings, darkOnly, SAMPLE_STATUS, SAMPLE_CACHE, SAMPLE_AGENTS, APP_SURFACES, OUTPUT, DRAWINGS } from "./makiety.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = join(HERE, "..", "..");

// The same core the generator loads, merged.
const load = (name) => import(pathToFileURL(join(ROOT_DIR, "core", "panel", name)).href);
const core = Object.assign({}, ...(await Promise.all(["theme.mjs", "plan-state.mjs", "stageart.mjs", "agentfigure.mjs", "mascots.mjs", "slurps.mjs", "objectrow.mjs"].map(load))));
const { BAND, INK, ROOT, FLOW, parseStatus } = core;

const makiety = buildMakiety(core);
const drawings = buildDrawings(core);
const LANGUAGES = ["pl", "en"];
const barOf = (lang, klucz) => makiety[lang].paski.find((p) => p.klucz === klucz);

describe("makiety: both languages", () => {
  test("pl and en entries are both present with the same shape", () => {
    assert.deepEqual(Object.keys(makiety).sort(), ["en", "pl"]);
    assert.deepEqual(Object.keys(makiety.pl).sort(), Object.keys(makiety.en).sort());
    for (const lang of LANGUAGES) assert.ok(makiety[lang].opis.length > 0);
  });
});

describe("makiety: colours come from core", () => {
  for (const lang of LANGUAGES) {
    test(`${lang}: shared colours equal the dark ink`, () => {
      const { kolory } = makiety[lang];
      assert.equal(kolory.tekst, INK.dark.text);
      assert.equal(kolory.wyciszony, INK.dark.muted);
      assert.equal(kolory.linia, INK.dark.rule);
      assert.equal(kolory.tor, INK.dark.track);
      assert.equal(kolory.w_toku, INK.dark.running);
      assert.deepEqual(
        { karta: kolory.karta, okno: kolory.okno, prompt: kolory.prompt },
        { karta: APP_SURFACES.karta, okno: APP_SURFACES.okno, prompt: APP_SURFACES.prompt },
      );
    });

    test(`${lang}: plan sheet stage colours come from the light ink by the map's item kind`, () => {
      const { stages } = parseStatus(SAMPLE_STATUS);
      const { etapy } = makiety[lang].plan;
      const lightOf = { done: INK.light.done, running: INK.light.running };
      assert.equal(etapy.length, stages.length);
      etapy.forEach((row, i) => {
        const look = FLOW.stage[stages[i].status];
        assert.equal(row.id, stages[i].id);
        assert.equal(row.znak, look.mark);
        assert.equal(row.kolor, lightOf[look.item] ?? INK.light.muted, `stage ${row.id}`);
      });
    });

    test(`${lang}: every hex colour in the output is a core colour`, () => {
      const allowed = new Set([...Object.values(INK.dark), ...Object.values(INK.light), ...Object.values(APP_SURFACES)]);
      const found = JSON.stringify(makiety[lang]).match(/#[0-9a-fA-F]{6}\b/g) ?? [];
      assert.ok(found.length > 0);
      for (const hex of found) assert.ok(allowed.has(hex), `${hex} is not in INK or APP_SURFACES`);
    });
  }
});

describe("makiety: bars", () => {
  for (const lang of LANGUAGES) {
    test(`${lang}: the three bars of the app in its order: plan, agents, cache`, () => {
      const bars = makiety[lang].paski;
      assert.deepEqual(bars.map((p) => p.klucz), ["plan", "agenci", "cache"]);
      assert.deepEqual([bars[0].etykieta, bars[2].etykieta], [BAND.panel.label, BAND.cache.label]);
    });

    test(`${lang}: plan figure is closed/total from the parsed status`, () => {
      const { stages } = parseStatus(SAMPLE_STATUS);
      const closed = stages.filter((s) => s.status === "ZREALIZOWANY").length;
      assert.equal(barOf(lang, "plan").licznik.liczba, `${closed}/${stages.length}`);
    });

    test(`${lang}: every bar carries every section key, the undrawn ones false`, () => {
      for (const bar of makiety[lang].paski) {
        for (const key of ["plan", "agenci", "cache"]) {
          assert.ok(Object.hasOwn(bar, key), `${bar.klucz} lacks ${key}`);
          assert.equal(Boolean(bar[key]), key === bar.klucz, `${bar.klucz}.${key}`);
        }
      }
    });
  }
});

describe("makiety: the drawings", () => {
  test("every drawing a bar names exists, with its own size", () => {
    const named = (value) => (value && typeof value === "object" ? (value.plik ? [value] : Object.values(value).flatMap(named)) : []);
    for (const lang of LANGUAGES) {
      const used = makiety[lang].paski.flatMap(named);
      assert.deepEqual(used.map((u) => u.plik).sort(), drawings.map((d) => d.file).sort());
      for (const u of used) {
        const d = drawings.find((x) => x.file === u.plik);
        assert.ok(d.svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="${u.szer}" height="${u.wys}"`), u.plik);
      }
    }
  });

  test("they keep the dark palette only, for the mock-up is a dark window in a light system too", () => {
    for (const d of drawings) assert.doesNotMatch(d.svg, /prefers-color-scheme/, d.file);
    assert.equal(darkOnly("a{b:c}@media (prefers-color-scheme:light){:root{x:y}.k{z:w}}d{e:f}"), "a{b:c}d{e:f}");
  });

  test("a stage a tile, an agent a file, and all six measures in both widths of the cache", () => {
    const { stages } = parseStatus(SAMPLE_STATUS);
    const byName = Object.fromEntries(drawings.map((d) => [d.file, d]));
    assert.equal(byName["szlak.svg"].width, stages.length * core.STAGE_TILE.width);
    for (const a of SAMPLE_AGENTS) assert.ok(byName[`agent-${a.role}.svg`], a.role);
    for (const file of ["cache.svg", "cache-waski.svg"]) for (const m of SAMPLE_CACHE) assert.ok(byName[file].svg.includes(`o-${m.name}"`), `${file}: ${m.name}`);
  });
});

describe("makiety: files in the repo", () => {
  test("the committed drawings are up to date with the generator", () => {
    for (const d of drawings) assert.equal(readFileSync(join(ROOT_DIR, DRAWINGS, d.file), "utf8"), d.svg, `${d.file} is stale; run node site/narzedzia/makiety.mjs`);
  });

  test("the committed site/dane/makiety.json is up to date with the generator", () => {
    const onDisk = readFileSync(join(ROOT_DIR, OUTPUT), "utf8");
    assert.equal(onDisk, JSON.stringify(makiety, null, 2) + "\n", `${OUTPUT} is stale; run node site/narzedzia/makiety.mjs`);
  });

  test("the ROOT block of site/css/film.css equals core ROOT exactly", () => {
    const css = readFileSync(join(ROOT_DIR, "site", "css", "film.css"), "utf8");
    const block = css.match(/:root\s*\{([^}]*)\}/)?.[1];
    assert.ok(block, ":root block not found in film.css");
    const keys = Object.keys(ROOT);
    assert.equal(keys.length, 12);
    for (const key of keys) {
      const hex = block.match(new RegExp(`(?:^|[\\s;{])--${key}:\\s*(#[0-9a-fA-F]{6})\\b`))?.[1];
      assert.equal(hex?.toLowerCase(), ROOT[key].toLowerCase(), `--${key}`);
    }
  });
});
