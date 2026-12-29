'use strict';

// release-check.js: propozycje numerow, podbicie, stary numer i film (wydzielone z release-check.test.js).

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const { git, repo } = require('./release-fixture.js');
const kontrole = require('../../tools/release-checks.js');
const MAPA = require('../../tools/release-map.json');

// --- E2: propozycje numerow, kontrola "podbicie", sciezki historyczne, komenda projektowa ---------

const propozycja = (r, komponent) => r.json.propozycje.find((p) => p.komponent === komponent);
const zmienRdzen = (f) => f.zapisz('plugin/core/tools/validate-adapters.js', f.czytaj('plugin/core/tools/validate-adapters.js') + '// zmiana\n');

test('propozycja: fix w rdzeniu -> patch 1.0.1; czysta fixtura bez propozycji', (t) => {
  const f = repo(t);
  assert.deepEqual(f.uruchom(['--tylko', 'podbicie']).json.propozycje, []);
  zmienRdzen(f);
  f.commit('fix(tools): popraw walidator');
  const p = propozycja(f.uruchom(['--tylko', 'podbicie']), 'relai');
  assert.equal(p.poziom, 'patch');
  assert.equal(p.propozycja, '1.0.1');
  assert.equal(p.stan, 'do podbicia');
});

test('propozycja: feat w rdzeniu -> minor 1.1.0 z commitem w powodach', (t) => {
  const f = repo(t);
  zmienRdzen(f);
  f.commit('feat(tools): nowa kontrola');
  const p = propozycja(f.uruchom(['--tylko', 'podbicie']), 'relai');
  assert.equal(p.poziom, 'minor');
  assert.equal(p.propozycja, '1.1.0');
  assert.match(p.powody.join('\n'), /feat\(tools\): nowa kontrola/);
});

test('propozycja: usunieta komenda -> minor mimo commitu fix', (t) => {
  const f = repo(t);
  fs.rmSync(path.join(f.dir, 'plugin/adapters/claude-code/commands/relai-e.md'));
  f.commit('fix: usun relai-e');
  const p = propozycja(f.uruchom(['--tylko', 'podbicie']), 'relai');
  assert.equal(p.poziom, 'minor');
  assert.match(p.powody.join('\n'), /usunieta lub przemianowana komenda: plugin\/adapters\/claude-code\/commands\/relai-e\.md/);
});

test('propozycja: zmiana tylko w modzie -> propozycja tylko dla modu', (t) => {
  const f = repo(t);
  f.zapisz('progress/hooks/nowy.ts', 'export {}\n');
  f.commit('feat(progress): nowy wiersz');
  const r = f.uruchom(['--tylko', 'podbicie']);
  assert.deepEqual(r.json.propozycje.map((p) => p.komponent), ['relai-progress']);
  assert.equal(propozycja(r, 'relai-progress').propozycja, '0.2.0');
});

test('propozycja: plik w katalogu modu z wierszem "wydanie: brak" nie daje propozycji modu', (t) => {
  const f = repo(t);
  const mapa = JSON.parse(JSON.stringify(MAPA));
  mapa.wiersze.find((w) => w.id === 'mod-progress').wyklucz = ['progress/docs/**'];
  mapa.wiersze.push({ id: 'mod-docs', wzorce: ['progress/docs/**'], wydanie: 'brak', komponenty: [], kontrole: [] });
  const plikMapy = path.join(f.dir, '..', path.basename(f.dir) + '-mapa.json');
  fs.writeFileSync(plikMapy, JSON.stringify(mapa));
  t.after(() => fs.rmSync(plikMapy, { force: true }));
  f.zapisz('progress/docs/notatka.md', 'x\n');
  f.commit('feat(progress): notatka');
  assert.deepEqual(f.uruchom(['--tylko', 'podbicie', '--mapa', plikMapy]).json.propozycje, []);
  f.zapisz('progress/hooks/nowy.ts', 'export {}\n');
  f.commit('fix(progress): kod');
  assert.equal(propozycja(f.uruchom(['--tylko', 'podbicie', '--mapa', plikMapy]), 'relai-progress').poziom, 'patch');
});

test('propozycja: zmiana tylko w docs/ (nawet feat) -> brak propozycji', (t) => {
  const f = repo(t);
  f.zapisz('docs/notatka.md', 'x\n');
  f.commit('feat(docs): notatka');
  assert.deepEqual(f.uruchom(['--tylko', 'podbicie']).json.propozycje, []);
});

