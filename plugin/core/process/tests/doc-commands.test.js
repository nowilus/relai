'use strict';

// Polecenia i linki w zywych dokumentach prowadza do plikow, ktore sa (LEKKA_INSTALACJA E5, ryzyko R7).
// Po przeniesieniu warstwy wykonawczej do plugin/ stare polecenie "node core/..." konczylo sie u czytelnika
// brakiem pliku. Dziennik, archiwa, zamkniete plany i odnogi sa zapisem przeszlosci i zostaja poza kontrola.

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const { REPO_ROOT, PLUGIN_DIR } = require('../../tools/plugin-root.js');
const { provisionTemplates } = require('../session-signals.js');

const HISTORIA = [
  /^docs\/(archiwum|plany|fixy|przeglad-[^/]+)\//,
  /^docs\/(DZIENNIK|LEKCJE|DECYZJE|AUDYT_[^/]+)\.md$/,
  /\/relai-core\/history\.md$/,
  /\/fixtures\//,
];
// Ponizej tego naglowka PULAPKI.md trzyma wpisy wycofane, z poleceniami z ich czasu.
const WYCOFANE = /^## Nieaktualne\s*$/m;

const POLECENIE = /\bnode\s+(?:--test\s+)?["']?([^\s"'`|]+\.(?:js|mjs|cjs)(?!\w)|[^\s"'`|]+\*[^\s"'`|]*)/g;
const LINK = /\]\(([^)\s]+)\)/g;
const PRZEDROSTEK_REPO = /^(?:<[^>]*relai[^>]*>|[A-Za-z]:\/Narzedzia\/relai|~\/narzedzia\/relai)\//i;
const PRZEDROSTEK_PLUGINU = /^(?:<installPath>|\$relai|\$\{CLAUDE_PLUGIN_ROOT\}|<plugin>)\//;
const KOPIA_PROJEKTU = '.claude/relai/';
const WARSTWA = ['core', 'adapters', 'hooks'];

const jest = (...czesci) => fs.existsSync(path.join(REPO_ROOT, ...czesci));

// Projekt z kopia narzedzi zalozona tak, jak robi to hook startu: nazwy w kopii bywaja inne niz w pluginie.
const PROJEKT = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-doc-commands-'));
provisionTemplates(PROJEKT);
test.after(() => fs.rmSync(PROJEKT, { recursive: true, force: true }));

// Sciezka polecenia -> pelna sciezka; null = polecenie spoza repozytorium (np. skrypt w podkatalogu).
function celPolecenia(zapis) {
  const p = zapis.replace(/\\/g, '/');
  if (PRZEDROSTEK_REPO.test(p)) return path.join(REPO_ROOT, p.replace(PRZEDROSTEK_REPO, ''));
  if (PRZEDROSTEK_PLUGINU.test(p)) return path.join(REPO_ROOT, p.replace(PRZEDROSTEK_PLUGINU, PLUGIN_DIR + '/'));
  if (p.startsWith(KOPIA_PROJEKTU)) return path.join(PROJEKT, p);
  if (!p.includes('/') || /[<>{}$]/.test(p)) return null;
  const pierwszy = p.split('/')[0];
  if (['', '.', '..'].includes(pierwszy)) return null; // "./x.js" i "/usr/x.js" licza sie od folderu czytelnika
  return WARSTWA.includes(pierwszy) || jest(pierwszy) ? path.join(REPO_ROOT, p) : null;
}

// Wzorzec z gwiazdka: sprawdzamy katalog przed pierwsza gwiazdka.
const bezGwiazdki = (p) => (p.includes('*') ? path.dirname(p.slice(0, p.indexOf('*') + 1)) : p);

function martwePolecenia(rel, tekst) {
  const zywy = rel === 'docs/PULAPKI.md' ? tekst.split(WYCOFANE)[0] : tekst;
  const polecenia = [...zywy.matchAll(POLECENIE)].map((m) => ({ zapis: m[1], cel: celPolecenia(m[1]) }));
  const sprawdzone = polecenia.filter((p) => p.cel);
  const martwe = sprawdzone.filter((p) => !fs.existsSync(bezGwiazdki(p.cel))).map((p) => rel + ': node ' + p.zapis);
  return { sprawdzonych: sprawdzone.length, martwe };
}

