'use strict';

// Fixtura testow pipeline'u wydan (PIPELINE_WYDAN E1-E3): male repozytorium git w katalogu
// tymczasowym, z ukladem sciezek jak w RelAI i tagami v1.0.0 i relai-panel-v0.1.0. Wspolna dla
// release-check*.test.js i release-pre-push.test.js (wyniesiona w E3).
// Opcja "narzedzia" kopiuje prawdziwe narzedzia wydania do plugin/core/tools/ fixtury przed pierwszym
// commitem (hook pre-push wola release-check.js z drzewa roboczego repozytorium).
// Opcja "uklad: 'stary'" daje drzewo sprzed LEKKA_INSTALACJA E3: warstwa w korzeniu, zrodlo "./";
// przenies(f) robi z niego uklad biezacy.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const SKRYPT = path.join(__dirname, '..', '..', 'tools', 'release-check.js');
const NARZEDZIA = ['plugin-root.js', 'release-layout.js', 'release-check.js', 'release-checks.js', 'release-version.js', 'release-map.json', 'release-pre-push.js', 'install-prepush.js', 'release-hint.js'];

const KOMENDY = ['relai-a', 'relai-b', 'relai-c', 'relai-d', 'relai-e'];
// Lista modeli i nakladka z numerem modelu, ktorego nie ma zaden dostawca (TESTY_I_SPOJNOSC E10).
const LISTA = 'list-date: 2026-10-01\n\nstrong: Opus 9.1 | alias: opus | id: claude-opus-9-1 | family: claude | effort: medium | source: x\n';
const NAKLADKA = '# Nakladka\n\noverlay-date: 2026-10-01\n\n### C1 — Opus 9.1: regula\n\nZakres: nazwa z listy: Opus 9.1.\nTresc.\n'
  + 'Źródło: https://example.com/prompting-claude-opus-9 · odczyt 2026-10-01\n';

