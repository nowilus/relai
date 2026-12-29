'use strict';

// release-check.js (PIPELINE_WYDAN E1): raport gotowosci do wydania. Fixtura to male repozytorium
// git w katalogu tymczasowym, z ukladem sciezek jak w RelAI i tagiem v1.0.0 — kazda kontrola ma
// przypadek zielony i czerwony na podlozonym defekcie (ryzyko PW1: instrument falszywie cichy).
// Mapa wplywu jest prawdziwa (core/tools/release-map.json), wiec fixtura sprawdza tez ja (PW2).
// Reszta przypadkow: release-check-defects*.test.js, release-check-numbers.test.js, release-check-short.test.js
// (osobne pliki = osobne procesy; w jednym pliku trwaly dluzej niz caly pozostaly zestaw rdzenia).

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const { SKRYPT, git, repo } = require('./release-fixture.js');
const kontrole = require('../../tools/release-checks.js');
const numery = require('../../tools/release-version.js');
const { wierszeDla } = require('../../tools/release-check.js');
const MAPA = require('../../tools/release-map.json');

const WSZYSTKIE = 'walidator,generator-codex,sync-panel-core,readme-komendy,readme-hooki,readme-mody,historia,artefakty,'
  + 'strona-mody,strona-fakty,strona-film,film-komendy,film-zakladki,film-paski,film-narzedzia,modele,nakladka-nazwy,modele-wiek,stary-numer,podbicie,pre-push';

test('czysta fixtura: wszystkie kontrole zielone, kazda z licznikiem > 0, kod 0', (t) => {
  const r = repo(t).uruchom();
  for (const k of r.json.kontrole) {
    assert.deepEqual(k.bledy, [], k.id + ': ' + k.bledy.join(' | '));
    if (k.id !== 'diff') assert.ok(k.sprawdzono > 0, k.id + ' sprawdzono 0');
  }
  assert.equal(r.json.kontrole.length, 2 + WSZYSTKIE.split(',').length);
  assert.equal(r.kod, 0);
});

test('bazy: rdzen z tagu v*, mod z wlasnym tagiem i mod z commitu numeru (bez wlasnego tagu)', (t) => {
  const r = repo(t).uruchom();
  assert.equal(r.json.bazy.rdzen.ref, 'v1.0.0');
  const panel = r.json.bazy.mody.find((m) => m.nazwa === 'relai-panel');
  const progress = r.json.bazy.mody.find((m) => m.nazwa === 'relai-progress');
  assert.equal(panel.zrodlo, 'wlasny tag');
  assert.equal(progress.zrodlo, 'commit numeru w plugin.json');
});

test('numer modu podbity w drzewie roboczym: baza to numer z HEAD, nie kod 2', (t) => {
  const f = repo(t);
  f.zapisz('progress/.claude-plugin/plugin.json', '{\n  "name": "relai-progress",\n  "version": "0.2.0"\n}\n');
  const r = f.uruchom(['--tylko', 'historia']);
  const progress = r.json.bazy.mody.find((m) => m.nazwa === 'relai-progress');
  assert.equal(progress.wersjaBazy, '0.1.0');
  assert.equal(progress.zmienionych, 1);
});

test('--rev: numer modu podbity wczesniejszym commitem, tag modu na rewizji wydania - baza to poprzedni tag, nie kod 2 (ZASIEG_PLUGINU Aneks B)', (t) => {
  const f = repo(t);
  f.zapisz('panel/.claude-plugin/plugin.json', '{\n  "name": "relai-panel",\n  "version": "0.2.0"\n}\n');
  f.commit('fix(panel): poprawka (0.2.0)');
  f.zapisz('plugin/.claude-plugin/plugin.json', JSON.stringify({ name: 'relai', version: '1.1.0' }));
  f.commit('feat(release): 1.1.0');
  git(f.dir, ['tag', 'v1.1.0']);
  git(f.dir, ['tag', 'relai-panel-v0.2.0']);
  const r = f.uruchom(['--rev', 'v1.1.0', '--tylko', 'historia']);
  assert.notEqual(r.kod, 2, JSON.stringify(r.json.blad || ''));
  const panel = r.json.bazy.mody.find((m) => m.nazwa === 'relai-panel');
  assert.equal(panel.wersjaBazy, '0.1.0');
  assert.equal(panel.ref, 'relai-panel-v0.1.0');
  // Drzewo robocze: HEAD z tagiem modu jest juz wydany - baza to jego numer.
  const robocze = f.uruchom(['--tylko', 'historia']).json.bazy.mody.find((m) => m.nazwa === 'relai-panel');
  assert.equal(robocze.wersjaBazy, '0.2.0');
});

