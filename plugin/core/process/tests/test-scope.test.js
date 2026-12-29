'use strict';

// Zakres testow (TESTY_I_SPOJNOSC E1): narzedzie test-scope.js na fixturze repozytorium Git
// w katalogu tymczasowym. Sekcje A, B (zalezy od A), C (niezalezna) i Dokumenty (bez testow).
// Kazdy przypadek z punktu 1 zakresu promptu E1 ma osobny test. Narzedzie wolane jako proces,
// tak jak wola je sesja; plik stanu czytany z dysku (dowod efektem, zasada 4).

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const NARZEDZIE = path.join(__dirname, '..', 'test-scope.js');
const SPEC = path.join(__dirname, '..', '..', 'templates', 'SPEC_TESTY.md');

const MAPA = [
  '# TESTY — fixtura',
  '',
  '## Komendy',
  '',
  '| Rodzaj | Komenda pełna | Komenda zakresowa | Dotyczy |',
  '|---|---|---|---|',
  '| jednostkowe | `node --test "test/*.test.js"` | `node --test {pliki}` | * |',
  '',
  '## Mapa sekcji',
  '',
  '| Sekcja | Źródła | Testy jednostkowe | Testy e2e | Skrypty pomiaru | Zależy od |',
  '|---|---|---|---|---|---|',
  '| A | `src/a/**` | `test/a.test.js` | — | — | — |',
  '| B | `src/b/**` | `test/b.test.js` | — | — | A |',
  '| C | `src/c/**` | `test/c.test.js` | — | — | — |',
  '| Dokumenty | `docs/**`, `README.md` | — | — | — | — |',
  '',
  '## Zawsze pełny zestaw',
  '',
  '| Wzorzec | Rodzaj | Powód |',
  '|---|---|---|',
  '| `package.json` | jednostkowe | manifest zależności |',
  '',
].join('\n');

const TEST_ZIELONY = "const test = require('node:test');\ntest('ok', () => {});\n";

function git(dir, args) {
  const r = spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
  if (r.status !== 0) throw new Error('git ' + args.join(' ') + ': ' + r.stderr);
  return r.stdout;
}

function zapisz(dir, rel, tresc) {
  const p = path.join(dir, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, tresc);
}

// Repozytorium w osobnym katalogu-opakowaniu: dowod "nic nie wyszlo poza repo" liczy wpisy
// opakowania, a nie wspolny katalog tymczasowy, do ktorego pisza rownolegle inne testy.
function fixtura(t, opcje) {
  const o = opcje || {};
  const opakowanie = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-test-scope-'));
  t.after(() => fs.rmSync(opakowanie, { recursive: true, force: true }));
  const dir = path.join(opakowanie, 'repo');
  fs.mkdirSync(dir);
  git(dir, ['init', '-q']);
  git(dir, ['config', 'user.email', 'fixtura@example.invalid']);
  git(dir, ['config', 'user.name', 'Fixtura']);
  git(dir, ['config', 'core.autocrlf', 'false']);
  for (const s of ['a', 'b', 'c']) {
    zapisz(dir, 'src/' + s + '/' + s + '.js', 'module.exports = "' + s + '";\n');
    zapisz(dir, 'test/' + s + '.test.js', TEST_ZIELONY);
  }
  zapisz(dir, 'package.json', '{ "name": "fixtura" }\n');
  zapisz(dir, 'README.md', '# Fixtura\n');
  if (o.mapa !== false) zapisz(dir, 'docs/TESTY.md', o.mapa || MAPA);
  git(dir, ['add', '-A']);
  git(dir, ['commit', '-q', '-m', 'start']);
  return { dir, opakowanie };
}

function uruchom(dir, args, opcje) {
  const o = opcje || {};
  const r = spawnSync(process.execPath, [o.narzedzie || NARZEDZIE].concat(args, o.bezRepo ? [] : ['--repo', dir]),
    { cwd: o.cwd || dir, encoding: 'utf8' });
  let json = null;
  try { json = JSON.parse(r.stdout); } catch (_) { /* wyjscie tekstowe */ }
  return { kod: r.status, out: r.stdout, err: r.stderr, json };
}

const plan = (dir, extra) => uruchom(dir, ['plan', '--json'].concat(extra || []));
const komendy = (r) => ((r.json && r.json.komendy) || []);
const sekcjeKomend = (r) => [...new Set(komendy(r).flatMap((k) => k.sekcje))].sort();
const pominieta = (r, sekcja) => ((r.json && r.json.pominiete) || []).find((p) => p.sekcja === sekcja);

