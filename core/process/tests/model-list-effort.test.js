'use strict';

// Lista modeli: pole effort (S3) i data sprawdzenia listy (Aneks E), plan TESTY_I_SPOJNOSC E10.
// Effort: wartosc z listy / brak pola / brzmienie spoza zamknietej listy — trzy galezie naraz.
// Wiek: liczy sie od pozniejszej z dat list-date i checked-date; zla data sprawdzenia nie wycisza.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const core = require('../session-signals.js');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const NAZWA = 'MODELE-test.md';
const DZISIAJ = '2026-12-22';

// Katalogi tymczasowe sprzatane po przebiegu — test nie zostawia sladu w %TEMP%.
const TMP = [];
test.after(() => { for (const d of TMP) fs.rmSync(d, { recursive: true, force: true }); });

const surowy = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const plaski = (rel) => surowy(rel).replace(/\n[>\s]*/g, ' ');
const OBA = (rel) => [rel, rel.replace('adapters/claude-code/skills/', 'adapters/codex/skills/')];

function lista(data, sprawdzona, pole) {
  return ['```', 'list-date: ' + data].concat(sprawdzona === null ? [] : ['checked-date: ' + sprawdzona],
    ['tool: test', '', 'strong: Model A | alias: a | id: a-1 | family: claude' + (pole || '') + ' | source: page', '```', '']).join('\n');
}

function projekt(trescListy, wiersz) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-e10-lista-'));
  TMP.push(cwd);
  fs.mkdirSync(path.join(cwd, 'docs'));
  fs.mkdirSync(path.join(cwd, '.claude', 'relai'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'docs', 'USTAWIENIA.md'),
    '# USTAWIENIA\n\nWersja RelAI: 3.11.1 · zainicjowano: 2026-09-01\n\n| Data | Czego dotyczy | Decyzja |\n|---|---|---|\n'
    + '| 2026-09-01 | Lista modeli | ' + wiersz + ' |\n');
  fs.writeFileSync(path.join(cwd, '.claude', 'relai', NAZWA), trescListy);
  return cwd;
}

function wiek(trescListy, wiersz) {
  const miara = core.wiekListyModeli(projekt(trescListy, wiersz || 'włączona · 30 dni'), { nazwa: NAZWA, dzisiaj: DZISIAJ });
  return { miara, linie: core.wiekListyModeliReport(miara).filter((l) => l.startsWith('[RelAI lista modeli]')) };
}

test('effort: the value from the list, medium without the field, medium for a wording outside the closed list', () => {
  assert.equal(core.effortModelu(lista('2026-12-22', null, ' | effort: high'), 'Model A'), 'high');
  assert.equal(core.effortModelu(lista('2026-12-22', null), 'Model A'), 'medium');
  assert.equal(core.effortModelu(lista('2026-12-22', null, ' | effort: ultra'), 'Model A'), 'medium');
  // Nazwa jest dokladna: pozycja innego modelu nie oddaje swojego poziomu.
  assert.equal(core.effortModelu(lista('2026-12-22', null, ' | effort: high'), 'Model'), 'medium');
});

test('effort in the list the plugin ships: high for Fable 5.2, medium for the other three', () => {
  const txt = surowy('adapters/claude-code/MODELE.md');
  const poziomy = ['Opus 5.6', 'Fable 5.2', 'Sonnet 5.6', 'Haiku 5.5'].map((n) => core.effortModelu(txt, n));
  assert.deepEqual(poziomy, ['medium', 'high', 'medium', 'medium']);
  // Pole stoi przy kazdej pozycji — "medium" wyzej to wartosc z listy, nie brak pola.
  const pozycje = txt.match(/^(?:strong|balanced|cheap):.*$/gm);
  assert.equal(pozycje.length, 4);
  for (const p of pozycje) assert.match(p, / \| effort: (?:low|medium|high|xhigh|max) \| source: /);
  assert.doesNotMatch(txt, /writes architecture and plans on\s+Fable/, 'S2: the withdrawn requirement is gone');
  assert.match(txt.replace(/\s+/g, ' '), /Haiku 5\.5[^.]*test scope/i, 'the Haiku 5.5 annotation');
});

