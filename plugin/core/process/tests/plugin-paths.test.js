'use strict';

// core/tools/plugin-paths.js (LEKKA_INSTALACJA E3, ryzyko R5): sciezki czytane w czasie dzialania zostaja
// w pluginie. Kazdy ksztalt ma przypadek zdrowy i podlozony; prawdziwe drzewo sprawdza walidator.

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { sprawdz } = require('../../tools/plugin-paths.js');

// Maly plugin: hook trzy poziomy pod korzeniem, modul rdzenia i plik obok pluginu, ktory w repozytorium jest.
function plugin(t, hook, dodatki = {}) {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-plugin-paths-'));
  t.after(() => fs.rmSync(repo, { recursive: true, force: true }));
  const pliki = {
    'docs/STATE.md': 'x\n',
    'plugin/core/process/a.js': 'module.exports = {};\n',
    'plugin/adapters/x/hooks/hook.js': hook,
    ...dodatki,
  };
  for (const [rel, tresc] of Object.entries(pliki)) {
    fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
    fs.writeFileSync(path.join(repo, rel), tresc);
  }
  return path.join(repo, 'plugin');
}

const KORZEN = "const ROOT = path.resolve(__dirname, '..', '..', '..');\n";
const HOOK = 'adapters/x/hooks/hook.js: ';

test('sciezki w pluginie przechodza i sa policzone', (t) => {
  const r = sprawdz(plugin(t, KORZEN + "require(path.join(ROOT, 'core', 'process', 'a.js'));\nrequire('../../../core/process/a');\n"
    + "const dir = path.join(ROOT, 'core', nazwa);\n// require('../../../../docs/STATE.md') w komentarzu nie jest odczytem\n"));
  assert.deepEqual(r.bledy, []);
  assert.equal(r.sciezek, 4);
});

const PODLOZONE = [
  ['require wychodzi poza plugin, choc plik w repozytorium jest', "require('../../../../docs/STATE.md');\n", /"\.\.\/\.\.\/\.\.\/\.\.\/docs\/STATE\.md" wychodzi poza plugin/],
  ['stala liczona o poziom za wysoko', "const ROOT = path.resolve(__dirname, '..', '..', '..', '..');\n", /wychodzi poza plugin/],
  ['stala ze zmienna srodowiska', "const ROOT = process.env.CLAUDE_PLUGIN_ROOT || path.resolve(__dirname, '..', '..', '..');\nfs.readFileSync(path.join(ROOT, '..', 'docs', 'STATE.md'));\n", /wychodzi poza plugin/],
  ['stala z innej stalej', KORZEN + "const CORE = path.join(ROOT, 'core');\nfs.readFileSync(path.join(CORE, '..', '..', 'docs'));\n", /wychodzi poza plugin/],
  ['plik zostal w repozytorium, a kod szuka go w pluginie', KORZEN + "fs.readFileSync(path.join(ROOT, 'docs', 'STATE.md'));\n", /wskazuje "docs\/STATE\.md", a tego nie ma w pluginie/],
  ['staly poczatek sciezki ze zmienna na koncu', KORZEN + "fs.readdirSync(path.join(ROOT, 'site', nazwa));\n", /wskazuje "site"/],
  ['import ES', "import x from '../../../../docs/x.mjs';\n", /wychodzi poza plugin/],
  ['import dynamiczny', "await import('../../../../docs/x.mjs');\n", /wychodzi poza plugin/],
  ['new URL', "readFileSync(new URL('../../../../docs/STATE.md', import.meta.url));\n", /wychodzi poza plugin/],
  ['zmienna CLAUDE_PLUGIN_ROOT', 'const c = "node ${CLAUDE_PLUGIN_ROOT}/../docs/x.js";\n', /wychodzi poza plugin/],
  ['sklejanie znakiem plus', "fs.readFileSync(__dirname + '/../x');\n", /sklejana z __dirname znakiem plus/],
];
for (const [opis, kod, wzor] of PODLOZONE) {
  test('podlozony defekt: ' + opis, (t) => {
    const r = sprawdz(plugin(t, kod));
    assert.equal(r.bledy.length, 1, r.bledy.join(' | '));
    assert.ok(r.bledy[0].startsWith(HOOK));
    assert.match(r.bledy[0], wzor);
  });
}

test('${CLAUDE_PLUGIN_ROOT} w JSON i Markdown: martwa sciezka zgloszona, istniejaca nie', (t) => {
  const r = sprawdz(plugin(t, '', {
    'plugin/hooks/hooks.json': '{"command":"node \\"${CLAUDE_PLUGIN_ROOT}/core/process/a.js\\""}\n',
    'plugin/skills/x/SKILL.md': 'Uruchom `${CLAUDE_PLUGIN_ROOT}/core/process/brak.js` i ${CLAUDE_PLUGIN_ROOT}/... dalej.\n',
  }));
  assert.deepEqual(r.bledy, ['skills/x/SKILL.md: "${CLAUDE_PLUGIN_ROOT}/core/process/brak.js" wskazuje "core/process/brak.js", a tego nie ma w pluginie']);
});

test('wylaczenia: testy z listy wzorcow, nazwy bez pliku, narzedzia repozytorium z nazwy', (t) => {
  const root = plugin(t, "path.join(__dirname, 'kopia.cjs');\n", {
    'plugin/core/tests/a.test.js': "require('../../../docs/STATE.md');\n",
    'plugin/core/tools/plugin-root.js': "const R = path.resolve(__dirname, '..', '..', '..');\n",
    'plugin/core/tools/raport.js': "const { REPO_ROOT } = require('./plugin-root.js');\n",
  });
  const opcje = { wylaczone: [/(^|\/)tests?\//], narzedziaRepo: ['core/tools/plugin-root.js', 'core/tools/raport.js'], bezPliku: ['adapters/x/hooks/kopia.cjs'] };
  assert.deepEqual(sprawdz(root, opcje).bledy, []);
  assert.equal(sprawdz(root, { ...opcje, wylaczone: [] }).bledy.length, 1, 'test bez wylaczenia jest zgloszony');
  assert.match(sprawdz(root, { ...opcje, narzedziaRepo: ['core/tools/plugin-root.js'] }).bledy.join(), /raport\.js: bierze korzen repozytorium .* nie jest na liscie/);
  assert.match(sprawdz(root, { ...opcje, narzedziaRepo: opcje.narzedziaRepo.concat('core/process/a.js') }).bledy.join(), /a\.js: pozycja listy .* nie wola plugin-root\.js/);
});