function pliki() {
  const f = {};
  f['plugin/.claude-plugin/plugin.json'] = JSON.stringify({ name: 'relai', version: '1.0.0' });
  f['.claude-plugin/marketplace.json'] = JSON.stringify({ plugins: [
    { name: 'relai', source: './plugin', version: '1.0.0' },
    { name: 'relai-panel', source: './panel', version: '0.1.0' },
    { name: 'relai-progress', source: './progress', version: '0.1.0' },
  ] });
  f['panel/.claude-plugin/plugin.json'] = '{\n  "name": "relai-panel",\n  "version": "0.1.0"\n}\n';
  f['progress/.claude-plugin/plugin.json'] = '{\n  "name": "relai-progress",\n  "version": "0.1.0"\n}\n';
  f['panel/hooks/pane-parts.tsx'] = "export const TABS = [['commands', pl('Komendy')], ['costs', pl('Koszty')], ['now', pl('Teraz')]] as const\n";
  for (const k of KOMENDY) f['plugin/adapters/claude-code/commands/' + k + '.md'] = '---\ndescription: "Komenda ' + k + '."\n---\n\nTresc.\n';
  f['plugin/adapters/claude-code/hooks/hooks.json'] = JSON.stringify({ hooks: { Stop: [{ hooks: [
    { command: 'node "${CLAUDE_PLUGIN_ROOT}/adapters/claude-code/hooks/alpha.js"' },
    { command: 'node "${CLAUDE_PLUGIN_ROOT}/adapters/claude-code/hooks/beta.js"' },
  ] }] } });
  f['plugin/adapters/claude-code/hooks/alpha.js'] = '// a\n';
  f['plugin/adapters/claude-code/hooks/beta.js'] = '// b\n';
  f['plugin/adapters/claude-code/skills/relai-core/history.md'] = '# historia\n\nWersja 1.0.0 (start).\n';
  f['plugin/adapters/claude-code/MODELE.md'] = LISTA;
  f['plugin/core/prompt/rodziny/nakladka-claude.md'] = NAKLADKA;
  f['README.md'] = [
    '<em>Wersja 1.0.0</em>', '',
    '## Instalacja', '', 'Dwie komendy w terminalu, raz na maszyne.', '',
    '## Na co dzien', '', 'Pięć komend `/relai-*` to skroty.', '',
    '## Panel w Claude Code (early access)', '', 'Dwa osobne pluginy z tego marketplace; kazdy plugin osobno.', '',
    '| Plugin | Co pokazuje |', '|---|---|', '| `relai-panel` (0.1.0) | pasek |', '| `relai-progress` (0.1.0) | postep |', '',
    '## Co pilnuje tylko Claude Code', '', 'Claude Code ma ich dwa; reszta po czesci.', '',
    '| Hook Claude Code | Co robi |', '|---|---|', '| `alpha` | a |', '| `beta` | b |', '',
    '## Licencja', '', 'MIT.', '',
  ].join('\n');
  f['docs/ARTEFAKTY.md'] = '# ARTEFAKTY\n\n## Komendy (5)\n\n| Artefakt | Plik | Wersja | Data | Co | Po co |\n|---|---|---|---|---|---|\n'
    + KOMENDY.map((k) => '| `/' + k + '` | `adapters/claude-code/commands/' + k + '.md` | 1 | 2026-10-01 | start | - |').join('\n') + '\n';
  f['plugin/core/panel/theme.mjs'] = 'export const NAMES = Object.freeze({\n'
    + KOMENDY.map((k) => "  '" + k + "': ['Nazwa " + k + "', 'Opis " + k + "'],").join('\n')
    + "\n});\nexport const BAND = Object.freeze({ plan: {}, postep: {}, cache: {} });\n";
  const opisModu = { name: 'Nazwa', note: 'Zdanie.' };
  for (const jezyk of ['pl', 'en']) f['site/tresc/' + jezyk + '.json'] = JSON.stringify({ mods: { all: { 'relai-panel': opisModu, 'relai-progress': opisModu } } });
  f['site/package.json'] = JSON.stringify({ private: true, type: 'module' });
  f['site/js/konfigurator.js'] = "export const PLUGINY = Object.freeze({ panel: 'relai-panel', postep: 'relai-progress' });\n";
  f['site/narzedzia/fakty.mjs'] = "import { readdirSync } from 'node:fs';\nimport { join } from 'node:path';\n"
    + "export async function collectFacts(root) {\n  return { liczbaKomend: readdirSync(join(root, 'plugin', 'adapters', 'claude-code', 'commands')).length };\n}\n";
  f['site/dane/fakty.json'] = JSON.stringify({ liczbaKomend: 5 });
  const F = 'docs/zasoby/film/zrodla/';
  f[F + 'src/dane/okno.json'] = JSON.stringify({ komendy: KOMENDY, zakladki: ['Komendy', 'Koszty', 'Teraz'] });
  for (const [plik, jezyk] of [['site/wideo/index.html', 'en'], ['site/pl/wideo/index.html', 'pl']]) {
    const adres = 'https://github.com/nowilus/relai/releases/download/v1.0.0/relai-film-' + jezyk + '.mp4';
    f[plik] = '<title>RelAI (1 min 30 s)</title>\n<video controls src="' + adres + '">\n  <a href="' + adres + '">MP4</a>\n</video>\n<p>RelAI, 1 min 30 s.</p>\n';
  }
  f[F + 'src/scenariusz.ts'] = 'export const SCENY: readonly Scena[] = Object.freeze([\n'
    + "  Object.freeze({ id: 'a', tytul: 'A', sekundy: 60.5 }),\n  Object.freeze({ id: 'b', tytul: 'B', sekundy: 29.5 }),\n]);\n";
  f[F + 'src/dane/manifest.json'] = JSON.stringify({ wersja: { wartosc: '1.0.0' }, komendy: { wartosc: 5 }, paski: { wartosc: 3 }, narzedzia: { wartosc: 2 }, narzedziaNazwy: { wartosc: ['Claude Code', 'Codex'] } });
  f['plugin/core/tools/validate-adapters.js'] = "process.stdout.write('ok\\n  + jedna pozycja\\n');\n";
  f['plugin/adapters/codex/generate-skills.js'] = "process.stdout.write('Codex skills (3 plikow), spojne.\\n');\n";
  f['plugin/core/tools/sync-panel-core.js'] = "process.stdout.write('[sync] zgodne: 2 plikow core/panel\\n');\n";
  return f;
}

