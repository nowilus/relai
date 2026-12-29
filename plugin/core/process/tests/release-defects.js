'use strict';

// Podlozone defekty dla release-check.js; testy zakladaja release-check-defects*.test.js, po polowie
// tabeli, wiec nowy wiersz nie wymaga wyboru pliku.

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const { repo } = require('./release-fixture.js');

// Kazdy przypadek: mutacja fixtury -> kontrola czerwona z konkretnym brzmieniem (dowod negatywny:
// czysta fixtura wyzej daje te sama kontrole zielona).
const OKNO_FILMU = 'docs/zasoby/film/zrodla/src/dane/okno.json';
const MANIFEST_FILMU = 'docs/zasoby/film/zrodla/src/dane/manifest.json';
const MUTACJE = [
  ['readme-hooki', 'wiersz hooka usuniety z README', (f) => f.zapisz('README.md', f.czytaj('README.md').replace('| `alpha` | a |\n', '')), /brak wierszy: alpha/],
  ['readme-hooki', 'liczba hookow w prozie nieaktualna', (f) => f.zapisz('README.md', f.czytaj('README.md').replace('ma ich dwa', 'ma ich trzy')), /mowi "trzy" \(3\), a hookow jest 2/],
  ['readme-komendy', 'liczba komend w prozie nieaktualna', (f) => f.zapisz('README.md', f.czytaj('README.md').replace('Pięć komend', 'Sześć komend')), /"sześć komend" \(6\), a komend w repo jest 5/],
  ['readme-komendy', 'README bez liczby komend', (f) => f.zapisz('README.md', f.czytaj('README.md').replace('Pięć komend', 'Komendy')), /nie podaje liczby komend/],
  ['readme-mody', 'wiersz modu bez numeru', (f) => f.zapisz('README.md', f.czytaj('README.md').replace('`relai-panel` (0.1.0)', '`relai-panel`')), /wiersz modu relai-panel bez numeru/],
  ['readme-mody', 'wiersz modu z nieaktualnym numerem', (f) => f.zapisz('README.md', f.czytaj('README.md').replace('`relai-progress` (0.1.0)', '`relai-progress` (0.0.9)')), /relai-progress ma 0\.0\.9, a plugin\.json 0\.1\.0/],
  ['readme-mody', 'brak wiersza modu', (f) => f.zapisz('README.md', f.czytaj('README.md').replace('| `relai-progress` (0.1.0) | postep |\n', '')), /brak wiersza modu relai-progress/],
  ['historia', 'wersja podbita bez wpisu w history.md', (f) => f.zapisz('plugin/.claude-plugin/plugin.json', JSON.stringify({ name: 'relai', version: '1.1.0' })), /nie ma wpisu "Wersja 1\.1\.0"/],
  ['artefakty', 'artefakt zmieniony bez wpisu', (f) => f.zapisz('plugin/adapters/claude-code/commands/relai-b.md', f.czytaj('plugin/adapters/claude-code/commands/relai-b.md') + '\nNowy akapit.\n'), /relai-b\.md zmieniony od v1\.0\.0 bez nowego wpisu/],
  ['strona-mody', 'mod bez opisu EN', (f) => {
    const en = JSON.parse(f.czytaj('site/tresc/en.json'));
    delete en.mods.all['relai-progress'];
    f.zapisz('site/tresc/en.json', JSON.stringify(en));
  }, /relai-progress bez nazwy albo zdania w site\/tresc\/en\.json/],
  ['strona-mody', 'mod poza konfiguratorem', (f) => f.zapisz('site/js/konfigurator.js', f.czytaj('site/js/konfigurator.js').replace(", postep: 'relai-progress'", '')), /relai-progress poza konfiguratorem strony/],
  ['strona-mody', 'konfigurator z modem spoza marketplace', (f) => f.zapisz('site/js/konfigurator.js', f.czytaj('site/js/konfigurator.js').replace('{ panel', "{ stary: 'relai-stary', panel")), /polecenie dla relai-stary, ktorego nie ma w marketplace/],
  ['strona-fakty', 'fakty.json nieaktualne', (f) => f.zapisz('site/dane/fakty.json', JSON.stringify({ liczbaKomend: 4 })), /pole "liczbaKomend" inne niz w repo/],
  ['strona-film', 'odtwarzacz na zasobach starego wydania', (f) => f.zapisz('site/wideo/index.html', f.czytaj('site/wideo/index.html').split('/v1.0.0/').join('/v0.9.0/')), /site\/wideo\/index\.html: v0\.9\.0, a film jest z wersji 1\.0\.0/],
  ['film-komendy', 'nowa komenda bez miejsca w filmie', (f) => f.zapisz('plugin/adapters/claude-code/commands/relai-f.md', '---\ndescription: "F."\n---\n'), /film nie pokazuje komend: relai-f/],
  ['film-komendy', 'zla liczba komend w filmie', (f) => f.zapisz(MANIFEST_FILMU, f.czytaj(MANIFEST_FILMU).replace('"komendy":{"wartosc":5}', '"komendy":{"wartosc":4}')), /manifest filmu: komendy = 4, w repo 5/],
  ['film-komendy', 'film bez spisu okna', (f) => f.zapisz(OKNO_FILMU, '{}'), /brak listy "komendy"/],
  ['film-zakladki', 'zakladka panelu bez odpowiednika w filmie', (f) => f.zapisz('panel/hooks/pane-parts.tsx', "export const TABS = [['commands', 'Komendy'], ['costs', 'Koszty'], ['now', 'Teraz'], ['map', 'Mapa']] as const\n"), /inne niz TABS \[Komendy, Koszty, Teraz, Mapa\]/],
  ['film-paski', 'nowe pasmo paskow', (f) => f.zapisz('plugin/core/panel/theme.mjs', f.czytaj('plugin/core/panel/theme.mjs').replace('cache: {} }', 'cache: {}, nowy: {} }')), /paski = 3, BAND ma 4/],
  ['film-narzedzia', 'nowy adapter', (f) => f.zapisz('plugin/adapters/cursor/README.md', '# c\n'), /narzedzia = 2, adapterow 3/],
  ['modele', 'MODELE.md pluginu starszy niz kopia projektu', (f) => f.zapisz('plugin/adapters/claude-code/MODELE.md', 'list-date: 2026-09-01\n'), /z 2026-09-01 starszy niz kopia projektu z 2026-10-01/],
  ['modele', 'poziom effort spoza zamknietej listy', (f) => f.zapisz('plugin/adapters/claude-code/MODELE.md', f.czytaj('plugin/adapters/claude-code/MODELE.md').replace('effort: medium', 'effort: hihg')), /Opus 9\.1: effort "hihg" spoza listy low, medium, high, xhigh, max/],
  ['nakladka-nazwy', 'zakres reguly z nazwa spoza list', (f) => f.zapisz('plugin/core/prompt/rodziny/nakladka-claude.md', f.czytaj('plugin/core/prompt/rodziny/nakladka-claude.md').replace('nazwa z listy: Opus 9.1', 'nazwa z listy: Opus 9.1, Sonnet 9')), /nakladka-claude\.md: "Sonnet 9" nie ma na zadnej liscie modeli/],
  ['nakladka-nazwy', 'naglowek reguly z nazwa spoza list', (f) => f.zapisz('plugin/core/prompt/rodziny/nakladka-claude.md', f.czytaj('plugin/core/prompt/rodziny/nakladka-claude.md').replace('### C1 — Opus 9.1', '### C1 — Fable 9.3')), /"Fable 9\.3" nie ma na zadnej liscie modeli/],
  ['nakladka-nazwy', 'brak nakladek', (f) => fs.rmSync(path.join(f.dir, 'plugin/core/prompt/rodziny/nakladka-claude.md')), /core\/prompt\/rodziny bez nakladek/],
  ['stary-numer', 'stary numer po podbiciu',(f) => f.zapisz('plugin/.claude-plugin/plugin.json', JSON.stringify({ name: 'relai', version: '1.1.0' })), /numer bazy 1\.0\.0 w \d+ plikach poza historycznymi: .*README\.md/],
  ['walidator', 'walidator czerwony', (f) => f.zapisz('plugin/core/tools/validate-adapters.js', "process.stderr.write('  - blad\\n'); process.exit(1);\n"), /zakonczyl sie kodem 1/],
  ['generator-codex', 'rozjazd skilli Codeksa', (f) => f.zapisz('plugin/adapters/codex/generate-skills.js', "process.stderr.write('rozjazd (3 plikow)\\n'); process.exit(1);\n"), /zakonczyl sie kodem 1/],
  ['sync-panel-core', 'kopia rdzenia panelu rozjechana', (f) => f.zapisz('plugin/core/tools/sync-panel-core.js', "process.stdout.write('rozjazd 2 plikow core/panel\\n'); process.exit(1);\n"), /zakonczyl sie kodem 1/],
  ['walidator', 'narzedzie nie mowi, co sprawdzilo', (f) => f.zapisz('plugin/core/tools/validate-adapters.js', "process.stdout.write('ok\\n');\n"), /nie zglosil, co sprawdzil/],
];

const podlozoneDefekty = (nr, z) => {
  for (const [id, opis, mutuj, wzor] of MUTACJE.filter((_, i) => i % z === nr)) {
    test('podlozony defekt: ' + opis + ' -> ' + id + ' czerwone', (t) => {
      const f = repo(t);
      mutuj(f);
      const r = f.uruchom(['--tylko', id]);
      assert.match(r.k(id).bledy.join('\n'), wzor);
      assert.equal(r.kod, 1);
    });
  }
};

module.exports = { podlozoneDefekty };
