'use strict';

// TESTY_I_SPOJNOSC E5: rdzen werdyktu ostrzezenia przed pelnym zestawem (core/process/test-guard.js).
// Fixtura: repozytorium Git z markerem RelAI i mapa docs/TESTY.md (jednostkowe + e2e). Decyzje
// zapisuje prawdziwe narzedzie test-scope.js (proces), werdykt czyta ten sam plik stanu.
// Kazdy przypadek "cisza" ma w tym samym tescie kontrole pozytywna (zasada 3, zasada 5).

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const GUARD = path.join(ROOT, 'core', 'process', 'test-guard.js');
const NARZEDZIE = path.join(ROOT, 'core', 'process', 'test-scope.js');
const DONE_CHECK = path.join(ROOT, 'adapters', 'claude-code', 'skills', 'relai-core', 'done-check.md');
const { werdykt, DOMYSLNE_KOMENDY } = require(GUARD);

const PELNA = 'node --test "test/*.test.js"';
const E2E = 'npx playwright test';
const MAPA = [
  '# TESTY — fixtura',
  '',
  '## Komendy',
  '',
  '| Rodzaj | Komenda pełna | Komenda zakresowa | Dotyczy |',
  '|---|---|---|---|',
  '| jednostkowe | `' + PELNA + '` | `node --test {pliki}` | * |',
  '| e2e | `' + E2E + '` | — | * |',
  '',
  '## Mapa sekcji',
  '',
  '| Sekcja | Źródła | Testy jednostkowe | Testy e2e | Skrypty pomiaru | Zależy od |',
  '|---|---|---|---|---|---|',
  '| A | `src/a/**` | `test/a.test.js` | `e2e/a.spec.js` | — | — |',
  '| B | `src/b/**` | `test/b.test.js` | — | — | — |',
  '| Dokumenty | `docs/**` | — | — | — | — |',
  '',
  '## Zawsze pełny zestaw',
  '',
  '| Wzorzec | Rodzaj | Powód |',
  '|---|---|---|',
  '| `package.json` | jednostkowe | manifest |',
  '',
].join('\n');
const USTAWIENIA = '# USTAWIENIA\n\nWersja RelAI: 3.10.0 · zainicjowano: 2026-12-19\n\n| Data | Czego dotyczy | Decyzja |\n|---|---|---|\n';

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

function fixtura(t, opcje) {
  const o = opcje || {};
  const opakowanie = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-e5-guard-'));
  t.after(() => fs.rmSync(opakowanie, { recursive: true, force: true }));
  const dir = path.join(opakowanie, 'repo');
  fs.mkdirSync(dir);
  git(dir, ['init', '-q']);
  git(dir, ['config', 'user.email', 'fixtura@example.invalid']);
  git(dir, ['config', 'user.name', 'Fixtura']);
  git(dir, ['config', 'core.autocrlf', 'false']);
  zapisz(dir, 'docs/USTAWIENIA.md', USTAWIENIA + (o.wiersze || ''));
  for (const s of ['a', 'b']) {
    zapisz(dir, 'src/' + s + '/' + s + '.js', 'module.exports = "' + s + '";\n');
    zapisz(dir, 'test/' + s + '.test.js', "require('node:test')('ok', () => {});\n");
  }
  zapisz(dir, 'e2e/a.spec.js', '// e2e\n');
  zapisz(dir, 'package.json', '{ "name": "fixtura" }\n');
  if (o.mapa !== false) zapisz(dir, 'docs/TESTY.md', MAPA);
  git(dir, ['add', '-A']);
  git(dir, ['commit', '-q', '-m', 'start']);
  return dir;
}

function plan(dir, extra) {
  const r = spawnSync(process.execPath, [NARZEDZIE, 'plan', '--repo', dir].concat(extra || []), { cwd: dir, encoding: 'utf8' });
  assert.equal(r.status, 0, 'plan konczy sie kodem 0: ' + r.stderr);
}

const zmien = (dir, rel) => fs.appendFileSync(path.join(dir, rel), '// zmiana\n');
const ostrzega = (dir, polecenie) => werdykt(polecenie, dir).ostrzez;

test('full command without a decision warns; after plan --pelny it is silent; the scoped command is silent in both states', (t) => {
  const dir = fixtura(t);
  zmien(dir, 'src/a/a.js');
  const przed = werdykt(PELNA, dir);
  assert.equal(przed.ostrzez, true, 'komenda pelna bez decyzji');
  assert.match(przed.tekst, /test-scope\.js plan/);
  assert.match(przed.tekst, /--pelny/);
  assert.equal(ostrzega(dir, 'node --test test/a.test.js'), false, 'zakresowa bez decyzji');

  plan(dir, ['--pelny', 'prosba czlowieka']);
  assert.equal(ostrzega(dir, PELNA), false, 'po plan --pelny');
  assert.equal(ostrzega(dir, 'node --test test/a.test.js'), false, 'zakresowa po decyzji');
});