// Linki wzgledne poza blokami i wstawkami kodu; tam stoja przyklady, nie odsylacze.
function martweLinki(rel, tekst) {
  const proza = tekst.replace(/^\s*```[\s\S]*?^\s*```/gm, '').replace(/`[^`\n]*`/g, '');
  const linki = [...proza.matchAll(LINK)].map((m) => m[1])
    .filter((l) => !/^(?:[a-z]+:|#)/i.test(l) && !/[<>{}]/.test(l));
  const martwe = linki.filter((l) => !jest(path.dirname(rel), decodeURI(l.split('#')[0])))
    .map((l) => rel + ': ' + l);
  return { sprawdzonych: linki.length, martwe };
}

function zyweDokumenty() {
  const r = spawnSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '*.md', '*.mdc'],
    { cwd: REPO_ROOT, encoding: 'utf8', windowsHide: true });
  assert.equal(r.status, 0, 'git ls-files: ' + r.stderr);
  return [...new Set(r.stdout.split('\0'))].filter((p) => p && jest(p) && !HISTORIA.some((re) => re.test(p)));
}

function przejdz(dokumenty, kontrola) {
  const wyniki = dokumenty.map((rel) => kontrola(rel, fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8').replace(/\r\n/g, '\n')));
  return { sprawdzonych: wyniki.reduce((s, w) => s + w.sprawdzonych, 0), martwe: wyniki.flatMap((w) => w.martwe) };
}

test('zywe dokumenty: zadne polecenie nie prowadzi do nieistniejacego pliku', () => {
  const dokumenty = zyweDokumenty();
  for (const wymagany of ['README.md', 'docs/INSTALACJA.md', 'docs/KOMENDY.md', 'plugin/adapters/cursor/README.md']) {
    assert.ok(dokumenty.includes(wymagany), wymagany + ' poza kontrola');
  }
  const r = przejdz(dokumenty, martwePolecenia);
  assert.deepEqual(r.martwe, []);
  assert.ok(r.sprawdzonych > 100, 'sprawdzonych polecen: ' + r.sprawdzonych);
});

test('dokumenty dla czlowieka: zaden link wzgledny nie jest martwy', () => {
  // Specyfikacje, skille i komendy niosa przyklady linkow z cudzych projektow, wiec tu ich nie ma.
  const dokumenty = zyweDokumenty().filter((p) => !/^plugin\/(core\/[^/]+\/|adapters\/[^/]+\/(skills|commands|agents|rules)\/)/.test(p));
  const r = przejdz(dokumenty, martweLinki);
  assert.deepEqual(r.martwe, []);
  assert.ok(r.sprawdzonych > 100, 'sprawdzonych linkow: ' + r.sprawdzonych);
});

const STARE = [
  'node core/tools/release-check.js --json',
  'node adapters/cursor/install.js <projekt>',
  'node C:/Narzedzia/relai/adapters/cursor/install.js <projekt>',
  'node <RelAI>/core/guardrails/install-precommit.js <katalog>',
  'node "$relai\\core\\tools\\nie-ma.js" status',
  'node .claude/relai/tools/nie-ma.js raport',
  'node --test "core/process/tests/*.test.js"',
];
for (const polecenie of STARE) {
  test('podlozone polecenie jest wykryte: ' + polecenie, () => {
    assert.equal(martwePolecenia('docs/X.md', 'Uruchom `' + polecenie + '`.\n').martwe.length, 1);
  });
}

const DOBRE = [
  'node plugin/core/tools/release-check.js --json',
  'node C:/Narzedzia/relai/plugin/adapters/cursor/install.js <projekt>',
  'node "$relai\\core\\tools\\relai-scope.js" status',
  'node .claude/relai/tools/test-scope.js plan',
  'node --test "plugin/core/process/tests/*.test.js"',
];
test('polecenia z biezacego ukladu przechodza i sa policzone', () => {
  const r = martwePolecenia('docs/X.md', DOBRE.map((p) => '`' + p + '`').join('\n'));
  assert.deepEqual(r, { sprawdzonych: DOBRE.length, martwe: [] });
});

test('polecenie spoza repozytorium nie jest oceniane, a wycofane wpisy pulapek sa pominiete', () => {
  assert.equal(martwePolecenia('docs/X.md', '`node skrypty/kontrola.mjs`, `node -e "1"`, `node <skill-dir>/x.mjs`, `node ./x.js`, `node ../x.js`, `node /usr/x.js`, `node site/x.json`').sprawdzonych, 0);
  const pulapki = '`node core/a.js`\n\n## Nieaktualne\n\n`node core/b.js`\n';
  assert.deepEqual(martwePolecenia('docs/PULAPKI.md', pulapki).martwe, ['docs/PULAPKI.md: node core/a.js']);
});

test('podlozony martwy link jest wykryty, a link w kodzie i adres sieciowy nie', () => {
  const tekst = '[a](../core/README.md) [b](KOMENDY.md#x) [c](https://example.com/x) `[d](nie-ma.md)`\n';
  assert.deepEqual(martweLinki('docs/X.md', tekst), { sprawdzonych: 2, martwe: ['docs/X.md: ../core/README.md'] });
});
