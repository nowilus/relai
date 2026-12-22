'use strict';
// TESTY_I_SPOJNOSC E6: prompty etapow i odnog — regula testow w sekcji Weryfikacja, bramka modelu
// po klasie (S7), lektura startowa bez zakazu doczytywania (S8), przyklady z nazwami z listy
// modeli (S13), rytual zamkniecia etapu z check, pelnym zestawem raz i streszczeniem record.
// Stare brzmienia sa doslownie z main @ 1932c8e (czerwien przed zmiana = kontrola pozytywna).
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const SPEC = 'core/templates/SPEC_PROMPT_ETAPU.md';
const ODNOGA = 'core/templates/SPEC_ODNOGA.md';
const LISTA = 'adapters/claude-code/MODELE.md';
const OBA = (rel) => [rel, rel.replace('adapters/claude-code/skills/', 'adapters/codex/skills/')];
const STAGE = ['adapters/claude-code/commands/relai-stage.md', 'adapters/codex/skills/relai-stage/SKILL.md'];

const surowy = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
// Podzial linii z wcieciem i znacznikiem cytatu -> jedna spacja (jak ritual-texts.test.js).
const czytaj = (rel) => surowy(rel).replace(/\n[>\s]*/g, ' ');

// Blok przykladu: od naglowka "## Przyklad" do konca pliku (bloki kodu przykladu).
function przyklady(rel) {
  const t = surowy(rel);
  const i = t.indexOf('\n## Przykład');
  assert.ok(i >= 0, rel + ': brak sekcji przykladu');
  return t.slice(i);
}

// Sekcja "### 8. Weryfikacja" specyfikacji (do naglowka sekcji 9).
function sekcja8() {
  const t = surowy(SPEC);
  const od = t.indexOf('### 8. Weryfikacja');
  const doo = t.indexOf('### 9. Na koniec');
  assert.ok(od >= 0 && doo > od, 'SPEC: sekcje 8 i 9 w tej kolejnosci');
  return t.slice(od, doo).replace(/\n[>\s]*/g, ' ');
}

// Punkty listy kontrolnej Weryfikacji w przykladzie specyfikacji (z wieloliniowymi kontynuacjami).
function punktyWeryfikacjiPrzykladu() {
  const t = przyklady(SPEC);
  const od = t.indexOf('## Weryfikacja');
  const doo = t.indexOf('## Na koniec', od);
  assert.ok(od >= 0 && doo > od, 'przyklad: sekcje Weryfikacja i Na koniec');
  const punkty = [];
  for (const linia of t.slice(od, doo).split('\n')) {
    if (/^- \[[ x]\] /.test(linia)) punkty.push(linia.slice(6));
    else if (punkty.length && /^\s+\S/.test(linia)) punkty[punkty.length - 1] += ' ' + linia.trim();
  }
  return punkty;
}

function listaModeli() {
  const t = surowy(LISTA);
  const data = (/^list-date:\s*(\d{4}-\d{2}-\d{2})\s*$/m.exec(t) || [])[1];
  const nazwy = [];
  for (const m of t.matchAll(/^(strong|balanced|cheap):\s*([^|]+?)\s*\|/gm)) nazwy.push({ klasa: m[1], nazwa: m[2] });
  return { data, nazwy };
}

test('lista modeli czytana z repo: data i cztery nazwy (kontrola instrumentu)', () => {
  const { data, nazwy } = listaModeli();
  assert.equal(data, '2026-12-22');
  assert.deepEqual(nazwy.map((n) => n.nazwa), ['Opus 5.6', 'Fable 5.2', 'Sonnet 5.6', 'Haiku 5.5']);
});

