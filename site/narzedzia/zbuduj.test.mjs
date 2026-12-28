// The built pages: whole, true to their sources, the same in both languages, and readable without scripts.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PLUGINY, zbudujKomendy } from "../js/konfigurator.js";
import { buildPage, buildPages, buildRedirect, PUBLIC_URL, READY, webpSize, writeIfChanged } from "./zbuduj.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (name) => readFileSync(join(ROOT, name), "utf8").replaceAll("\r\n", "\n");
const words = { en: JSON.parse(read("site/tresc/en.json")), pl: JSON.parse(read("site/tresc/pl.json")) };
const pages = buildPages(ROOT);
const page = { en: pages["site/index.html"], pl: pages["site/pl/index.html"] };
const marketplace = JSON.parse(read(".claude-plugin/marketplace.json")).plugins;
const all = (html, pattern) => [...html.matchAll(pattern)].map((m) => m[1]);

/** Shape of the words without the words: the same keys and the same lengths of lists. */
function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
  return typeof value;
}
function texts(value) {
  if (typeof value === "string") return [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(texts) : [];
}

describe("words", () => {
  test("both languages have the same keys and lists of the same length", () => assert.deepEqual(shape(words.en), shape(words.pl)));
  test("no text is empty", () => { for (const lang of ["en", "pl"]) assert.ok(texts(words[lang]).every((t) => t.trim())); });
  test("the name is always RelAI", () => {
    // commands, folders and addresses are written small on purpose
    for (const lang of ["en", "pl"]) assert.deepEqual(texts(words[lang]).filter((t) => /\b(?:Relai|RELAI|RelAi)\b/.test(t)), []);
  });
  test("every mod of the marketplace has a name and a sentence, and no other mod has", () => {
    const mods = marketplace.map((p) => p.name).filter((name) => name !== "relai").sort();
    for (const lang of ["en", "pl"]) assert.deepEqual(Object.keys(words[lang].mods.all).sort(), mods);
    assert.deepEqual(Object.values(PLUGINY).sort(), mods);
  });
});

describe("saved pages", () => {
  for (const [name, html] of Object.entries(pages)) test(`${name} is what the tool builds today`, () => assert.equal(read(name), html));
  test("the version in the footer is the one of the marketplace", () => {
    const { version } = marketplace.find((p) => p.name === "relai");
    for (const lang of ["en", "pl"]) assert.ok(page[lang].includes(`${words[lang].foot.version} ${version}.`));
  });
  test("a second write of the same bytes changes nothing", () => {
    const dir = mkdtempSync(join(tmpdir(), "relai-zbuduj-"));
    try {
      const path = join(dir, "a", "b.html");
      assert.deepEqual([writeIfChanged(path, "x"), writeIfChanged(path, "x"), writeIfChanged(path, "y")], ["zapisano", "bez zmian", "zapisano"]);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe("page", () => {
  for (const lang of ["en", "pl"]) {
    const html = page[lang];
    const ids = all(html, /\sid="([^"]+)"/g);
    test(`${lang}: ids are unique and every anchor, label and control finds its own`, () => {
      assert.equal(new Set(ids).size, ids.length);
      const pointed = [...all(html, /href="#([^"]+)"/g), ...all(html, /aria-controls="([^"]+)"/g), ...all(html, /aria-labelledby="([^"]+)"/g), ...all(html, /popovertarget="([^"]+)"/g)];
      assert.ok(pointed.length > 20);
      assert.deepEqual(pointed.filter((id) => !ids.includes(id)), []);
    });
    test(`${lang}: language, canonical and the addresses of both languages`, () => {
      const own = lang === "pl" ? `${PUBLIC_URL}pl/` : PUBLIC_URL;
      assert.match(html, new RegExp(`<html lang="${lang}">`));
      assert.ok(html.includes(`<link rel="canonical" href="${own}">`));
      assert.deepEqual([...html.matchAll(/hreflang="([\w-]+)" href="(https[^"]+)"/g)].map((m) => [m[1], m[2]]), [["en", PUBLIC_URL], ["pl", `${PUBLIC_URL}pl/`], ["x-default", PUBLIC_URL]]);
      assert.ok(html.includes(`content="${PUBLIC_URL}grafika/podglad-${lang}.jpg"`));
      assert.match(html, lang === "pl" ? /href="\.\.\/" [^>]*data-jezyk="en"/ : /href="pl\/" [^>]*data-jezyk="pl"/);
    });
    test(`${lang}: one h1, no jump between heading levels, every picture has an alt and a size`, () => {
      const levels = all(html, /<h([1-6])/g).map(Number);
      assert.equal(levels.filter((l) => l === 1).length, 1);
      levels.reduce((before, now) => { assert.ok(now <= before + 1, `h${before} then h${now}`); return now; }, 0);
      const images = html.match(/<img [^>]*>/g);
      assert.ok(images.length > 30);
      assert.deepEqual(images.filter((i) => !/ alt="/.test(i) || !/ width="\d+" height="\d+"/.test(i)), []);
    });
    test(`${lang}: without scripts the whole text and the commands are there`, () => {
      const plain = html.replace(/<script[\s\S]*?<\/script>/g, "");
      const w = words[lang];
      const needed = [w.h1, w.lead, ...w.window.reply, ...w.memory.pairs.flat().filter((t) => t.includes(" ")), ...w.plan.stages.flatMap((s) => [s.name, s.note, ...s.checks]), ...Object.values(w.mods.all).flatMap((m) => [m.name, m.note]), ...w.setup.steps, ...w.questions.list.flat()];
      assert.deepEqual(needed.filter((t) => !plain.includes(t)), []);
      const code = plain.match(/<code data-komendy>([\s\S]*?)<\/code>/)[1].replace(/<\/span><\/span><span><span>/g, "\n").replace(/<[^>]+>/g, "");
      assert.deepEqual(code.split("\n"), [...zbudujKomendy({ tryb: "instaluje", narzedzie: "claude", skladniki: READY }, lang).linie]);
      assert.match(html, /<noscript><style>[^<]*\.karta\[hidden\][^<]*display:block!important/);
    });
    test(`${lang}: the form offers RelAI and every mod, the four of the start ticked`, () => {
      const boxes = [...html.matchAll(/name="skladnik" value="(\w+)"( checked)?/g)];
      assert.deepEqual(boxes.map((m) => m[1]), ["relai", ...Object.keys(PLUGINY)]);
      assert.deepEqual(boxes.filter((m) => m[2]).map((m) => m[1]), [...READY]);
    });
  }
  test("every tag is well made: a straight quotation mark inside a text for an attribute would cut it", () => {
    const good = /^<\/?[a-z][\w-]*(?:\s+[\w:-]+(?:="[^"<>]*")?)*\s*\/?>$/i;
    const broken = (html) => (html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, "").match(/<\/?[a-z][^>]*>/gi) ?? []).filter((tag) => !good.test(tag));
    for (const html of Object.values(pages)) assert.deepEqual(broken(html), []);
    assert.equal(broken('<img alt="a "map" of">').length, 1, "positive control");
  });
  test("a missing word stops the build instead of printing undefined", () => {
    const broken = { ...words.pl, plan: { ...words.pl.plan, h2: undefined } };
    const size = () => ({ width: 1, height: 1 });
    const build = (w) => buildPage({ lang: "pl", words: w, version: "1.0.0", windowSize: size, artSize: size });
    assert.throws(() => build(broken), /has a hole/);
    assert.doesNotThrow(() => build(words.pl));
  });
  test("size of a webp comes from its header", () => {
    const { width, height } = webpSize(readFileSync(join(ROOT, "site/grafika/strona/plan.webp")));
    assert.ok(width > 400 && height > 200);
    assert.throws(() => webpSize(Buffer.alloc(40), "x"), /x is not a webp/);
  });
});

test("the old address of the desk leads to the page of its language, without scripts", () => {
  for (const [lang, own] of [["en", PUBLIC_URL], ["pl", `${PUBLIC_URL}pl/`]]) {
    const html = buildRedirect(lang);
    assert.match(html, /http-equiv="refresh" content="0; url=\.\.\/"/);
    assert.match(html, /<a href="\.\.\/">/);
    assert.ok(html.includes(`<link rel="canonical" href="${own}">`) && html.includes('content="noindex"'));
  }
});