test('propozycja: feat dotykajacy tylko strony nie podnosi rdzenia do minor', (t) => {
  const f = repo(t);
  f.zapisz('site/dane/fakty.json', JSON.stringify({ liczbaKomend: 5, nowe: 1 }));
  f.commit('feat(site): nowe pole');
  zmienRdzen(f);
  f.commit('fix(tools): drobiazg');
  const p = propozycja(f.uruchom(['--tylko', 'podbicie']), 'relai');
  assert.equal(p.poziom, 'patch');
  assert.equal(p.commitow, 1);
});

test('podbicie: numer bazy w trybie wydania czerwony, po podbiciu zielony; tryb zwykly ostrzega', (t) => {
  const f = repo(t);
  zmienRdzen(f);
  f.commit('fix(tools): popraw walidator');
  const zwykly = f.uruchom(['--tylko', 'podbicie']);
  assert.deepEqual(zwykly.k('podbicie').bledy, []);
  assert.match(zwykly.k('podbicie').ostrzezenia.join('\n'), /relai: 1 plikow wymaga wydania, numer 1\.0\.0 rowny bazie/);
  const przed = f.uruchom(['--tylko', 'podbicie', '--wydanie']);
  assert.match(przed.k('podbicie').bledy.join('\n'), /relai: 1 plikow wymaga wydania, numer 1\.0\.0 rowny bazie \(propozycja 1\.0\.1, patch\)/);
  assert.equal(przed.kod, 1);
  f.zapisz('plugin/.claude-plugin/plugin.json', JSON.stringify({ name: 'relai', version: '1.0.1' }));
  const po = f.uruchom(['--tylko', 'podbicie', '--wydanie']);
  assert.deepEqual(po.k('podbicie').bledy, []);
  assert.equal(propozycja(po, 'relai').stan, 'podbity');
  assert.equal(po.kod, 0);
});

test('podbicie: numer ponizej propozycji i nieczytelny czerwone w trybie wydania, powyzej - ostrzezenie', (t) => {
  const f = repo(t);
  zmienRdzen(f);
  f.commit('feat(tools): nowa kontrola');
  const ustaw = (v) => f.zapisz('plugin/.claude-plugin/plugin.json', JSON.stringify({ name: 'relai', version: v }));
  ustaw('1.0.1');
  const ponizej = f.uruchom(['--tylko', 'podbicie', '--wydanie']);
  assert.match(ponizej.k('podbicie').bledy.join('\n'), /numer 1\.0\.1 ponizej propozycji \(propozycja 1\.1\.0, minor\)/);
  ustaw('x');
  assert.match(f.uruchom(['--tylko', 'podbicie', '--wydanie']).k('podbicie').bledy.join('\n'), /numer "x" nieczytelny/);
  ustaw('2.0.0');
  const powyzej = f.uruchom(['--tylko', 'podbicie', '--wydanie']);
  assert.deepEqual(powyzej.k('podbicie').bledy, []);
  assert.match(powyzej.k('podbicie').ostrzezenia.join('\n'), /numer 2\.0\.0 powyzej propozycji 1\.1\.0/);
});

test('propozycja: feat sprzed zmiany nazwy pliku nadal daje minor (stara sciezka w zbiorze)', (t) => {
  const f = repo(t);
  // Plik dosc dlugi, zeby "git diff -M" od bazy pokazal R (stary -> nowy), a nie D + A.
  const tresc = Array.from({ length: 30 }, (_, i) => '// linia ' + i + '\n').join('');
  f.zapisz('plugin/core/process/stary.js', tresc);
  f.commit('chore: plik');
  git(f.dir, ['tag', '-d', 'v1.0.0']);
  git(f.dir, ['tag', 'v1.0.0']);
  f.zapisz('plugin/core/process/stary.js', tresc + '// funkcja\n');
  f.commit('feat(process): funkcja');
  git(f.dir, ['mv', 'plugin/core/process/stary.js', 'plugin/core/process/nowy.js']);
  f.commit('refactor(process): nowa nazwa');
  const r = f.uruchom(['--tylko', 'podbicie']);
  assert.deepEqual(Object.keys(r.json.zmiany.typy), ['rdzen-procesu / przemianowany']);
  const p = propozycja(r, 'relai');
  assert.equal(p.poziom, 'minor');
  assert.match(p.powody.join('\n'), /feat\(process\): funkcja/);
});

test('propozycja: plik bez commitu - powod "poziom niepewny" obok poziomu z commitow', (t) => {
  const f = repo(t);
  zmienRdzen(f);
  f.commit('fix(tools): popraw walidator');
  f.zapisz('plugin/adapters/claude-code/hooks/gamma.js', '// nowy hook bez commitu\n');
  const p = propozycja(f.uruchom(['--tylko', 'podbicie']), 'relai');
  assert.equal(p.bezCommitu, 1);
  assert.match(p.powody.join('\n'), /same poprawki/);
  assert.match(p.powody.join('\n'), /poziom niepewny: 1 plikow bez commitu - propozycja to co najmniej patch/);
});

