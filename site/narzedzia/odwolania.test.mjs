// Every local file a page or a style points at exists in site/, and nothing of the page lies there unused:
// a missing picture turns this red before the workflow publishes, instead of a 404 on the live site.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_URL = "https://nowilus.github.io/relai/";
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;
const slashes = (path) => path.replaceAll("\\", "/");
const read = (name) => readFileSync(join(SITE, name), "utf8");
const list = (folder) => readdirSync(join(SITE, folder), { recursive: true }).map((name) => slashes(`${folder}/${name}`)).filter((name) => statSync(join(SITE, name)).isFile());

/** Local references of a page, a style or a script, without the query and the fragment. */
export function references(text) {
  const visible = text.replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, "$1$2");
  const found = [
    ...[...visible.matchAll(/\s(?:src|href|poster)\s*=\s*"([^"]*)"/gi)].map((m) => m[1]),
    ...[...visible.matchAll(/\ssrcset\s*=\s*"([^"]*)"/gi)].flatMap((m) => m[1].split(",").map((one) => one.trim().split(/\s+/)[0])),
    ...[...visible.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi)].map((m) => m[2]),
    ...[...visible.matchAll(/^import .* from "(\.[^"]+)";/gm)].map((m) => m[1]),
    // the picture of a shared link has to be a whole address, and it is ours
    ...[...visible.matchAll(/content="(https:\/\/nowilus\.github\.io\/relai\/grafika\/[^"]+)"/g)].map((m) => m[1]),
  ].map((one) => one.replaceAll("&amp;", "&").trim());
  const local = found.filter((one) => one.startsWith(PUBLIC_URL) || (one && !EXTERNAL.test(one)));
  return [...new Set(local.map((one) => one.replace(/[?#].*$/, "")).filter(Boolean))];
}

/** Path of a reference inside site/; a folder means its index.html. */
function target(from, reference) {
  const path = reference.startsWith(PUBLIC_URL) ? join(SITE, reference.slice(PUBLIC_URL.length)) : resolve(dirname(join(SITE, from)), decodeURI(reference));
  return slashes(relative(SITE, existsSync(path) && statSync(path).isDirectory() ? join(path, "index.html") : path));
}
const missing = (from, text) => references(text).filter((one) => !existsSync(join(SITE, target(from, one))));

const PAGES = ["index.html", "pl/index.html", "biurko/index.html", "pl/biurko/index.html", "wideo/index.html", "pl/wideo/index.html"];

/** Pages, then the styles and scripts they load, then what those load. */
function reached() {
  const seen = new Set();
  const queue = [...PAGES];
  while (queue.length) {
    const name = queue.shift();
    if (seen.has(name)) continue;
    seen.add(name);
    if (/\.(html|css|js)$/.test(name)) queue.push(...references(read(name)).map((one) => target(name, one)));
  }
  return seen;
}

describe("local references", () => {
  for (const name of [...PAGES, ...list("css"), ...list("js").filter((n) => !n.endsWith(".test.mjs"))]) {
    test(`${name}: no missing file`, () => assert.deepEqual(missing(name, read(name)), []));
  }
  test("positive control: a planted gap is found in a page and in a style", () => {
    assert.deepEqual(missing("pl/index.html", '<img src="../grafika/nie-ma.svg"><img src="../grafika/logo.svg">'), ["../grafika/nie-ma.svg"]);
    assert.deepEqual(missing("css/okno.css", "a{background:url(../grafika/nie-ma.webp)}"), ["../grafika/nie-ma.webp"]);
  });
  test("the collector reads srcset, url(), imports and the picture of a shared link, and skips the rest", () => {
    const html = `<img src="a.svg?v=1#x" srcset="b.jpg 1x, c.jpg 2x"><p style="background:url('d.png')"></p><a href="https://x.org/e.svg"></a><a href="#k"></a><meta content="${PUBLIC_URL}grafika/p.jpg"><script src="f.js"></script><script>const t = '<img src="g.svg">';</script>
import { x } from "./h.js";
`;
    assert.deepEqual(references(html).sort(), ["./h.js", "a.svg", "b.jpg", "c.jpg", "d.png", "f.js", `${PUBLIC_URL}grafika/p.jpg`]);
  });
  test("nothing lies in css/, js/, fonty/ and grafika/ that no page reaches", () => {
    const used = reached();
    const files = ["css", "js", "fonty", "grafika"].flatMap(list).filter((name) => !/\.test\.mjs$|\.md$|-OFL\.txt$/.test(name));
    assert.deepEqual(files.filter((name) => !used.has(name)), []);
  });
});

test("one font for the site: Nunito, and none of the old ones in a page or a style", () => {
  // built from parts, so the search for the old names in site/ stays empty
  const old = new RegExp(["kal" + "am", "han" + "ken", "frau" + "nces"].join("|"), "i");
  for (const name of [...PAGES, ...list("css")]) assert.doesNotMatch(read(name), old, name);
  assert.match("font-family: " + "Kal" + "am", old);
});