test('a plain plan does not allow the full command unless it computed the full set itself', (t) => {
  const dir = fixtura(t);
  zmien(dir, 'src/a/a.js');
  plan(dir);
  assert.equal(ostrzega(dir, PELNA), true, 'zwykly plan, zmiana w jednej sekcji');

  const wspolny = fixtura(t);
  zmien(wspolny, 'package.json');
  plan(wspolny);
  assert.equal(ostrzega(wspolny, PELNA), false, 'plan policzyl pelny zestaw (plik wspolny)');

  const zamkniecie = fixtura(t);
  zmien(zamkniecie, 'src/b/b.js');
  plan(zamkniecie, ['--zamkniecie']);
  assert.equal(ostrzega(zamkniecie, PELNA), false, 'plan --zamkniecie');
});

test('e2e command without any decision warns; after a plain plan it is silent', (t) => {
  const dir = fixtura(t);
  zmien(dir, 'src/b/b.js');
  const przed = werdykt(E2E, dir);
  assert.equal(przed.ostrzez, true, 'e2e bez decyzji');
  assert.match(przed.tekst, /test-scope\.js plan/);
  plan(dir);
  assert.equal(ostrzega(dir, E2E), false, 'e2e po zwyklym plan');
});

test('a file changed after the decision gives a new fingerprint and the warning comes back', (t) => {
  const dir = fixtura(t);
  zmien(dir, 'src/a/a.js');
  plan(dir, ['--pelny', 'x']);
  assert.equal(ostrzega(dir, PELNA), false, 'po decyzji');
  zmien(dir, 'src/a/a.js');
  assert.equal(ostrzega(dir, PELNA), true, 'po zmianie pliku');
  zapisz(dir, 'src/b/nowy.js', 'x\n');
  plan(dir, ['--pelny', 'x']);
  assert.equal(ostrzega(dir, PELNA), false, 'nowa decyzja na nowym zbiorze');
});

test('switch: Zakres testow = wylaczony silences the guard; an unknown value does not', (t) => {
  const wyl = fixtura(t, { wiersze: '| 2026-12-19 | Zakres testów | wyłączony |\n' });
  zmien(wyl, 'src/a/a.js');
  assert.equal(ostrzega(wyl, PELNA), false, 'wylaczony');

  const obca = fixtura(t, { wiersze: '| 2026-12-19 | Zakres testów | może kiedyś |\n' });
  zmien(obca, 'src/a/a.js');
  assert.equal(ostrzega(obca, PELNA), true, 'wartosc spoza listy nie wylacza');
});

test('literal comparison: an unrecognized command, a similar command with an extra flag and a heredoc body are silent', (t) => {
  const dir = fixtura(t);
  zmien(dir, 'src/a/a.js');
  assert.equal(ostrzega(dir, 'ls -la'), false, 'nierozpoznane');
  assert.equal(ostrzega(dir, PELNA + ' --watch'), false, 'dodatkowa flaga');
  assert.equal(ostrzega(dir, "node --test 'test/*.test.js'"), false, 'inny cudzyslow');
  assert.equal(ostrzega(dir, "cat > notatka.md <<'EOF'\n" + PELNA + '\nEOF'), false, 'tresc heredoku');
  // Kontrole pozytywne na tym samym stanie: segment polecenia zlozonego i biale znaki.
  assert.equal(ostrzega(dir, 'git status && ' + PELNA), true, 'segment po &&');
  assert.equal(ostrzega(dir, '  node   --test  "test/*.test.js" '), true, 'normalizacja bialych znakow');
  assert.equal(ostrzega(dir, "cat > n.md <<'EOF'\nx\nEOF\n" + PELNA), true, 'polecenie po heredoku');
  // Przeglad kodu E5: "<<" bez linii ogranicznika dalej to nie heredok — reszta polecenia zostaje.
  assert.equal(ostrzega(dir, 'echo "a << b"\n' + PELNA), true, '<< w cudzyslowie bez ogranicznika');
});

test('a damaged state file does not throw and counts as no decision', (t) => {
  const dir = fixtura(t);
  zmien(dir, 'src/a/a.js');
  zapisz(dir, '.claude/relai/testy/przebiegi.jsonl', '{nie json\n\u0000\u0001\n[1,2\n');
  let w;
  assert.doesNotThrow(() => { w = werdykt(PELNA, dir); });
  assert.equal(w.ostrzez, true);
});