function stan(dir) {
  const p = path.join(dir, '.claude', 'relai', 'testy', 'przebiegi.jsonl');
  if (!fs.existsSync(p)) return [];
  return fs.readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
}

function zmien(dir, rel, dopisek) {
  fs.appendFileSync(path.join(dir, rel), dopisek || '// zmiana\n');
}

// --- zakres: zmiana w sekcji, zaleznosci, pominiete -----------------------------------------

test('change in A gives commands for A and dependent B; C is skipped with a reason', (t) => {
  const { dir } = fixtura(t);
  zmien(dir, 'src/a/a.js');
  const r = plan(dir);
  assert.equal(r.kod, 0, r.err);
  assert.deepEqual(sekcjeKomend(r), ['A', 'B']);
  assert.deepEqual(r.json.dotkniete, ['A']);
  assert.deepEqual(r.json.zalezne, ['B']);
  const komenda = komendy(r).find((k) => k.rodzaj === 'jednostkowe');
  assert.equal(komenda.pelna, false);
  assert.match(komenda.komenda, /test\/a\.test\.js/);
  assert.match(komenda.komenda, /test\/b\.test\.js/);
  assert.doesNotMatch(komenda.komenda, /test\/c\.test\.js/);
  const c = pominieta(r, 'C');
  assert.ok(c, 'C nie stoi na liscie pominietych');
  assert.match(c.powod, /nie dotyka/);
});

test('a changed file outside the map counts as shared and is listed as outside the map', (t) => {
  const { dir } = fixtura(t);
  zapisz(dir, 'narzedzia/x.js', '// poza mapa\n');
  git(dir, ['add', 'narzedzia/x.js']);
  git(dir, ['commit', '-q', '-m', 'x']);
  zmien(dir, 'narzedzia/x.js');
  const r = plan(dir);
  assert.equal(r.kod, 0, r.err);
  assert.deepEqual(r.json.pozaMapa, ['narzedzia/x.js']);
  const k = komendy(r).find((x) => x.rodzaj === 'jednostkowe');
  assert.ok(k && k.pelna, 'plik poza mapa nie poszerzyl zakresu do pelnego zestawu');
  assert.equal(k.komenda, 'node --test "test/*.test.js"');
});

test('an untracked file enters the scope like a changed one', (t) => {
  const { dir } = fixtura(t);
  zapisz(dir, 'src/c/nowy.js', '// nowy\n');
  const r = plan(dir);
  assert.equal(r.kod, 0, r.err);
  assert.deepEqual(r.json.dotkniete, ['C']);
  assert.deepEqual(sekcjeKomend(r), ['C']);
});

test('a pattern from the always-full table gives the full command of its kind', (t) => {
  const { dir } = fixtura(t);
  zmien(dir, 'package.json', '\n');
  const r = plan(dir);
  assert.equal(r.kod, 0, r.err);
  const k = komendy(r).find((x) => x.rodzaj === 'jednostkowe');
  assert.ok(k && k.pelna);
  assert.equal(k.komenda, 'node --test "test/*.test.js"');
  assert.ok(r.json.delegacja.wyzwalacze.some((w) => /wspolny/.test(w)));
});

test('a change only in documents gives no commands and a no-section reason', (t) => {
  const { dir } = fixtura(t);
  zmien(dir, 'README.md', 'tekst\n');
  const r = plan(dir);
  assert.equal(r.kod, 0, r.err);
  assert.deepEqual(komendy(r), []);
  assert.deepEqual(r.json.pozaMapa, []);
  assert.match(r.json.zdanie, /nie uruchamiam nic/);
});