test('stary-numer: plik testu z numerem bazy pominiety, plik produkcyjny nadal czerwony', (t) => {
  const f = repo(t);
  f.zapisz('plugin/.claude-plugin/plugin.json', JSON.stringify({ name: 'relai', version: '1.1.0' }));
  f.zapisz('site/js/wersja.test.mjs', "// dane testu: stara wersja 1.0.0\n");
  f.zapisz('panel/hooks/tabs-fixture.ts', "export const SETTINGS = 'Wersja RelAI: 1.0.0';\n");
  f.zapisz('panel/hooks/tabs.ts', "export const WERSJA = '1.0.0';\n");
  f.zapisz('plugin/core/process/produkcja.js', "const WERSJA = '1.0.0';\n");
  f.commit('chore: 1.1.0');
  const r = f.uruchom(['--tylko', 'stary-numer']);
  const bledy = r.k('stary-numer').bledy.join('\n');
  assert.match(bledy, /core\/process\/produkcja\.js/);
  assert.doesNotMatch(bledy, /wersja\.test\.mjs/);
  // Dane testow moda ('*-fixture.ts') tak samo; plik obok nich nadal czerwony (NOWY_WYGLAD E7).
  assert.doesNotMatch(bledy, /tabs-fixture\.ts/);
  assert.match(bledy, /panel\/hooks\/tabs\.ts/);
  // Kontrola pozytywna reguly: ten sam plik testu poza wzorcem '*.test.*' wchodzi do trafien.
  f.zapisz('site/js/wersja-dane.mjs', "// dane testu: stara wersja 1.0.0\n");
  f.commit('chore: dane');
  assert.match(f.uruchom(['--tylko', 'stary-numer']).k('stary-numer').bledy.join('\n'), /site\/js\/wersja-dane\.mjs/);
});

test('strona-film: adres odtwarzacza = tag wersji filmu; zielony na zgodnym, czerwony na v0.9.0, obcym jezyku i braku adresu (jeden przebieg)', (t) => {
  const f = repo(t);
  const zgodny = f.uruchom(['--tylko', 'strona-film']).k('strona-film');
  assert.deepEqual(zgodny.bledy, []);
  assert.equal(zgodny.sprawdzono, 4);
  f.zapisz('site/wideo/index.html', f.czytaj('site/wideo/index.html').split('/v1.0.0/').join('/v0.9.0/'));
  f.zapisz('site/pl/wideo/index.html', f.czytaj('site/pl/wideo/index.html').split('relai-film-pl').join('relai-film-en'));
  const bledy = f.uruchom(['--tylko', 'strona-film']).k('strona-film').bledy.join('\n');
  assert.match(bledy, /site\/wideo\/index\.html: v0\.9\.0, a film jest z wersji 1\.0\.0/);
  assert.match(bledy, /site\/pl\/wideo\/index\.html: relai-film-en\.mp4, a strona jest w jezyku pl/);
  f.zapisz('site/wideo/index.html', '<video controls></video>\n');
  assert.match(f.uruchom(['--tylko', 'strona-film']).k('strona-film').bledy.join('\n'), /site\/wideo\/index\.html: brak adresu filmu/);
});

test('strona-film: czas filmu w tekscie odtwarzacza = suma sekund scen; zielony na zgodnym, czerwony na starym i na braku (jeden przebieg)', (t) => {
  const f = repo(t);
  assert.deepEqual(f.uruchom(['--tylko', 'strona-film']).k('strona-film').bledy, []);
  f.zapisz('site/wideo/index.html', f.czytaj('site/wideo/index.html').split('<p>RelAI, 1 min 30 s.</p>').join('<p>RelAI, 1 min 20 s.</p>'));
  f.zapisz('site/pl/wideo/index.html', f.czytaj('site/pl/wideo/index.html').split(' min 30 s').join(''));
  const bledy = f.uruchom(['--tylko', 'strona-film']).k('strona-film').bledy.join('\n');
  assert.match(bledy, /site\/wideo\/index\.html: czas "1 min 20 s", a film ma 1 min 30 s/);
  assert.doesNotMatch(bledy, /site\/wideo\/index\.html: czas "1 min 30 s"/);
  assert.match(bledy, /site\/pl\/wideo\/index\.html: brak czasu filmu/);
});

