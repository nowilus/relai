// The product window of the film is drawn by the product's own code, at the commit of the anchor. The drawings are made again
// here in a worktree of that commit and compared by their sums; a changed figure of the day must give another picture.
// Run after `npm run przygotuj` (the drawings are outside git).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DZIEN, FAKTY } from '../src/dane/dzien.mjs';
import { SPIS, dzien, narysuj, narzedzia } from '../skrypty/dzien.mjs';
import { readAnchor, worktreeAt } from '../skrypty/kotwica.mjs';
import { OUT as MANIFEST, fromRepo, manifest, wejscie } from '../skrypty/manifest.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const sha = (tekst) => createHash('sha256').update(tekst).digest('hex');
const zapisany = JSON.parse(readFileSync(SPIS, 'utf8'));
let drzewo;
before(() => { drzewo = worktreeAt(readAnchor()); });
after(() => drzewo?.remove());

test('the list of the window is what the anchor\'s own code draws now, picture by picture', async (t) => {
  const { lista, json } = await dzien(drzewo.root);
  assert.deepEqual(json, zapisany);
  assert.ok(lista.length > 30, `only ${lista.length} drawings`);
  t.diagnostic(`${lista.length} drawings of the window equal to core/panel at the anchor`);
});

test('the chat and the drawings speak of one day: the day in the tree is the anchor\'s', async () => {
  const n = await narzedzia(drzewo.root);
  assert.deepEqual({ DZIEN, FAKTY }, { DZIEN: n.DZIEN, FAKTY: n.FAKTY });
});

test('"Teraz" names the limit with the least left, as the panel does', async () => {
  const n = await narzedzia(drzewo.root);
  const inny = (dane, nazwa) => ({ ...dane, MEASURES: dane.MEASURES.map((m) => (m.name === nazwa ? { ...m, left: m.left - 0.01 } : m)) });
  const zmienia = (dane, nazwa) => narysuj(n, 'pl', 'now', dane).svg !== narysuj(n, 'pl', 'now', inny(dane, nazwa)).svg;
  // in the morning the week has less left, near the evening the five hours
  assert.deepEqual([zmienia(n.DZIEN.rano, 'week'), zmienia(n.DZIEN.rano, 'five')], [true, false]);
  assert.deepEqual([zmienia(n.DZIEN.limit, 'week'), zmienia(n.DZIEN.limit, 'five')], [false, true]);
});

test('the drawings on disk are those of the list', () => {
  for (const [jezyk, rysunki] of Object.entries(zapisany.rysunki)) {
    for (const [nazwa, { sha256 }] of Object.entries(rysunki)) assert.equal(sha(readFileSync(resolve(HERE, `../public/okno/${jezyk}/${nazwa}.svg`), 'utf8')), sha256, `${jezyk}/${nazwa}`);
  }
});

test('a changed figure of the day gives another picture: bars, "Teraz" and "Koszty"', async () => {
  const n = await narzedzia(drzewo.root);
  const dane = n.DZIEN.praca;
  const inne = { ...dane, MEASURES: dane.MEASURES.map((m) => (m.name === 'five' ? { ...m, value: '20 %' } : m)), COSTS: { ...dane.COSTS, session: 1.85 } };
  for (const co of ['paski', 'now', 'costs']) {
    assert.equal(narysuj(n, 'pl', co, dane).svg, narysuj(n, 'pl', co, dane).svg, `${co}: the same data, the same picture`);
    assert.notEqual(narysuj(n, 'pl', co, dane).svg, narysuj(n, 'pl', co, inne).svg, `${co}: other data, another picture`);
  }
});

test('"Koszty" draws the limits of the same moment as the bars, not figures of its own', async () => {
  const n = await narzedzia(drzewo.root);
  const dane = n.DZIEN.zwroty;
  for (const nazwa of ['five', 'week']) {
    const inne = { ...dane, MEASURES: dane.MEASURES.map((m) => (m.name === nazwa ? { ...m, left: m.left - 0.1 } : m)) };
    assert.notEqual(narysuj(n, 'pl', 'costs', dane).svg, narysuj(n, 'pl', 'costs', inne).svg, nazwa);
  }
});

test('the facts about RelAI are counted from the anchor, and a changed source changes or stops them', async () => {
  assert.deepEqual(await fromRepo(drzewo.root), JSON.parse(readFileSync(MANIFEST, 'utf8')));
  const we = await wejscie(drzewo.root);
  assert.equal(manifest({ ...we, plugin: '{"version":"9.9.9"}' }).wersja.wartosc, '9.9.9');
  assert.throws(() => manifest({ ...we, commands: [...we.commands, 'relai-nowa'] }), /missing relai-nowa/);
  assert.throws(() => manifest({ ...we, adapters: [...we.adapters, 'inny'] }), /without a tool name: inny/);
});

test('the film\'s own list of commands and tabs is the panel\'s', async () => {
  const we = await wejscie(drzewo.root);
  assert.deepEqual([...zapisany.komendy].sort(), [...we.commands].sort());
  const tabs = /export const TABS = (\[.*\]) as const/.exec(readFileSync(join(drzewo.root, 'panel/hooks/pane-parts.tsx'), 'utf8'));
  assert.ok(tabs, 'TABS found in pane-parts.tsx');
  assert.deepEqual(zapisany.zakladki, [...tabs[1].matchAll(/pl\('([^']+)'\)/g)].map((m) => m[1]));
});
