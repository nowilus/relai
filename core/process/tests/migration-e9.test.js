'use strict';

// TESTY_I_SPOJNOSC E9: migracja projektow 3.10.0 -> 3.11.0.
// (1) /relai-update (Claude Code i kopia Codeksa): wiersz "Zakres testow" tylko w projekcie z testami,
//     projekt z wlasna regula, propozycja linii pierwszenstwa po zgodzie, stan docelowy 3.11.0.
// (2) Hook startu: jednorazowe pytanie o mape testow w projekcie z testami bez mapy; po "nie"
//     (wiersz "Mapa testow | brak") cisza. Kazda cisza ma kontrole pozytywna (zasada 3).

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const HOOK = path.join(ROOT, 'adapters', 'claude-code', 'hooks', 'session-context.js');
const UPDATE = ['adapters/claude-code/commands/relai-update.md', 'adapters/codex/skills/relai-update/SKILL.md'];
const ZNAK = 'Mapa testow:';
// Stan docelowy to wersja pluginu, wiec test czyta ja z manifestu: podbicie numeru go nie zmienia (E13).
const CEL = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'plugin.json'), 'utf8')).version;

// --- (1) tekst /relai-update ---------------------------------------------------------------

for (const rel of UPDATE) {
  test('relai-update targets the plugin version and adds the test scope row only in a project with tests: ' + rel, () => {
    const t = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(t.includes('**Ta komenda pochodzi z RelAI ' + CEL + '**'), 'naglowek komendy');
    assert.ok(t.includes('Stan docelowy ' + CEL + ' '), 'naglowek tabeli');
    assert.ok(t.includes('`Wersja RelAI: ' + CEL + '`'), 'marker');
    assert.ok(t.includes('chore: update RelAI project to ' + CEL + '`'), 'commit');
    assert.doesNotMatch(t, /Stan docelowy 3\.10\.0/);
    const wiersz = t.split('\n').find((l) => l.startsWith('| `docs/USTAWIENIA.md` | wiersz `Zakres testów`'));
    assert.ok(wiersz, 'wiersz inwentaryzacji Zakres testow');
    assert.match(wiersz, /`włączony · delegacja: od 2 sekcji`/);
    assert.match(wiersz, /test-scope\.js draft/, 'kryterium projektu z testami: draft');
    assert.match(wiersz, /kod 2/, 'projekt bez testow nie dostaje wiersza');
    assert.match(wiersz, /`Mapa testów`/, 'mapy aktualizacja nie tworzy');
  });

  test('relai-update shows a project-own test rule next to the standard row and replaces it only with consent: ' + rel, () => {
    const t = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const wiersz = t.split('\n').find((l) => l.startsWith('| `docs/USTAWIENIA.md` | wiersz `Zakres testów`'));
    assert.ok(wiersz);
    assert.match(wiersz, /własn\S* regu\S*/);
    assert.match(wiersz, /obok/);
    assert.match(wiersz, /Ustawienia wycofane/);
    assert.match(wiersz, /bez zgody/i);
  });

  test('relai-update proposes the precedence line in CLAUDE.md only with consent: ' + rel, () => {
    const t = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const wiersz = t.split('\n').find((l) => l.startsWith('| `CLAUDE.md` | reguła pierwszeństwa RelAI'));
    assert.ok(wiersz, 'wiersz inwentaryzacji linii pierwszenstwa');
    assert.match(wiersz, /SPEC_CLAUDE_MD\.md/);
    assert.match(wiersz, /po zgodzie/);
    assert.match(wiersz, /D-94/);
  });
}

// --- (2) hook startu: pytanie o mape -----------------------------------------------------------

function git(dir, args) {
  const r = spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
  if (r.status !== 0) throw new Error('git ' + args.join(' ') + ': ' + r.stderr);
}

function zapisz(dir, rel, tresc) {
  const p = path.join(dir, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, tresc);
}

const USTAWIENIA = '# USTAWIENIA\n\nWersja RelAI: 3.10.0 · zainicjowano: 2026-12-01\n\n| Data | Czego dotyczy | Decyzja |\n|---|---|---|\n';

function projekt(t, opcje) {
  const o = opcje || {};
  const baza = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-e9-mapa-'));
  t.after(() => fs.rmSync(baza, { recursive: true, force: true }));
  const home = path.join(baza, 'home');
  const dir = path.join(baza, 'repo');
  fs.mkdirSync(home);
  fs.mkdirSync(dir);
  git(dir, ['init', '-q']);
  zapisz(dir, 'docs/USTAWIENIA.md', USTAWIENIA + (o.wiersze || ''));
  zapisz(dir, 'src/a.js', 'module.exports = 1;\n');
  if (o.testy !== false) zapisz(dir, 'test/a.test.js', "require('node:test')('ok', () => {});\n");
  if (o.mapa) zapisz(dir, 'docs/TESTY.md', '# TESTY\n');
  git(dir, ['add', '-A']);
  return { dir, home };
}

function start(p) {
  const r = spawnSync(process.execPath, [HOOK], {
    cwd: p.dir,
    input: JSON.stringify({ hook_event_name: 'SessionStart', source: 'startup', cwd: p.dir, session_id: 'e9-mapa' }),
    encoding: 'utf8',
    env: { ...process.env, HOME: p.home, USERPROFILE: p.home },
  });
  assert.equal(r.status, 0, 'hook konczy sie kodem 0: ' + r.stderr);
  return r.stdout;
}

const linia = (out) => out.split('\n').find((l) => l.startsWith(ZNAK));

test('project with tests and without a map: the start hook asks once for a map draft', (t) => {
  const out = start(projekt(t));
  const l = linia(out);
  assert.ok(l && l.length > 200, 'zdanie o mapie w wyjsciu hooka');
  assert.equal(out.split(ZNAK).length - 1, 1, 'jedno zdanie');
  assert.match(l, /jedno pytanie/);
  assert.match(l, /test-scope\.js draft/);
  assert.match(l, /\| Mapa testow \| docs\/TESTY\.md \|/);
  assert.match(l, /\| Mapa testow \| brak \|/);
  assert.match(l, /nie pytasz wiecej/);
  assert.match(l, /^[\x20-\x7e]+$/, 'ASCII (zasada 15)');
});

test('after "no" (Mapa testow = brak) the hook is silent; the same project without the row is asked', (t) => {
  const odmowa = projekt(t, { wiersze: '| 2026-12-20 | Mapa testów | brak |\n' });
  assert.equal(linia(start(odmowa)), undefined, 'Mapa testow = brak');
  assert.ok(linia(start(projekt(t))), 'kontrola pozytywna');
});

test('a project with a map, without tests or with the scope switched off is not asked', (t) => {
  assert.equal(linia(start(projekt(t, { mapa: true }))), undefined, 'docs/TESTY.md istnieje');
  assert.equal(linia(start(projekt(t, { testy: false }))), undefined, 'projekt bez testow');
  assert.equal(linia(start(projekt(t, { wiersze: '| 2026-12-20 | Zakres testów | wyłączony |\n' }))), undefined, 'zakres wylaczony');
  assert.equal(linia(start(projekt(t, { wiersze: '| 2026-12-20 | Mapa testów | docs/TESTY.md |\n' }))), undefined,
    'wiersz mapy wskazuje plik (mapa przyjeta)');
  assert.ok(linia(start(projekt(t))), 'kontrola pozytywna');
});