test('zmiana hooka kolejkuje testy rdzenia (przeglad E1: mapa ich nie wolala), nieruszony obszar nie', (t) => {
  const f = repo(t);
  const czysta = f.uruchom(['--tylko', 'historia']);
  assert.ok(czysta.json.pominiete.includes('ciezkie zestawy: --tylko'));
  const bez = spawnSync(process.execPath, [SKRYPT, '--repo', f.dir, '--json', '--szybko'], { encoding: 'utf8' });
  assert.ok(JSON.parse(bez.stdout).pominiete.includes('testy-rdzenia: diff nie dotyka obszaru'));
  f.zapisz('plugin/adapters/claude-code/hooks/alpha.js', '// a zmienione\n');
  const po = JSON.parse(spawnSync(process.execPath, [SKRYPT, '--repo', f.dir, '--json', '--szybko'], { encoding: 'utf8' }).stdout);
  assert.ok(po.pominiete.includes('testy-rdzenia: --szybko'), po.pominiete.join(' | '));
});

test('nieśledzony nowy plik modu liczy sie do zmian modu', (t) => {
  const f = repo(t);
  f.zapisz('panel/hooks/nowy.ts', 'export {}\n');
  const panel = f.uruchom(['--tylko', 'historia']).json.bazy.mody.find((m) => m.nazwa === 'relai-panel');
  assert.equal(panel.zmienionych, 1);
});

test('pierwsze wydanie modu (E10, Aneks E.9): numer bez wydania i bez poprzednika - baza to stan sprzed modu, nie kod 2', (t) => {
  const f = repo(t);
  const market = JSON.parse(f.czytaj('.claude-plugin/marketplace.json'));
  market.plugins.push({ name: 'relai-browser', source: './browser', version: '0.1.0' });
  f.zapisz('.claude-plugin/marketplace.json', JSON.stringify(market));
  f.zapisz('browser/.claude-plugin/plugin.json', '{\n  "name": "relai-browser",\n  "version": "0.1.0"\n}\n');
  f.zapisz('browser/hooks/register.tsx', 'export {}\n');
  f.commit('feat(browser): add relai-browser 0.1.0');
  const r = f.uruchom(['--tylko', 'podbicie']);
  assert.notEqual(r.kod, 2, JSON.stringify(r.json.blad || ''));
  const browser = r.json.bazy.mody.find((m) => m.nazwa === 'relai-browser');
  assert.equal(browser.zrodlo, 'pierwsze wydanie');
  assert.equal(browser.wersjaBazy, null);
  assert.equal(browser.zmienionych, 2, 'wszystkie pliki modu od stanu sprzed modu');
  const p = r.json.propozycje.find((x) => x.komponent === 'relai-browser');
  assert.equal(p.stan, 'pierwsze wydanie');
  assert.equal(p.propozycja, '0.1.0');
  const podbicie = r.json.kontrole.find((k) => k.id === 'podbicie');
  assert.deepEqual(podbicie.bledy.filter((b) => b.includes('relai-browser')), []);
});

test('brak tagu v*: kod 2 z nazwa brakujacej bazy (przypadek b7)', (t) => {
  const f = repo(t, { tag: false });
  const r = spawnSync(process.execPath, [SKRYPT, '--repo', f.dir, '--szybko'], { encoding: 'utf8' });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /brak bazy rdzenia: zaden tag v\*/);
});

test('mapa: plik w nowym katalogu spoza mapy - czerwien w mapie i "nieznany typ zmiany" w diffie', (t) => {
  const f = repo(t);
  f.zapisz('nowy-katalog/plik.txt', 'x\n');
  const przed = f.uruchom(['--tylko', 'historia']);
  assert.match(przed.k('diff').bledy.join('\n'), /nieznany typ zmiany: nowy-katalog\/plik\.txt \(niesledzony\)/);
  f.commit();
  const po = f.uruchom(['--tylko', 'historia']);
  assert.match(po.k('mapa').bledy.join('\n'), /plik bez wiersza mapy: nowy-katalog\/plik\.txt/);
  assert.match(po.k('diff').bledy.join('\n'), /nieznany typ zmiany: nowy-katalog\/plik\.txt \(nowy\)/);
  assert.equal(po.kod, 1);
});