test('S7: bramka modelu po klasie w specyfikacji, odnodze, streszczeniu i karcie startu', () => {
  const nowe = ['słabszej klasy', 'ta sama albo wyższa klasa', '`cheap` < `balanced` < `strong`'];
  const t = czytaj(SPEC);
  for (const s of nowe) assert.ok(t.includes(s), SPEC + ': brak "' + s + '"');
  for (const s of ['Jeśli sesja działa na innym modelu — zatrzymaj', 'klasy **najsilniejszy**']) {
    assert.ok(!t.includes(s), SPEC + ': zostal stary tekst "' + s + '"');
  }
  // Format linii effort zostaje: czyta go mod relai-effort (effort/hooks/judge.ts).
  assert.ok(t.includes('Zalecany poziom `/effort`: `<poziom>`'), SPEC + ': linia effort w bramce');
  const o = czytaj(ODNOGA);
  assert.ok(o.includes('słabszej klasy') && o.includes('ta sama albo wyższa klasa'), ODNOGA + ': bramka po klasie');
  for (const s of ['inny model → zatrzymaj się', 'Jeśli sesja działa na innym modelu — zatrzymaj', 'klasy **najsilniejszy**']) {
    assert.ok(!o.includes(s), ODNOGA + ': zostal stary tekst "' + s + '"');
  }
  for (const rel of OBA('adapters/claude-code/skills/relai-planning/stage-prompts.md')) {
    const s = czytaj(rel);
    assert.ok(s.includes('słabszej klasy') && s.includes('ta sama albo wyższa klasa'), rel + ': bramka po klasie');
    assert.ok(!s.includes('inny model → zatrzymaj się'), rel + ': stare streszczenie bramki');
  }
  for (const rel of STAGE) {
    const s = czytaj(rel);
    for (const n of ['**słabszej klasy niż wymagana**', '**tej samej albo wyższej klasy**']) {
      assert.ok(s.includes(n), rel + ': brak przypadku ' + n);
    }
    assert.ok(!s.includes('**inny niż wymagany**'), rel + ': zostal stary przypadek "inny niz wymagany"');
    // Dowod negatywny (zasada 3): przypadek "spoza listy" i zgoda z panelu maja pierwotne brzmienie.
    assert.ok(s.includes('i **nie blokuje startu** — lista mówi, co jest, a nie kto ma prawo pracować'), rel + ': przypadek spoza listy');
    assert.ok(s.includes('czat **nie pyta drugi raz o ten sam start**'), rel + ': zasada znacznika panelu');
  }
});

test('S8: lektura startowa bez zakazu doczytywania, z kontrola pozytywna nowego zdania', () => {
  const pliki = [SPEC, ODNOGA, ...OBA('adapters/claude-code/skills/relai-planning/stage-prompts.md')];
  for (const rel of pliki) {
    const t = czytaj(rel);
    assert.ok(!t.includes('nic więcej'), rel + ': zostal zakaz "nic wiecej"');
    assert.ok(t.includes('doczytujesz to, czego zadanie wymaga'), rel + ': brak zdania o doczytywaniu');
  }
  // Oba przyklady niosa naglowek bez zakazu i zdanie pod tabela.
  for (const rel of [SPEC, ODNOGA]) {
    const p = przyklady(rel);
    assert.ok(p.includes('## Co przeczytać na start (w tej kolejności)\n'), rel + ': naglowek lektury w przykladzie');
    assert.ok(p.replace(/\n/g, ' ').includes('doczytujesz to, czego zadanie wymaga'), rel + ': zdanie w przykladzie');
  }
});

test('S13: kazda nazwa modelu w przykladach stoi na liscie modeli, data listy zgodna', () => {
  const { data, nazwy } = listaModeli();
  const dozwolone = new Set(nazwy.map((n) => n.nazwa));
  let sprawdzone = 0;
  for (const rel of [SPEC, ODNOGA]) {
    const p = przyklady(rel);
    for (const m of p.matchAll(/\b(Opus|Sonnet|Haiku|Fable)\b(?:\s+\d+(?:\.\d+)?)?/g)) {
      sprawdzone++;
      assert.ok(dozwolone.has(m[0]), rel + ': nazwa spoza listy modeli "' + m[0] + '"');
    }
    const daty = [...p.replace(/\n[>\s]*/g, ' ').matchAll(/lista modeli z dnia `(\d{4}-\d{2}-\d{2})`/g)].map((m) => m[1]);
    assert.ok(daty.length >= 1, rel + ': przyklad bez daty listy');
    for (const d of daty) assert.equal(d, data, rel + ': data listy w przykladzie');
    assert.ok(/klasy \*\*(strong|balanced|cheap)\*\*/.test(p), rel + ': klasa w przykladzie spoza slownika listy');
  }
  // Kontrola instrumentu: wzorzec trafia nazwe bez wersji, ktora lista odrzuca.
  assert.ok(!dozwolone.has(/\b(Opus|Sonnet|Haiku|Fable)\b(?:\s+\d+(?:\.\d+)?)?/.exec('autor: Opus) •')[0]));
  assert.ok(sprawdzone >= 6, 'za malo nazw w przykladach: ' + sprawdzone);
});