test('a project with the 2026-12-21 list without the field gets the plugin list beside it, its copy untouched', () => {
  const zrodlo = path.join(ROOT, 'adapters', 'claude-code', 'MODELE.md');
  const cwd = projekt(lista('2026-12-21', null), 'włączona');
  const kopia = path.join(cwd, '.claude', 'relai', NAZWA);
  const przed = fs.readFileSync(kopia);

  const wynik = core.provisionModelList(cwd, { zrodlo, nazwa: NAZWA });

  assert.ok(przed.equals(fs.readFileSync(kopia)), 'the project copy stays byte for byte');
  assert.ok(wynik.nowsza, 'the plugin list is newer');
  const obok = fs.readFileSync(path.join(cwd, '.claude', 'relai', wynik.nowsza.plik), 'utf8');
  assert.equal(core.effortModelu(obok, 'Fable 5.2'), 'high');
});

test('a later checked-date alone does not lay the plugin list beside the copy', () => {
  const cwd = projekt(lista('2026-12-21', null), 'włączona');
  const zrodlo = path.join(cwd, 'MODELE.md');
  fs.writeFileSync(zrodlo, lista('2026-12-21', '2026-12-22'));
  assert.equal(core.provisionModelList(cwd, { zrodlo, nazwa: NAZWA }).nowsza, null);
  // Kontrola pozytywna na tym samym projekcie: pozniejsza list-date plik kladzie.
  fs.writeFileSync(zrodlo, lista('2026-12-22', '2026-12-22'));
  assert.equal(core.provisionModelList(cwd, { zrodlo, nazwa: NAZWA }).nowsza.data, '2026-12-22');
});

test('age: counted from the check when it is later, from list-date otherwise', () => {
  // [opis, checked-date, wiek, czy przypomnienie]; list-date zawsze 2026-11-10 (42 dni)
  const galezie = [
    ['no check date', null, 42, true],
    ['checked later', '2026-12-12', 10, false],
    ['checked later, but over the threshold', '2026-11-20', 32, true],
    ['checked before list-date', '2026-10-01', 42, true],
    ['unreadable', 'yesterday', 42, true],
    ['impossible day', '2026-13-45', 42, true],
    ['in the future', '2027-01-10', 42, true],
  ];
  for (const [opis, sprawdzona, dni, mowi] of galezie) {
    const { miara, linie } = wiek(lista('2026-11-10', sprawdzona));
    assert.equal(miara.wiekDni, dni, opis);
    assert.equal(miara.data, '2026-11-10', opis + ': list-date reported unchanged');
    assert.equal(linie.length, mowi ? 1 : 0, opis);
  }
  assert.match(wiek(lista('2026-11-10', '2026-11-20')).linie[0], /z dnia 2026-11-10, sprawdzona 2026-11-20/);
  assert.doesNotMatch(wiek(lista('2026-11-10', null)).linie[0], /sprawdzona/);
});

test('threshold: 30 days when the row names none, the own value of a project stays in force', () => {
  assert.equal(wiek(lista('2026-11-22', null), 'włączona').linie.length, 0, '30 days is not over 30');
  assert.equal(wiek(lista('2026-11-21', null), 'włączona').linie.length, 1, '31 days');
  assert.equal(wiek(lista('2026-12-12', null), 'włączona · 7 dni').linie.length, 1, 'own 7 days');
  const spec = surowy('core/templates/SPEC_USTAWIENIA.md');
  assert.match(spec, /\| `<liczba> dni` \| liczba całkowita \| próg wieku listy; \*\*domyślnie 30 dni\*\* \|/);
  assert.doesNotMatch(spec, /Lista modeli[^\n]*włączona · 7 dni/);
});

test('S3: the stage prompt takes effort from the plan, then from the list, then medium', () => {
  for (const rel of ['core/templates/SPEC_PROMPT_ETAPU.md', ...OBA('adapters/claude-code/skills/relai-planning/stage-prompts.md')]) {
    const t = plaski(rel);
    const plan = t.indexOf('z tabeli etapów planu');
    const zListy = t.indexOf('punkt startowy modelu wykonawczego z listy');
    assert.ok(plan >= 0 && zListy > plan, rel + ': plan first, then the list');
    assert.match(t.slice(zListy, zListy + 260), /pola `effort`[^.]*`medium`/, rel + ': medium without the field');
  }
});

test('/relai-models writes both new fields and moves checked-date after a check without changes', () => {
  for (const rel of ['adapters/claude-code/commands/relai-models.md', 'adapters/codex/skills/relai-models/SKILL.md']) {
    const t = plaski(rel);
    assert.match(t, /\(`alias`, `id`, `family`, `effort`, `source`\)/, rel);
    assert.match(t, /Nic się nie zmieniło[^.]*\. Przestawiasz wyłącznie `checked-date`/, rel);
    assert.doesNotMatch(t, /\*\*kończysz bez zapisu\*\*/, rel + ': the old ending is gone');
  }
});
