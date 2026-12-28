// Builds the page of RelAI in both languages: words from tresc/, versions from dane/fakty.json, sizes of the drawings
// from dane/okno.json, sections from sekcje.mjs. The old address of the desk (biurko/) leads to the page.
// Run: node site/narzedzia/zbuduj.mjs (after fakty.mjs and makiety.mjs). A second run changes nothing.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PLUGINY, zbudujKomendy } from "../js/konfigurator.js";
import { body } from "./sekcje.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = resolve(HERE, "..", "..");
export const LANGUAGES = Object.freeze(["en", "pl"]);
/** The one public address of the site (GitHub Pages); canonical, hreflang and the preview need it whole. */
export const PUBLIC_URL = "https://nowilus.github.io/relai/";
const FOLDERS = Object.freeze({ en: "", pl: "pl/" });
const BASES = Object.freeze({ en: "", pl: "../" });
/** Ticked in the form at the start. */
export const READY = Object.freeze(["relai", "panel", "postep", "cache"]);
const STYLES = Object.freeze(["podstawa", "okno", "sekcje"]);
const PREVIEW = Object.freeze({ width: 1200, height: 630 });
/** Without scripts every tab and every stage stands open, and the controls that need a script are gone. */
const WITHOUT_SCRIPT = ".karta[hidden],.punkty[hidden]{display:block!important}.panel{height:auto;-webkit-mask:none;mask:none;max-height:none}.szczegoly{display:block}.wybor fieldset,.zachety,.kopiuj,.telefon,.tu,.zakladki{display:none!important}.lista button{pointer-events:none}";

const fail = (message) => new Error(`zbuduj: ${message}`);

function readJson(root, name) {
  const path = join(root, name);
  if (!existsSync(path)) throw fail(`missing file ${name}`);
  try { return JSON.parse(readFileSync(path, "utf8")); } catch (error) { throw fail(`${name} is not JSON: ${error.message}`); }
}

/** Width and height of a webp with transparency (VP8X), from its header. */
export function webpSize(bytes, name = "webp") {
  if (bytes.toString("latin1", 8, 16) !== "WEBPVP8X") throw fail(`${name} is not a webp with transparency (VP8X)`);
  return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 };
}

const addresses = `<link rel="alternate" hreflang="en" href="${PUBLIC_URL}"><link rel="alternate" hreflang="pl" href="${PUBLIC_URL}pl/"><link rel="alternate" hreflang="x-default" href="${PUBLIC_URL}">`;

function head(lang, t) {
  const base = BASES[lang];
  const url = PUBLIC_URL + FOLDERS[lang];
  const title = t.title.replaceAll('"', "&quot;");
  const description = t.description.replaceAll('"', "&quot;");
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t.title}</title><meta name="description" content="${description}">
<meta name="theme-color" content="#090b11"><meta name="color-scheme" content="dark">
<link rel="canonical" href="${url}">${addresses}
<meta property="og:type" content="website"><meta property="og:site_name" content="RelAI"><meta property="og:locale" content="${lang === "pl" ? "pl_PL" : "en_US"}">
<meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:image" content="${PUBLIC_URL}grafika/podglad-${lang}.jpg"><meta property="og:image:width" content="${PREVIEW.width}"><meta property="og:image:height" content="${PREVIEW.height}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}grafika/logo-maly.svg" type="image/svg+xml">
<link rel="preload" href="${base}fonty/nunito.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${base}grafika/strona/wstega.avif" as="image" type="image/avif">
${STYLES.map((name) => `<link rel="stylesheet" href="${base}css/${name}.css">`).join("")}
<noscript><style>${WITHOUT_SCRIPT}</style></noscript>`;
}

/** Pure: words, facts and sizes in, one page out. */
export function buildPage({ lang, words, version, windowSize, artSize }) {
  const other = lang === "pl" ? "en" : "pl";
  const context = {
    lang, other, version, windowSize, artSize, t: words, base: BASES[lang], otherHref: lang === "pl" ? "../" : "pl/",
    mods: Object.values(PLUGINY),
    commands: { ready: READY, keys: Object.fromEntries(Object.entries(PLUGINY).map(([key, plugin]) => [plugin, key])), start: zbudujKomendy({ tryb: "instaluje", narzedzie: "claude", skladniki: READY }, lang) },
  };
  const html = `<!doctype html>
<html lang="${lang}"><head>${head(lang, words)}</head>
<body>
${body(context)}
<script type="module" src="${BASES[lang]}js/strona.js"></script></body></html>
`;
  const hole = html.match(/>undefined<|"undefined"|\[object Object\]|\bNaN\b/);
  if (hole) throw fail(`the ${lang} page has a hole: ${html.slice(Math.max(0, hole.index - 80), hole.index + 20)}`);
  return html;
}

/** The desk stood under biurko/ until 2026-12-28: its links still lead somewhere. */
export function buildRedirect(lang) {
  const [target, title, text] = { en: ["../", "RelAI", "This page has moved. Go to the RelAI website"], pl: ["../", "RelAI", "Ta strona ma nowy adres. Przejdź na stronę RelAI"] }[lang];
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${PUBLIC_URL}${FOLDERS[lang]}"><meta name="color-scheme" content="dark"></head>
<body><p><a href="${target}">${text}</a></p></body></html>
`;
}

export function buildPages(root = DEFAULT_ROOT) {
  const sizes = readJson(root, "site/dane/okno.json");
  const version = readJson(root, "site/dane/fakty.json").wersje?.relai;
  if (!version) throw fail("site/dane/fakty.json has no version of relai");
  const windowSize = (file) => sizes[file] ?? (() => { throw fail(`site/dane/okno.json has no ${file}`); })();
  const artSize = (name) => webpSize(readFileSync(join(root, "site", "grafika", "strona", `${name}.webp`)), name);
  return Object.fromEntries(LANGUAGES.flatMap((lang) => [
    [`site/${FOLDERS[lang]}index.html`, buildPage({ lang, version, windowSize, artSize, words: readJson(root, `site/tresc/${lang}.json`) })],
    [`site/${FOLDERS[lang]}biurko/index.html`, buildRedirect(lang)],
  ]));
}

/** Writes only when the bytes differ; says which it was. */
export function writeIfChanged(path, content) {
  const bytes = Buffer.from(content);
  if (existsSync(path) && readFileSync(path).equals(bytes)) return "bez zmian";
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, bytes);
  return "zapisano";
}

export function main(root = DEFAULT_ROOT) {
  try {
    for (const [name, content] of Object.entries(buildPages(root))) console.log(`${writeIfChanged(join(root, name), content)} ${name}`);
    return 0;
  } catch (error) {
    console.error(error.message);
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main();