test('sekcja 8: trzy reguly autora promptu i regula wykonawcy, D-25 nietkniete', () => {
  const t = sekcja8();
  const nowe = [
    'nazywa rodzaj i sekcje',
    'pełny zestaw jednostkowy, raz, przed commitem',
    'test-scope.js plan --zamkniecie',
    'wymienia sekcje dotknięte zakresem etapu',
    'dowodu zmiany',
    'git diff --stat',
    'sygnał odchylenia',
    'brak mapy',
  ];
  for (const s of nowe) assert.ok(t.includes(s), 'SPEC sekcja 8: brak "' + s + '"');
  // Dowod negatywny: bramka "wszystkie punkty musza przejsc" i punkt katalogu roboczego bez zmian.
  assert.ok(t.includes('nagłówek mówi wprost: **wszystkie punkty muszą przejść**'), 'SPEC sekcja 8: brzmienie D-25');
  assert.ok(t.includes('Punkt mówiący wyłącznie o repozytorium go **nie zastępuje**'), 'SPEC sekcja 8: punkt katalogu roboczego');
});

test('przyklad specyfikacji stosuje reguly sekcji 8: rodzaj i sekcje, pelny zestaw przedostatni', () => {
  const punkty = punktyWeryfikacjiPrzykladu();
  assert.ok(punkty.length >= 6, 'przyklad: za malo punktow Weryfikacji');
  const testy = punkty.filter((p) => /^Testy: /.test(p));
  assert.ok(testy.length >= 1, 'przyklad: brak punktu "Testy: ..."');
  for (const p of testy) {
    assert.ok(/jednostkowe|integracyjne|e2e/.test(p) && /sekcji/.test(p), 'przyklad: punkt testow bez rodzaju i sekcji: ' + p);
    assert.ok(p.includes('record'), 'przyklad: punkt testow bez record: ' + p);
  }
  const przedostatni = punkty[punkty.length - 2];
  assert.ok(/^Pełny zestaw jednostkowy raz, przed commitem/.test(przedostatni), 'przyklad: przedostatni punkt to ' + przedostatni);
  assert.ok(przedostatni.includes('plan --zamkniecie'), 'przyklad: pelny zestaw bez plan --zamkniecie');
  assert.ok(/^Katalog roboczy /.test(punkty[punkty.length - 1]), 'przyklad: ostatni punkt to katalog roboczy');
  // Stara forma punktu testow (komenda pelna bez rodzaju i sekcji) nie zostaje.
  assert.ok(!punkty.some((p) => p.startsWith('`npm test` i `npm run test:int` kończą się bez błędów')), 'przyklad: stary punkt testow');
});

test('stage-closing: check, pelny zestaw raz i streszczenie record w kroku 2; numery krokow bez zmian', () => {
  for (const rel of OBA('adapters/claude-code/skills/relai-planning/stage-closing.md')) {
    const t = czytaj(rel);
    for (const s of ['test-scope.js check', 'plan --zamkniecie', '`record`', '„Zweryfikowane”']) {
      assert.ok(t.includes(s), rel + ': brak "' + s + '"');
    }
    const kroki = [...surowy(rel).matchAll(/^(\d+a?)\. \*\*/gm)].map((m) => m[1]);
    assert.deepEqual(kroki, ['1', '1a', '2', '3', '4', '5', '6'], rel + ': numeracja krokow rytualu');
  }
});