test('--rev: drzewo rewizji z LF niezaleznie od core.autocrlf=true repozytorium (PIPELINE_WYDAN, Aneks B)', (t) => {
  const f = repo(t);
  git(f.dir, ['config', 'core.autocrlf', 'true']);
  f.zapisz('plugin/core/tools/validate-adapters.js', "const t = require('fs').readFileSync(__filename, 'utf8');\n"
    + "if (t.includes(String.fromCharCode(13))) { process.stderr.write('  - CRLF w drzewie\\n'); process.exit(1); }\n"
    + "process.stdout.write('ok\\n  + jedna pozycja\\n');\n");
  f.commit('chore: walidator czuly na CRLF');
  assert.deepEqual(f.uruchom(['--rev', 'HEAD', '--tylko', 'walidator']).k('walidator').bledy, []);
  // Kontrola pozytywna instrumentu: ten sam walidator na pliku z CRLF jest czerwony.
  f.zapisz('plugin/core/tools/validate-adapters.js', f.czytaj('plugin/core/tools/validate-adapters.js').split('\n').join(String.fromCharCode(13, 10)));
  assert.match(f.uruchom(['--tylko', 'walidator']).k('walidator').bledy.join('\n'), /zakonczyl sie kodem 1/);
});

test('stary-numer: zapis przeszlosci (slowo z zamknietej listy przed numerem) pominiety, deklaracja stanu czerwona (PIPELINE_WYDAN, Aneks A)', (t) => {
  const f = repo(t);
  f.zapisz('plugin/.claude-plugin/plugin.json', JSON.stringify({ name: 'relai', version: '1.1.0' }));
  f.zapisz('docs/historia-a.md', 'Tabela komend (od 1.0.0 `/relai-x`), W 1.0.0 dochodzi skan,\nprzy 1.0.0 trzy luki; since v1.0.0; (po 1.0.0) sprzed 1.0.0, after 1.0.0, in 1.0.0, older than 1.0.0, do 1.0.0.\n');
  f.zapisz('docs/stan-b.md', '| Obszar | Stan docelowy 1.0.0 |\n');
  f.zapisz('docs/mieszany-c.md', 'od 1.0.0 nowa komenda; naglowek `RelAI 1.0.0`\n');
  f.zapisz('docs/wydanie-d.md', 'w repo, do wydania 1.0.0\n');
  f.commit('chore: 1.1.0');
  const bledy = f.uruchom(['--tylko', 'stary-numer']).k('stary-numer').bledy.join('\n');
  assert.doesNotMatch(bledy, /historia-a\.md/);
  assert.match(bledy, /stan-b\.md/);
  assert.match(bledy, /mieszany-c\.md/);
  // "wydania" nie jest na liscie: slowo przed numerem musi stac tuz przed nim.
  assert.match(bledy, /wydanie-d\.md/);
});

test('stary-numer: adres filmu w zasobach wydania z wersji filmu pominiety w odtwarzaczu, inne wystapienia czerwone (ZGLOSZENIA, Aneks A)', (t) => {
  const f = repo(t);
  f.zapisz('plugin/.claude-plugin/plugin.json', JSON.stringify({ name: 'relai', version: '1.1.0' }));
  f.commit('chore: 1.1.0');
  // Film z wersji bazy, odtwarzacze na jego zasobach: strona-film zielona, stary-numer bez odtwarzaczy.
  assert.deepEqual(f.uruchom(['--tylko', 'strona-film']).k('strona-film').bledy, []);
  const czysty = f.uruchom(['--tylko', 'stary-numer']).k('stary-numer').bledy.join('\n');
  assert.doesNotMatch(czysty, /wideo\/index\.html/);
  // Kontrola pozytywna: numer bazy poza adresem zasobu w tej samej stronie i ten sam adres poza odtwarzaczem.
  f.zapisz('site/wideo/index.html', f.czytaj('site/wideo/index.html') + '<p>RelAI 1.0.0</p>\n');
  f.zapisz('docs/link-e.md', 'https://github.com/nowilus/relai/releases/download/v1.0.0/relai-film-en.mp4\n');
  f.commit('chore: numer poza adresem');
  const bledy = f.uruchom(['--tylko', 'stary-numer']).k('stary-numer').bledy.join('\n');
  assert.match(bledy, /site\/wideo\/index\.html/);
  assert.doesNotMatch(bledy, /site\/pl\/wideo\/index\.html/);
  assert.match(bledy, /docs\/link-e\.md/);
  // Film z innej wersji niz adres: adres starego wydania w odtwarzaczu znow jest trafieniem.
  f.zapisz('docs/zasoby/film/zrodla/src/dane/manifest.json', f.czytaj('docs/zasoby/film/zrodla/src/dane/manifest.json').split('"1.0.0"').join('"1.1.0"'));
  f.commit('chore: film 1.1.0');
  assert.match(f.uruchom(['--tylko', 'stary-numer']).k('stary-numer').bledy.join('\n'), /site\/pl\/wideo\/index\.html/);
});