// E14 (POMIAR_E14.md): sesje robily plan i od razu testy, bez zdania do czlowieka. Linia szkicu mowi
// wiec, co z nim zrobic; poczatek "Szkic zdania" zostaje, bo nazywa go skill (test-scope.md, krok 3).
test('plan text tells to send the draft sentence to the person before the first command', (t) => {
  const { dir } = fixtura(t);
  zmien(dir, 'src/a/a.js', 'module.exports = "a2";\n');
  const r = spawnSync(process.execPath, [NARZEDZIE, 'plan'], { cwd: dir, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const linia = r.stdout.split('\n').find((l) => l.startsWith('Szkic zdania'));
  assert.match(linia, /^Szkic zdania \(napisz je teraz czlowiekowi w tekscie, przed pierwsza komenda: .* linia "Zakres" w raporcie go nie zastepuje\): Zakres testow: /);
  assert.match(r.stdout, /^Komendy do uruchomienia: 1 \(dopiero po zdaniu do czlowieka z ostatniej linii\)$/m);
  git(dir, ['checkout', '--', 'src/a/a.js']);
  const pusty = spawnSync(process.execPath, [NARZEDZIE, 'plan'], { cwd: dir, encoding: 'utf8' });
  assert.match(pusty.stdout, /^Komendy do uruchomienia: 0$/m);
});

// --- przebiegi: record i "bez zmian od przebiegu" --------------------------------------------

test('plan, real run, green record, second plan: zero commands and an empty git diff proof', (t) => {
  const { dir } = fixtura(t);
  zmien(dir, 'src/a/a.js');
  const r1 = plan(dir);
  const k = komendy(r1)[0];
  const args = k.komenda.split(' ').slice(1).map((a) => a.replace(/^"|"$/g, ''));
  const przebieg = spawnSync(process.execPath, args, { cwd: dir, encoding: 'utf8' });
  assert.equal(przebieg.status, 0, przebieg.stdout + przebieg.stderr);
  const rec = uruchom(dir, ['record', '--rodzaj', 'jednostkowe', '--sekcje', k.sekcje.join(','),
    '--komenda', k.komenda, '--kod', String(przebieg.status)]);
  assert.equal(rec.kod, 0, rec.err);
  const r2 = plan(dir);
  assert.equal(r2.kod, 0, r2.err);
  assert.deepEqual(komendy(r2), []);
  for (const s of ['A', 'B']) {
    const p = pominieta(r2, s);
    assert.ok(p, s + ' nie stoi na liscie pominietych');
    assert.match(p.powod, /^bez zmian od przebiegu/);
    assert.match(p.dowod, /^git diff --stat /);
    const dowod = spawnSync('git', p.dowodArgs, { cwd: dir, encoding: 'utf8' });
    assert.equal(dowod.status, 0, dowod.stderr);
    assert.equal(dowod.stdout, '', 'dowod git diff --stat nie jest pusty');
  }
});

test('a red record does not skip the section on the next plan', (t) => {
  const { dir } = fixtura(t);
  zmien(dir, 'src/c/c.js');
  const r1 = plan(dir);
  const k = komendy(r1)[0];
  uruchom(dir, ['record', '--rodzaj', 'jednostkowe', '--sekcje', 'C', '--komenda', k.komenda, '--kod', '1']);
  const r2 = plan(dir);
  assert.deepEqual(sekcjeKomend(r2), ['C']);
  assert.equal(pominieta(r2, 'C'), undefined);
});

test('a change in A after a green run of B brings B back (fingerprint covers dependencies)', (t) => {
  const { dir } = fixtura(t);
  zmien(dir, 'src/b/b.js');
  const r1 = plan(dir);
  assert.deepEqual(sekcjeKomend(r1), ['B']);
  uruchom(dir, ['record', '--rodzaj', 'jednostkowe', '--sekcje', 'B', '--komenda', komendy(r1)[0].komenda, '--kod', '0']);
  assert.deepEqual(komendy(plan(dir)), []);
  zmien(dir, 'src/a/a.js');
  const r3 = plan(dir);
  assert.deepEqual(sekcjeKomend(r3), ['A', 'B']);
});

test('--pelny with a reason and --zamkniecie are written into the decision and distinguishable', (t) => {
  const { dir } = fixtura(t);
  zmien(dir, 'src/c/c.js');
  const p = plan(dir, ['--pelny', 'czlowiek prosi o wszystko']);
  assert.equal(p.kod, 0, p.err);
  assert.ok(komendy(p).every((k) => k.pelna));
  const z = plan(dir, ['--zamkniecie']);
  assert.equal(z.kod, 0, z.err);
  assert.ok(komendy(z).find((k) => k.rodzaj === 'jednostkowe').pelna);
  const decyzje = stan(dir).filter((l) => l.typ === 'decyzja');
  assert.equal(decyzje.length, 2);
  assert.deepEqual(decyzje[0].pelny, { powod: 'czlowiek prosi o wszystko' });
  assert.equal(decyzje[0].zamkniecie, false);
  assert.equal(decyzje[1].pelny, null);
  assert.equal(decyzje[1].zamkniecie, true);
  assert.deepEqual(decyzje[1].zbior, ['src/c/c.js']);
  assert.match(decyzje[1].odciskZbioru, /^[0-9a-f]{16}$/);
});

test('record without a required field ends with code 3 and writes nothing', (t) => {
  const { dir } = fixtura(t);
  const r = uruchom(dir, ['record', '--rodzaj', 'jednostkowe', '--sekcje', 'A', '--komenda', 'node --test x']);
  assert.equal(r.kod, 3);
  assert.match(r.err, /--kod/);
  assert.deepEqual(stan(dir), []);
});

test('a damaged state file means no recorded run, never a reason to skip', (t) => {
  const { dir } = fixtura(t);
  zmien(dir, 'src/a/a.js');
  zapisz(dir, '.claude/relai/testy/przebiegi.jsonl', '{"typ":"przebieg", uszkodzone\n');
  const r = plan(dir);
  assert.equal(r.kod, 0, r.err);
  assert.deepEqual(sekcjeKomend(r), ['A', 'B']);
});

// --- check ----------------------------------------------------------------------------------

test('check: complete map gives 0; a new test file without a row gives 1 and its name', (t) => {
  const { dir } = fixtura(t);
  assert.equal(uruchom(dir, ['check']).kod, 0);
  zapisz(dir, 'test/d.test.js', TEST_ZIELONY);
  const r = uruchom(dir, ['check']);
  assert.equal(r.kod, 1);
  assert.match(r.out, /test\/d\.test\.js/);
});

test('check: a map pattern without a matching file gives 1 and the pattern', (t) => {
  const mapa = MAPA.replace('| C | `src/c/**` |', '| C | `src/c/**`, `src/zzz/**` |');
  const { dir } = fixtura(t, { mapa });
  const r = uruchom(dir, ['check']);
  assert.equal(r.kod, 1);
  assert.match(r.out, /src\/zzz\/\*\*/);
});

test('check: a source file outside every section gives 1 and its name', (t) => {
  const { dir } = fixtura(t);
  zapisz(dir, 'lib/sierota.js', '// zrodlo bez sekcji\n');
  const r = uruchom(dir, ['check']);
  assert.equal(r.kod, 1);
  assert.match(r.out, /lib\/sierota\.js/);
});

// --- kody wyjscia 2, 3, 4 --------------------------------------------------------------------

test('code 2: no map', (t) => {
  const { dir } = fixtura(t, { mapa: false });
  const r = uruchom(dir, ['plan']);
  assert.equal(r.kod, 2);
  assert.match(r.err + r.out, /docs\/TESTY\.md/);
});

test('code 3: unreadable map names the line', (t) => {
  const mapa = MAPA.replace('| C | `src/c/**` | `test/c.test.js` | — | — | — |', '| C | `src/c/**` | `test/c.test.js` | — | — | Z |');
  const { dir } = fixtura(t, { mapa });
  const r = uruchom(dir, ['plan']);
  assert.equal(r.kod, 3);
  const linia = mapa.split('\n').findIndex((l) => l.startsWith('| C |')) + 1;
  assert.match(r.err, new RegExp('linia ' + linia + '\\b'));
});

test('code 4: git unavailable does not look like "no changes"', (t) => {
  const katalog = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-test-scope-bez-git-'));
  t.after(() => fs.rmSync(katalog, { recursive: true, force: true }));
  zapisz(katalog, 'docs/TESTY.md', MAPA);
  const r = uruchom(katalog, ['plan']);
  assert.equal(r.kod, 4);
  const tekst = r.out + r.err;
  assert.match(tekst, /git/);
  assert.doesNotMatch(tekst, /bez zmian|brak zmian|nic do uruchomienia|nie uruchamiam nic/i);
});

test('an unknown kind gives code 3 without guessing', (t) => {
  const mapa = MAPA.replace('| `package.json` | jednostkowe |', '| `package.json` | unit |');
  const { dir } = fixtura(t, { mapa });
  const r = uruchom(dir, ['plan']);
  assert.equal(r.kod, 3);
  assert.match(r.err, /unit/);
});

test('two command rows of one kind for the same section give code 3 instead of a silent first pick', (t) => {
  const mapa = MAPA.replace('| jednostkowe | `node --test "test/*.test.js"` | `node --test {pliki}` | * |',
    '| jednostkowe | `node --test "test/*.test.js"` | `node --test {pliki}` | * |\n'
    + '| jednostkowe | `node --test test/a.test.js` | — | A |\n'
    + '| jednostkowe | `npx inny test/a.test.js` | — | A |');
  const { dir } = fixtura(t, { mapa });
  const r = uruchom(dir, ['plan']);
  assert.equal(r.kod, 3);
  assert.match(r.err, /"A"/);
  const jeden = MAPA.replace('| jednostkowe | `node --test "test/*.test.js"` | `node --test {pliki}` | * |',
    '| jednostkowe | `node --test "test/*.test.js"` | `node --test {pliki}` | * |\n| jednostkowe | `node --test test/a.test.js` | — | A |');
  const f2 = fixtura(t, { mapa: jeden });
  assert.equal(uruchom(f2.dir, ['plan']).kod, 0, 'kontrola: wiersz wlasny obok "*" jest dozwolony');
});

test('a table header in different wording gives code 3', (t) => {
  const mapa = MAPA.replace('| Komenda zakresowa |', '| Komenda wąska |');
  const { dir } = fixtura(t, { mapa });
  const r = uruchom(dir, ['check']);
  assert.equal(r.kod, 3);
  assert.match(r.err, /linia 5\b/);
});

test('a map with CRLF line endings gives the same result as LF', (t) => {
  const lf = fixtura(t);
  const crlf = fixtura(t, { mapa: MAPA.replace(/\n/g, '\r\n') });
  for (const f of [lf, crlf]) zmien(f.dir, 'src/a/a.js');
  const a = plan(lf.dir);
  const b = plan(crlf.dir);
  assert.equal(b.kod, 0, b.err);
  assert.deepEqual(komendy(b), komendy(a));
  assert.deepEqual(b.json.pominiete.map((p) => p.sekcja), a.json.pominiete.map((p) => p.sekcja));
});

// --- draft ----------------------------------------------------------------------------------

test('draft without a map lists test files grouped by directory', (t) => {
  const { dir } = fixtura(t, { mapa: false });
  zapisz(dir, 'e2e/logowanie.spec.ts', '// e2e\n');
  const r = uruchom(dir, ['draft', '--json']);
  assert.equal(r.kod, 0, r.err);
  const grupy = Object.fromEntries(r.json.katalogi.map((k) => [k.katalog, k.pliki]));
  assert.deepEqual(grupy.test, ['test/a.test.js', 'test/b.test.js', 'test/c.test.js']);
  assert.deepEqual(grupy.e2e, ['e2e/logowanie.spec.ts']);
  assert.ok(r.json.komendy.some((k) => /node --test/.test(k)));
});

test('draft in a repository without tests ends with code 2', (t) => {
  const { dir } = fixtura(t, { mapa: false });
  for (const s of ['a', 'b', 'c']) git(dir, ['rm', '-q', 'test/' + s + '.test.js']);
  assert.equal(uruchom(dir, ['draft']).kod, 2);
});

// --- dowody negatywne (zasada 3) -------------------------------------------------------------

test('four subcommands leave tracked files untouched and write only under .claude/relai/testy/', (t) => {
  const { dir, opakowanie } = fixtura(t);
  zmien(dir, 'src/a/a.js');
  git(dir, ['add', '-A']);
  git(dir, ['commit', '-q', '-m', 'zmiana A']);
  const przed = git(dir, ['status', '--short', '--untracked-files=all']);
  assert.equal(przed, '', 'kontrola pozytywna: fixtura ma byc czysta przed przebiegiem');
  plan(dir, ['--base', 'HEAD~1']);
  uruchom(dir, ['record', '--rodzaj', 'jednostkowe', '--sekcje', 'A,B', '--komenda', 'node --test x', '--kod', '0']);
  uruchom(dir, ['check']);
  uruchom(dir, ['draft']);
  const linie = git(dir, ['status', '--short', '--untracked-files=all']).split('\n').filter(Boolean);
  assert.ok(linie.length > 0, 'kontrola pozytywna: plik stanu powinien powstac');
  for (const l of linie) assert.match(l, /^\?\? \.claude\/relai\/testy\//, 'zmiana poza plikiem stanu: ' + l);
  assert.deepEqual(fs.readdirSync(opakowanie), ['repo']);
});

test('a trap command written in the map is never executed', (t) => {
  const pulapka = "node -e \"require('fs').writeFileSync('PULAPKA','x')\"";
  const mapa = MAPA.replace('`node --test "test/*.test.js"`', '`' + pulapka + '`')
    .replace('`node --test {pliki}`', '`' + pulapka + ' {pliki}`');
  const { dir } = fixtura(t, { mapa });
  zmien(dir, 'src/a/a.js');
  const r = plan(dir, ['--pelny', 'pulapka']);
  assert.equal(r.kod, 0, r.err);
  assert.ok(komendy(r).some((k) => k.komenda.includes('PULAPKA')), 'kontrola pozytywna: komenda-pulapka w wyniku');
  uruchom(dir, ['check']);
  assert.equal(fs.existsSync(path.join(dir, 'PULAPKA')), false);
});

test('a pattern with .. in the map is refused and nothing is written outside the repository', (t) => {
  const mapa = MAPA.replace('| C | `src/c/**` |', '| C | `../poza/**` |');
  const { dir, opakowanie } = fixtura(t, { mapa });
  zmien(dir, 'src/a/a.js');
  const r = uruchom(dir, ['plan']);
  assert.equal(r.kod, 3);
  assert.match(r.err, /\.\./);
  assert.deepEqual(fs.readdirSync(opakowanie), ['repo']);
  assert.equal(fs.existsSync(path.join(dir, '.claude')), false);
});

test('the tool source calls git without a shell', () => {
  const zrodlo = fs.readFileSync(NARZEDZIE, 'utf8');
  assert.ok(/spawnSync\('git'/.test(zrodlo), 'kontrola pozytywna: git wolany przez spawnSync');
  assert.doesNotMatch(zrodlo, /shell:\s*true/);
  // RegExp.prototype.exec (".exec(") to nie proces — wzorzec celuje w child_process.exec*.
  assert.doesNotMatch(zrodlo, /\bexecSync\b|\bexecFile|(?<![.\w])exec\(/);
  assert.match('exec(cmd)', /(?<![.\w])exec\(/, 'kontrola pozytywna: gole exec( trafia');
  assert.doesNotMatch('/x/.exec(t)', /(?<![.\w])exec\(/, 'kontrola: metoda RegExp nie trafia');
});

// --- kopia w projekcie i przyklad specyfikacji -----------------------------------------------

// provisionTemplates to droga hooka startu sesji: kopiuje szablony i liste NARZEDZIA (provisionTools).
test('session-start provisioning copies test-scope.js and the copy runs plan without access to core/', (t) => {
  const core = require('../session-signals.js');
  const { dir } = fixtura(t);
  zmien(dir, 'src/a/a.js');
  assert.ok(core.provisionTemplates(dir) > 0, 'kontrola pozytywna: prowizja skopiowala pliki');
  const kopia = path.join(dir, '.claude', 'relai', 'tools', 'test-scope.js');
  assert.ok(fs.existsSync(kopia), 'brak kopii .claude/relai/tools/test-scope.js');
  const r = uruchom(dir, ['plan', '--json'], { narzedzie: kopia, bezRepo: true, cwd: dir });
  assert.equal(r.kod, 0, r.err);
  assert.deepEqual(sekcjeKomend(r), ['A', 'B']);
});

// Pliki fixtury z wzorcow przykladu: '**/' znika, '*' zamienia sie na 'x', '**' na koncu na 'x'.
function plikZWzorca(wzorzec) {
  return wzorzec.replace(/\*\*\//g, '').replace(/\*\*$/, 'x').replace(/\*/g, 'x');
}

test('the example map from SPEC_TESTY.md passes check', (t) => {
  assert.ok(fs.existsSync(SPEC), 'brak core/templates/SPEC_TESTY.md');
  const tekst = fs.readFileSync(SPEC, 'utf8').replace(/\r\n/g, '\n');
  const m = /<!-- przyklad-mapy -->\n```markdown\n([\s\S]*?)\n```/.exec(tekst);
  assert.ok(m, 'brak bloku przykladu oznaczonego <!-- przyklad-mapy -->');
  const { dir } = fixtura(t, { mapa: m[1] + '\n' });
  for (const rel of git(dir, ['ls-files']).split('\n').filter(Boolean)) {
    if (rel !== 'docs/TESTY.md') git(dir, ['rm', '-q', rel]);
  }
  const wzorce = [...m[1].matchAll(/`([^`\s]+)`/g)].map((x) => x[1]).filter((w) => /[/*.]/.test(w) && !/[{}"]/.test(w));
  assert.ok(wzorce.length >= 5, 'kontrola pozytywna: przyklad niesie wzorce');
  for (const w of wzorce) zapisz(dir, plikZWzorca(w), '// x\n');
  const r = uruchom(dir, ['check']);
  assert.equal(r.kod, 0, r.out + r.err);
});

// --- TESTY_I_SPOJNOSC E5, Aneks B: werdykt progu delegacji z wiersza "Zakres testow" -------------

function zUstawieniami(t, wartosc) {
  const { dir } = fixtura(t);
  zapisz(dir, 'docs/USTAWIENIA.md', '# USTAWIENIA\n\n| Data | Czego dotyczy | Decyzja |\n|---|---|---|\n'
    + (wartosc === null ? '' : '| 2026-12-19 | Zakres testów | ' + wartosc + ' |\n'));
  git(dir, ['add', '-A']);
  git(dir, ['commit', '-q', '-m', 'ustawienia']);
  return dir;
}

function delegacja(dir, pliki) {
  for (const p of pliki) zmien(dir, p);
  const r = plan(dir);
  assert.equal(r.kod, 0, r.err);
  return { d: r.json.delegacja, tekst: uruchom(dir, ['plan']).out };
}

test('Aneks B: plan gives the delegation verdict for every value of the Zakres testow row', (t) => {
  // Brak wiersza = od 2 sekcji: jedna sekcja -> sesja, dwie -> subagent.
  const jedna = delegacja(zUstawieniami(t, null), ['src/a/a.js']);
  assert.equal(jedna.d.wymagana, false, 'brak wiersza, 1 sekcja');
  assert.equal(jedna.d.werdykt, 'sesja');
  const dwie = delegacja(zUstawieniami(t, null), ['src/a/a.js', 'src/c/c.js']);
  assert.equal(dwie.d.wymagana, true, 'brak wiersza, 2 sekcje');
  assert.equal(dwie.d.werdykt, 'subagent');
  assert.match(dwie.d.powod, /od 2 sekcji/);
  assert.match(dwie.tekst, /^Delegacja: sekcji dotknietych 2; wyzwalacze: brak; werdykt: subagent \(/m);

  const prog3 = delegacja(zUstawieniami(t, 'włączony · delegacja: od 3 sekcji'), ['src/a/a.js', 'src/c/c.js']);
  assert.equal(prog3.d.werdykt, 'sesja', 'od 3 sekcji, 2 dotkniete');
  assert.match(prog3.d.powod, /od 3 sekcji/);

  const zawsze = delegacja(zUstawieniami(t, 'włączony · delegacja: zawsze'), ['src/a/a.js']);
  assert.equal(zawsze.d.werdykt, 'subagent', 'zawsze');

  const nigdy = delegacja(zUstawieniami(t, 'wlaczony · delegacja: nigdy'), ['package.json']);
  assert.ok(nigdy.d.wyzwalacze.length > 0, 'kontrola: plik wspolny jest wyzwalaczem');
  assert.equal(nigdy.d.werdykt, 'sesja', 'nigdy wygrywa z wyzwalaczem');
  assert.equal(nigdy.d.wymagana, false);

  const wyzwalacz = delegacja(zUstawieniami(t, null), ['package.json']);
  assert.equal(wyzwalacz.d.werdykt, 'subagent', 'wyzwalacz bez progu');

  const obca = delegacja(zUstawieniami(t, 'coś innego'), ['src/a/a.js', 'src/c/c.js']);
  assert.equal(obca.d.werdykt, 'subagent', 'wartosc spoza listy = od 2 sekcji');

  const en = delegacja(zUstawieniami(t, 'on · delegation: from 3 sections'), ['src/a/a.js', 'src/c/c.js']);
  assert.equal(en.d.werdykt, 'sesja', 'brzmienie angielskie');

  const wyl = delegacja(zUstawieniami(t, 'wyłączony'), ['src/a/a.js', 'src/c/c.js']);
  assert.equal(wyl.d.werdykt, 'sesja', 'wylaczony');
  assert.match(wyl.d.powod, /wylaczony/);
});
