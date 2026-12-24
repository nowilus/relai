'use strict';

// Szablon planow HTML (NOWY_WYGLAD E3): builder osadza pismo i tylko uzyte rysunki, konczy kodem 1 przy luce,
// a ponowny przebieg niczego nie zmienia. Nazwy rysunkow i klasy z dokumentow istnieja w plikach.
// Kazda kontrola nazw ma druga strone: podlozona zla nazwa musi zostac zgloszona (zasada 3).

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const TEMPLATES = path.resolve(__dirname, '..', '..', 'templates');
const HTML_PLAN = path.join(TEMPLATES, 'HTML_PLAN');
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const symbolNames = (html) => [...html.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]);
const DRAWINGS = new Set(symbolNames(read(HTML_PLAN, 'rysunki.html')));

function build(t, html) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-html-plan-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const plan = path.join(dir, 'PLAN.html');
  fs.writeFileSync(plan, html);
  const run = () => spawnSync(process.execPath, [path.join(HTML_PLAN, 'zbuduj.js'), plan], { encoding: 'utf8' });
  return { plan, run, text: () => fs.readFileSync(plan, 'utf8') };
}
const page = (body) => `<style>/*{{FONTY}}*/</style>\n<!--{{RYSUNKI}}-->\n${body}\n`;

test('zbuduj.js embeds the font and only the drawings the plan uses', (t) => {
  const p = build(t, page('<svg><use href="#r-mapa"/></svg> cena $& i $1, zażółć'));
  const r = p.run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal((p.text().match(/@font-face/g) ?? []).length, 1);
  assert.deepEqual(symbolNames(p.text()), ['r-mapa']);
  assert.ok(p.text().includes('cena $& i $1, zażółć'));
});

test('a second run changes nothing; a drawing used later is the only one added', (t) => {
  const p = build(t, page('<svg><use href="#r-mapa"/></svg>'));
  p.run();
  const once = p.text();
  assert.equal(p.run().status, 0);
  assert.equal(p.text(), once);
  fs.writeFileSync(p.plan, once + '<svg><use href="#r-lupa"/></svg>\n');
  assert.equal(p.run().status, 0);
  assert.deepEqual(symbolNames(p.text()).sort(), ['r-lupa', 'r-mapa']);
});

test('an unknown drawing ends with code 1 and builds after the name is fixed', (t) => {
  const p = build(t, page('<svg><use href="#r-mapaa"/></svg>'));
  const r = p.run();
  assert.equal(r.status, 1);
  assert.match(r.stdout, /r-mapaa/);
  fs.writeFileSync(p.plan, p.text().replace('#r-mapaa', '#r-mapa'));
  assert.equal(p.run().status, 0);
  assert.deepEqual(symbolNames(p.text()), ['r-mapa']);
});

test('optional markers go silently, a required one left ends with code 1, a missing file with 2', (t) => {
  const p = build(t, page('<!--{{SZLAK_ETAPOW}}-->\n<script>/*{{SKRYPT_SYMULATORA}}*/</script>'));
  assert.equal(p.run().status, 0);
  assert.ok(!p.text().includes('{{'));
  const q = build(t, page('{{SEKCJA_3}}'));
  const r = q.run();
  assert.equal(r.status, 1);
  assert.match(r.stdout, /SEKCJA_3/);
  assert.equal(spawnSync(process.execPath, [path.join(HTML_PLAN, 'zbuduj.js'), q.plan + '.nie']).status, 2);
});

test('an id of the plan that shadows a drawing ends with code 1; a plain local id does not', (t) => {
  const p = build(t, page('<table><tr id="etap-1"></tr></table><svg><use href="#etap-1"/></svg>'));
  const r = p.run();
  assert.equal(r.status, 1);
  assert.match(r.stdout, /id zajete.*etap-1/);
  assert.deepEqual(symbolNames(p.text()), ['etap-1'], 'the drawing is embedded all the same');
  const q = build(t, page('<svg><defs><g id="dom"/></defs><use href="#dom"/></svg><tr data-id="r-mapa">'));
  assert.equal(q.run().status, 0);
});

test('a link to a place that does not exist ends with code 1', (t) => {
  const p = build(t, page('<a href="#e1">E1</a> <a href="#e2">E2</a> <table><tr id="e1"></tr></table>'));
  const r = p.run();
  assert.equal(r.status, 1);
  assert.match(r.stdout, /donikad: #e2\n/);
});

test('an incomplete copy of the template ends with code 2 and leaves the plan untouched', (t) => {
  const p = build(t, page('<svg><use href="#r-mapa"/></svg>'));
  const before = p.text();
  const dir = path.dirname(p.plan);
  fs.copyFileSync(path.join(HTML_PLAN, 'zbuduj.js'), path.join(dir, 'zbuduj.js'));
  fs.mkdirSync(path.join(dir, 'fonty'));
  const run = () => spawnSync(process.execPath, [path.join(dir, 'zbuduj.js'), p.plan], { encoding: 'utf8' });
  const r = run();
  assert.equal(r.status, 2);
  assert.match(r.stderr, /rysunki\.html.*nunito\.woff2/);
  assert.equal(p.text(), before);
});

const unknownDrawings = (html) => [...new Set([...html.matchAll(/href="#((?:r|etap)-[a-z0-9]+|kamien)"/g)].map((m) => m[1]))].filter((n) => !DRAWINGS.has(n));

test('every drawing named by the template, the components and the specification exists', () => {
  const spec = read(TEMPLATES, 'SPEC_PLAN_HTML.md');
  assert.deepEqual(unknownDrawings(read(HTML_PLAN, 'szablon.html') + read(HTML_PLAN, 'komponenty.html') + spec), []);
  const list = spec.slice(spec.indexOf('| Do czego | Nazwy |'), spec.indexOf('Obręcz wokół rysunku'));
  const named = [...list.matchAll(/`([a-z]+)`/g)].map((m) => 'r-' + m[1]).sort();
  assert.deepEqual(named, [...DRAWINGS].filter((n) => n.startsWith('r-')).sort());
  assert.deepEqual(unknownDrawings('<use href="#r-smok"/>'), ['r-smok'], 'negative control');
});

function classesWithoutRule(html, css) {
  const used = new Set([...html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/\bclass="([^"$]+)"/g)].flatMap((m) => m[1].split(/\s+/)));
  return [...used].filter((c) => !new RegExp('\\.' + c + '(?![\\w-])').test(css));
}

test('every class of the components has a rule in the template', () => {
  const css = read(HTML_PLAN, 'szablon.html').match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.deepEqual(classesWithoutRule(read(HTML_PLAN, 'komponenty.html'), css), []);
  assert.deepEqual(classesWithoutRule('<p class="lead smok">', css), ['smok'], 'negative control');
});
