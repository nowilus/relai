'use strict';

// Nowsza lista modeli z pluginu obok kopii projektu (3.11.1, plan TESTY_I_SPOJNOSC E13, luka M2).
// Kopia projektu jest trwala: hook jej nie nadpisuje (ryzyko M2 rejestru). Zeby projekt sprzed
// wydania dowiedzial sie o nowych modelach, hook kladzie liste pluginu OBOK, pod osobna nazwa,
// i tylko wtedy, gdy jest nowsza; roznice pokazuja /relai-update i /relai-models.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const core = require('../session-signals.js');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const NAZWA = 'MODELE-test.md';
const OBOK = 'Z-PLUGINU-MODELE-test.md';

// Katalogi tymczasowe sprzatane po przebiegu — test nie zostawia sladu w %TEMP%.
const TMP = [];
test.after(() => { for (const d of TMP) fs.rmSync(d, { recursive: true, force: true }); });

function lista(data, wersja) {
  return ['```', 'list-date: ' + data, 'tool: test', '',
    'strong: Opus ' + wersja + ' | alias: opus | id: claude-opus-' + wersja.replace('.', '-') + ' | family: claude | source: page',
    '```', ''].join('\n');
}

// Projekt z kopia listy (null = bez kopii) i lista pluginu poza projektem.
function uklad(trescKopii, trescPluginu) {
  const baza = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-e13-lista-'));
  TMP.push(baza);
  const cwd = path.join(baza, 'projekt');
  const relai = path.join(cwd, '.claude', 'relai');
  fs.mkdirSync(relai, { recursive: true });
  const zrodlo = path.join(baza, 'MODELE.md');
  fs.writeFileSync(zrodlo, trescPluginu);
  if (trescKopii !== null) fs.writeFileSync(path.join(relai, NAZWA), trescKopii);
  return {
    zrodlo,
    kopia: path.join(relai, NAZWA),
    obok: path.join(relai, OBOK),
    pliki: () => fs.readdirSync(relai).sort(),
    start: () => core.provisionModelList(cwd, { zrodlo, nazwa: NAZWA }),
  };
}

test('three branches: an older copy gets the plugin list beside it, the same date and a newer copy get nothing', () => {
  const plugin = lista('2026-12-21', '5.6');
  const galezie = [
    ['older', lista('2026-11-10', '5.5'), true],
    ['same date', lista('2026-12-21', '5.5'), false],
    ['newer', lista('2026-12-22', '5.7'), false],
  ];
  for (const [opis, kopia, czyObok] of galezie) {
    const u = uklad(kopia, plugin);
    const przed = fs.readFileSync(u.kopia);

    const wynik = u.start();

    assert.ok(przed.equals(fs.readFileSync(u.kopia)), opis + ': the project copy stays byte for byte');
    assert.equal(wynik.skopiowany, false, opis);
    assert.deepEqual(u.pliki(), czyObok ? [NAZWA, OBOK] : [NAZWA], opis + ': files in .claude/relai');
    assert.deepEqual(wynik.nowsza, czyObok ? { plik: OBOK, data: '2026-12-21' } : null, opis);
    if (czyObok) assert.equal(fs.readFileSync(u.obok, 'utf8'), plugin, 'the plugin list, unchanged');
  }
});

test('the list in force is still the project copy: its date, not the plugin one', () => {
  const u = uklad(lista('2026-11-10', '5.5'), lista('2026-12-21', '5.6'));
  assert.equal(u.start().data, '2026-11-10');
});

test('a project without a copy takes the plugin list and nothing is laid beside it', () => {
  const u = uklad(null, lista('2026-12-21', '5.6'));
  const wynik = u.start();
  assert.equal(wynik.skopiowany, true);
  assert.equal(wynik.nowsza, null);
  assert.deepEqual(u.pliki(), [NAZWA]);
});

test('after the person takes the new list the next start removes the file laid beside it', () => {
  const u = uklad(lista('2026-11-10', '5.5'), lista('2026-12-21', '5.6'));
  u.start();
  assert.ok(fs.existsSync(u.obok), 'positive control: the file was there');
  fs.copyFileSync(u.obok, u.kopia); // „tak” w /relai-update
  assert.equal(u.start().nowsza, null);
  assert.deepEqual(u.pliki(), [NAZWA]);
});

test('after a "no" the next start keeps the copy and refreshes the file beside it to the installed plugin', () => {
  const u = uklad(lista('2026-11-10', '5.5'), lista('2026-12-21', '5.6'));
  u.start();
  const przed = fs.readFileSync(u.kopia);
  fs.writeFileSync(u.zrodlo, lista('2027-01-15', '5.7'));
  assert.deepEqual(u.start().nowsza, { plik: OBOK, data: '2027-01-15' });
  assert.ok(przed.equals(fs.readFileSync(u.kopia)));
  assert.equal(fs.readFileSync(u.obok, 'utf8'), lista('2027-01-15', '5.7'));
});

test('an unreadable date on either side is silence, never a guess', () => {
  const bezDaty = lista('kiedys', '5.5');
  for (const [opis, kopia, plugin] of [
    ['copy', bezDaty, lista('2026-12-21', '5.6')],
    ['plugin', lista('2026-11-10', '5.5'), bezDaty],
  ]) {
    const u = uklad(kopia, plugin);
    assert.equal(u.start().nowsza, null, opis);
    assert.deepEqual(u.pliki(), [NAZWA], opis);
  }
});

test('a failed write beside the copy does not take away the sentence about the list', () => {
  const u = uklad(lista('2026-11-10', '5.5'), lista('2026-12-21', '5.6'));
  fs.mkdirSync(u.obok); // katalog pod nazwa pliku: zapis musi pasc
  const wynik = u.start();
  assert.ok(wynik, 'the list is still reported');
  assert.equal(wynik.data, '2026-11-10');
  assert.equal(wynik.nowsza, null);
});

test('the name beside the copy is not read as a list: it does not match MODELE-*.md', () => {
  assert.equal(typeof core.nazwaListyZPluginu, 'function');
  const nazwa = core.nazwaListyZPluginu('MODELE-claude-code.md');
  assert.equal(nazwa, 'Z-PLUGINU-MODELE-claude-code.md');
  assert.ok(!nazwa.startsWith('MODELE-'));
});

test('both commands, and their Codex copies, name the file the hook lays down', () => {
  assert.equal(typeof core.nazwaListyZPluginu, 'function');
  const wzor = core.nazwaListyZPluginu('MODELE-<narzędzie>.md');
  for (const plik of [
    'adapters/claude-code/commands/relai-update.md', 'adapters/codex/skills/relai-update/SKILL.md',
    'adapters/claude-code/commands/relai-models.md', 'adapters/codex/skills/relai-models/SKILL.md',
  ]) {
    const txt = fs.readFileSync(path.join(ROOT, plik), 'utf8');
    assert.ok(txt.includes('.claude/relai/' + wzor), plik + ' does not name ' + wzor);
  }
});