test('without a map: a default command warns about the missing map; Mapa testow = brak silences it', (t) => {
  const dir = fixtura(t, { mapa: false });
  const w = werdykt('npm test', dir);
  assert.equal(w.ostrzez, true, 'npm test bez mapy');
  assert.match(w.tekst, /brak mapy/);
  assert.match(w.tekst, /test-scope\.js draft/);
  assert.equal(ostrzega(dir, 'npm test --silent'), false, 'podobna z flaga');
  assert.equal(ostrzega(dir, PELNA), false, 'komenda spoza listy domyslnej');

  const odmowa = fixtura(t, { mapa: false, wiersze: '| 2026-12-19 | Mapa testów | brak |\n' });
  assert.equal(ostrzega(odmowa, 'npm test'), false, 'Mapa testow = brak');
  assert.equal(ostrzega(odmowa, 'pytest'), false, 'Mapa testow = brak, druga komenda');
});

test('a map named in Mapa testow is used instead of docs/TESTY.md', (t) => {
  const dir = fixtura(t, { mapa: false, wiersze: '| 2026-12-19 | Mapa testów | testy/MAPA.md |\n' });
  zapisz(dir, 'testy/MAPA.md', MAPA);
  git(dir, ['add', '-A']);
  git(dir, ['commit', '-q', '-m', 'mapa']);
  zmien(dir, 'src/a/a.js');
  assert.equal(ostrzega(dir, PELNA), true, 'komenda z mapy wskazanej w ustawieniach');
  assert.equal(ostrzega(dir, 'npm test'), false, 'lista domyslna nie dziala, gdy mapa jest');
});

// TESTY_I_SPOJNOSC E9, krok ⚑ (a): przekierowania na koncu segmentu i alias "npm test" -> scripts.test.
test('redirections at the end of a segment are stripped before the comparison; an extra flag still is not', (t) => {
  const dir = fixtura(t);
  zmien(dir, 'src/a/a.js');
  assert.equal(ostrzega(dir, PELNA + ' 2>&1'), true, '2>&1');
  assert.equal(ostrzega(dir, PELNA + ' 2>&1 | tail -20'), true, '2>&1 | tail');
  assert.equal(ostrzega(dir, PELNA + ' > wynik.txt 2>&1'), true, '> plik 2>&1');
  assert.equal(ostrzega(dir, PELNA + ' 2>/dev/null'), true, '2>/dev/null');
  assert.equal(ostrzega(dir, PELNA + ' --watch 2>&1'), false, 'dodatkowa flaga przed przekierowaniem');
  plan(dir, ['--pelny', 'prosba czlowieka']);
  assert.equal(ostrzega(dir, PELNA + ' 2>&1 | tail -20'), false, 'po plan --pelny');

  const bez = fixtura(t, { mapa: false });
  assert.equal(ostrzega(bez, 'npm test 2>&1 | tail -5'), true, 'bez mapy: npm test z przekierowaniem');
});

test('npm test expands to scripts.test from package.json and is compared with the map', (t) => {
  const dir = fixtura(t);
  zapisz(dir, 'package.json', JSON.stringify({ name: 'fixtura', scripts: { test: PELNA } }) + '\n');
  const w = werdykt('npm test', dir);
  assert.equal(w.ostrzez, true, 'npm test = komenda pelna z mapy');
  assert.match(w.tekst, /npm test/);
  assert.equal(ostrzega(dir, 'npm run test 2>&1 | tail -30'), true, 'npm run test z przekierowaniem');
  assert.equal(ostrzega(dir, 'npm test -- --watch'), false, 'alias z argumentami nie jest rozwijany');
  plan(dir, ['--pelny', 'prosba czlowieka']);
  assert.equal(ostrzega(dir, 'npm test'), false, 'po plan --pelny');

  const inny = fixtura(t);
  zapisz(inny, 'package.json', JSON.stringify({ name: 'fixtura', scripts: { test: 'eslint .' } }) + '\n');
  zmien(inny, 'src/a/a.js');
  assert.equal(ostrzega(inny, 'npm test'), false, 'scripts.test spoza mapy');
  assert.equal(ostrzega(inny, PELNA), true, 'kontrola pozytywna na tym samym stanie');
});

test('the default command list equals the table in done-check.md (Krok 1)', () => {
  const linie = fs.readFileSync(DONE_CHECK, 'utf8').split(/\r?\n/);
  const start = linie.findIndex((l) => /^\|\s*Skąd\s*\|\s*Komenda\s*\|/.test(l));
  assert.ok(start >= 0, 'tabela Skad | Komenda w done-check.md');
  const z = [];
  for (const l of linie.slice(start + 2)) {
    if (!l.startsWith('|')) break;
    const komorka = l.split('|')[2] || '';
    for (const m of komorka.matchAll(/`([^`]+)`/g)) {
      if (!/^[\w.-]+\.(?:ya?ml|lock|json|toml)$/.test(m[1])) z.push(m[1]);
    }
  }
  assert.ok(z.length >= 10, 'kontrola pozytywna parsera: ' + z.length);
  assert.deepEqual([...DOMYSLNE_KOMENDY].sort(), z.sort());
});