const doStarego = (tresc) => tresc.replace('"source":"./plugin"', '"source":"./"').replace("join(root, 'plugin', ", 'join(root, ');

function plikiStare() {
  return Object.fromEntries(Object.entries(pliki()).map(([rel, tresc]) => [rel.replace(/^plugin\//, ''), doStarego(tresc)]));
}

function przenies(f) {
  const nowe = pliki();
  fs.mkdirSync(path.join(f.dir, 'plugin', '.claude-plugin'), { recursive: true });
  for (const k of ['adapters', 'core', '.claude-plugin/plugin.json']) git(f.dir, ['mv', k, 'plugin/' + k]);
  for (const rel of ['.claude-plugin/marketplace.json', 'site/narzedzia/fakty.mjs']) f.zapisz(rel, nowe[rel]);
}

function git(dir, args, opcje = {}) {
  const r = spawnSync('git', ['-c', 'user.name=tester', '-c', 'user.email=t@t', '-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false'].concat(args),
    Object.assign({ cwd: dir, encoding: 'utf8' }, opcje));
  if (r.status !== 0 && !opcje.wolnoPorazke) throw new Error('git ' + args.join(' ') + ': ' + r.stderr);
  return opcje.wolnoPorazke ? r : r.stdout;
}

const zapiszW = (dir) => (rel, tresc) => {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), tresc);
};

// Repozytorium startowe powstaje raz na proces i wariant opcji (osiem wywolan gita), a kazdy test
// dostaje wlasna kopie katalogu.
const szablony = new Map();
process.on('exit', () => { for (const d of szablony.values()) fs.rmSync(d, { recursive: true, force: true }); });

function szablon(opcje) {
  const klucz = [Boolean(opcje.narzedzia), opcje.tag !== false, opcje.uklad].join();
  if (!szablony.has(klucz)) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-release-szablon-'));
    szablony.set(klucz, dir);
    zbuduj(dir, opcje);
  }
  return szablony.get(klucz);
}

function zbuduj(dir, opcje) {
  const zapisz = zapiszW(dir);
  git(dir, ['init', '-q', '-b', 'main']);
  for (const [rel, tresc] of Object.entries(opcje.uklad === 'stary' ? plikiStare() : pliki())) zapisz(rel, tresc);
  if (opcje.narzedzia) {
    for (const n of NARZEDZIA) zapisz('plugin/core/tools/' + n, fs.readFileSync(path.join(__dirname, '..', '..', 'tools', n)));
    // Kontrole wydania czytaja progi wieku i poziomy effort z rdzenia (E10).
    zapisz('plugin/core/process/session-signals.js', fs.readFileSync(path.join(__dirname, '..', 'session-signals.js')));
    zapisz('docs/DZIENNIK.md', '# DZIENNIK\n\n## Stan otwartych ryzykow\n\n- brak\n\n## Wpisy\n\n### 2026-10-01 — start\n\nTresc.\n');
  }
  zapisz('.claude/relai/MODELE-claude-code.md', 'list-date: 2026-10-01\n');
  git(dir, ['add', '-A', '--', '.', ':!.claude']);
  git(dir, ['commit', '-q', '-m', 'start']);
  if (opcje.tag !== false) {
    git(dir, ['tag', 'v1.0.0']);
    git(dir, ['tag', 'relai-panel-v0.1.0']);
  }
}

function repo(t, opcje = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-release-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(szablon(opcje), dir, { recursive: true });
  const zapisz = zapiszW(dir);
  const commit = (msg) => { git(dir, ['add', '-A', '--', '.', ':!.claude']); git(dir, ['commit', '-q', '-m', msg || 'zmiana']); };
  const uruchom = (args = []) => {
    const r = spawnSync(process.execPath, [SKRYPT, '--repo', dir, '--json', '--szybko'].concat(args), { encoding: 'utf8' });
    const json = JSON.parse(r.stdout);
    const k = (id) => (json.kontrole || []).find((x) => x.id === id);
    return { kod: r.status, json, k };
  };
  return { dir, zapisz, commit, uruchom, czytaj: (rel) => fs.readFileSync(path.join(dir, rel), 'utf8') };
}

module.exports = { SKRYPT, KOMENDY, pliki, git, repo, przenies };