test('--rev liczy drzewo rewizji w tymczasowym worktree i go sprzata', (t) => {
  const f = repo(t);
  // Rewizja po tagu (commit z tagiem v* liczylby sie wobec poprzedniego tagu, a tu go nie ma).
  f.zapisz('docs/notatka.md', 'x\n');
  f.commit('notatka');
  const start = git(f.dir, ['rev-parse', 'HEAD']).trim();
  f.zapisz('README.md', f.czytaj('README.md').replace('| `beta` | b |\n', ''));
  f.commit('bez beta');
  const stare = f.uruchom(['--rev', start, '--tylko', 'readme-hooki']);
  const nowe = f.uruchom(['--tylko', 'readme-hooki']);
  assert.deepEqual(stare.k('readme-hooki').bledy, []);
  assert.match(nowe.k('readme-hooki').bledy.join('\n'), /tabela hookow ma 1 wierszy przy 2 hookach w repo; brak wierszy: beta/);
  assert.equal(git(f.dir, ['worktree', 'list']).trim().split('\n').length, 1);
});

// Data sprzed n dni w strefie maszyny — tak samo liczy dzis rdzen.
function dniTemu(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

test('wstrzymanie: nic nie jest wstrzymane; kontrola wstrzymana decyzja daje ostrzezenia, inna zostaje czerwona', () => {
  const { WSTRZYMANE, czyWstrzymana, poWstrzymaniu } = require('../../tools/release-checks.js');
  assert.equal(WSTRZYMANE, null);
  const wynik = (id) => ({ id, bledy: ['brak'], ostrzezenia: [] });
  assert.equal(czyWstrzymana('film-komendy'), false);
  assert.deepEqual(poWstrzymaniu(wynik('film-komendy')), wynik('film-komendy'));
  const decyzja = { decyzja: 'D-1', kontrole: /^film-.+$/ };
  assert.deepEqual(poWstrzymaniu(wynik('film-komendy'), decyzja), { id: 'film-komendy', bledy: [], ostrzezenia: ['wstrzymane (D-1): brak'] });
  assert.deepEqual(poWstrzymaniu(wynik('strona-fakty'), decyzja), wynik('strona-fakty'));
});

test('modele-wiek: data starsza niz 30 dni ostrzega z kodem 0, swieza i swiezo sprawdzona milczy (obie galezie)', (t) => {
  const f = repo(t);
  const L = 'plugin/adapters/claude-code/MODELE.md';
  const N = 'plugin/core/prompt/rodziny/nakladka-claude.md';
  const lista = f.czytaj(L);
  const nakladka = f.czytaj(N);
  const ustaw = (dataListy, sprawdzona, dataNakladki) => {
    f.zapisz(L, lista.replace('list-date: 2026-10-01', 'list-date: ' + dniTemu(dataListy) + (sprawdzona === null ? '' : '\nchecked-date: ' + dniTemu(sprawdzona))));
    f.zapisz(N, nakladka.replace('overlay-date: 2026-10-01', 'overlay-date: ' + dniTemu(dataNakladki)));
    const r = f.uruchom(['--tylko', 'modele-wiek']);
    assert.equal(r.kod, 0, 'wiek nigdy nie zatrzymuje wydania');
    assert.deepEqual(r.k('modele-wiek').bledy, []);
    assert.equal(r.k('modele-wiek').sprawdzono, 2);
    return r.k('modele-wiek').ostrzezenia;
  };
  assert.deepEqual(ustaw(30, null, 30), []);
  const stare = ustaw(31, null, 31);
  assert.equal(stare.length, 2, stare.join(' | '));
  assert.match(stare[0], /adapters\/claude-code\/MODELE\.md: 31 dni od ostatniego sprawdzenia \(prog 30\)/);
  assert.match(stare[1], /nakladka-claude\.md: 31 dni od odczytu zrodel \(prog 30\)/);
  assert.deepEqual(ustaw(90, 5, 0), [], 'data sprawdzenia wycisza stara liste');
});

test('modele-wiek: lista bez czytelnej daty jest nazwana, nie pominieta w ciszy', (t) => {
  const f = repo(t);
  f.zapisz('plugin/adapters/codex/MODELE.md', 'list-date: wczoraj\n');
  const k = f.uruchom(['--tylko', 'modele-wiek']).k('modele-wiek');
  assert.match(k.ostrzezenia.join('\n'), /adapters\/codex\/MODELE\.md: brak czytelnej daty/);
});

test('stary numer przy wydawanym numerze rownym bazie: ostrzezenie, nie czerwien', (t) => {
  const r = repo(t).uruchom(['--tylko', 'stary-numer']);
  assert.deepEqual(r.k('stary-numer').bledy, []);
  assert.match(r.k('stary-numer').ostrzezenia.join('\n'), /numer bazy 1\.0\.0 w \d+ plikach/);
});

test('ARTEFAKTY: wiersz dopisany po bazie liczy sie mimo starej daty i kolejnosci (falsze instrumentu z E6)', (t) => {
  const f = repo(t);
  f.zapisz('plugin/adapters/claude-code/commands/relai-b.md', f.czytaj('plugin/adapters/claude-code/commands/relai-b.md') + '\nNowy akapit.\n');
  // Nowy wiersz z data starsza niz pozostale i wstawiony PRZED wierszem startowym.
  f.zapisz('docs/ARTEFAKTY.md', f.czytaj('docs/ARTEFAKTY.md').replace('| `/relai-a`', '| `/relai-b` | `adapters/claude-code/commands/relai-b.md` | 2 | 2026-09-14 | kopia upstreamu | - |\n| `/relai-a`'));
  const r = f.uruchom(['--tylko', 'artefakty']);
  assert.deepEqual(r.k('artefakty').bledy, []);
  assert.match(r.k('artefakty').licznik, /zmienionych od bazy 1, bez wpisu 0/);
});

test('podlozone defekty: pliki release-check-defects* biora razem cala tabele, kazda czesc raz', () => {
  const czesci = fs.readdirSync(__dirname).filter((p) => /^release-check-defects.*\.test\.js$/.test(p))
    .map((p) => /podlozoneDefekty\((\d+), (\d+)\)/.exec(fs.readFileSync(path.join(__dirname, p), 'utf8')).slice(1).map(Number));
  const ile = czesci[0][1];
  assert.deepEqual(czesci.map(([, z]) => z), Array(ile).fill(ile));
  assert.deepEqual(czesci.map(([nr]) => nr).sort(), Array.from({ length: ile }, (_, i) => i));
});

test('liczebniki: formy 1 / 2-4 / 5 / 12 / 22 i dopelniacz', () => {
  const w = (s) => kontrole.wszystkieLiczby(s).map((x) => x.wartosc);
  assert.deepEqual(w('jeden plugin'), [1]);
  assert.deepEqual(w('dwie komendy, trzy hooki, cztery mody'), [2, 3, 4]);
  assert.deepEqual(w('pięć komend'), [5]);
  assert.deepEqual(w('dwanaście hookow'), [12]);
  assert.deepEqual(w('dwadzieścia dwa pliki'), [22]);
  assert.deepEqual(kontrole.liczbyPrzed('formularzami szesnastu komend', /^komend$/, 1).map((x) => x.wartosc), [16]);
  assert.deepEqual(kontrole.liczbyPrzed('dwadzieścia dwa komend', /^komend$/, 1).map((x) => x.wartosc), [22]);
  // "dwie komendy w terminalu" nie jest liczba komend RelAI (forma "komendy", nie "komend").
  assert.deepEqual(kontrole.liczbyPrzed('dwie komendy w terminalu', /^komend$/, 1), []);
});

test('mapa: komenda projektowa .claude/commands/*.md w dokladnie jednym wierszu, bez wydania', () => {
  const w = wierszeDla(MAPA, '.claude/commands/relai-release.md');
  assert.deepEqual(w.map((x) => x.id), ['komenda-projektowa']);
  assert.equal(w[0].wydanie, 'brak');
  assert.deepEqual(wierszeDla(MAPA, '.claude/relai/work/x.md'), []);
});

test('poziom commitu i podbicie numeru', () => {
  assert.equal(numery.poziomCommitu('feat(x): a').poziom, 'minor');
  assert.equal(numery.poziomCommitu('fix(x): a').poziom, 'patch');
  assert.equal(numery.poziomCommitu('docs: a').poziom, 'patch');
  assert.deepEqual(numery.poziomCommitu('fix!: a'), { poziom: 'minor', typ: 'fix', breaking: true });
  assert.equal(numery.poziomCommitu('refactor: a', 'opis\n\nBREAKING CHANGE: api').poziom, 'minor');
  assert.deepEqual(numery.poziomCommitu('Merge branch main'), { poziom: 'patch', typ: null, breaking: false });
  assert.equal(numery.podbij('3.3.0', 'minor'), '3.4.0');
  assert.equal(numery.podbij('0.21.2', 'patch'), '0.21.3');
  assert.equal(numery.podbij('x', 'patch'), null);
});

test('glob mapy: * bez ukosnika, ** dowolna glebokosc', () => {
  assert.ok(kontrole.globNaRegex('plugin/adapters/*/MODELE.md').test('plugin/adapters/codex/MODELE.md'));
  assert.ok(!kontrole.globNaRegex('plugin/adapters/*/MODELE.md').test('plugin/adapters/codex/x/MODELE.md'));
  assert.ok(kontrole.globNaRegex('docs/**').test('docs/a/b/c.md'));
  assert.ok(kontrole.globNaRegex('**/package-lock.json').test('package-lock.json'));
  assert.ok(kontrole.globNaRegex('**/package-lock.json').test('a/b/package-lock.json'));
});
