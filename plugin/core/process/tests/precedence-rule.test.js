'use strict';

// Regula pierwszenstwa RelAI (D-94, TESTY_I_SPOJNOSC E3): trzy miejsca — wyjscie hooka startu,
// szablon CLAUDE.md nowego projektu, zdanie o stylu dokumentow w skillu relai-core. W folderze
// bez struktury RelAI i w trybie goscia hook reguly nie wypisuje; kazda "cisza" ma kontrole
// pozytywna na tym samym hooku w tym samym tescie (zasada 3).

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const HOOK = path.join(ROOT, 'adapters', 'claude-code', 'hooks', 'session-context.js');
const SPEC = path.join(ROOT, 'core', 'templates', 'SPEC_CLAUDE_MD.md');
const SKILL = path.join(ROOT, 'adapters', 'claude-code', 'skills', 'relai-core', 'SKILL.md');
const ZNAK = 'Pierwszenstwo RelAI:';

function fikstura(t) {
  const baza = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-pierwszenstwo-'));
  t.after(() => fs.rmSync(baza, { recursive: true, force: true }));
  const home = path.join(baza, 'home');
  const projekt = path.join(baza, 'projekt');
  const obcy = path.join(baza, 'obcy');
  const gosc = path.join(baza, 'gosc');
  for (const d of [home, path.join(projekt, 'docs'), obcy, path.join(gosc, '.claude'), path.join(gosc, 'docs')]) {
    fs.mkdirSync(d, { recursive: true });
  }
  const ustawienia = '# USTAWIENIA\n\nWersja RelAI: 3.10.0 · zainicjowano: 2026-12-01\n\n| Data | Czego dotyczy | Decyzja |\n|---|---|---|\n';
  fs.writeFileSync(path.join(projekt, 'docs', 'USTAWIENIA.md'), ustawienia);
  fs.writeFileSync(path.join(gosc, 'docs', 'USTAWIENIA.md'), ustawienia);
  fs.writeFileSync(path.join(gosc, '.claude', 'relai.json'), '{ "mode": "guest" }\n');
  return { home, projekt, obcy, gosc };
}

function startSesji(f, cwd, zrodlo) {
  const r = spawnSync(process.execPath, [HOOK], {
    cwd,
    input: JSON.stringify({ hook_event_name: 'SessionStart', source: zrodlo || 'startup', cwd, session_id: 'pierwszenstwo-test' }),
    encoding: 'utf8',
    env: { ...process.env, HOME: f.home, USERPROFILE: f.home },
  });
  assert.equal(r.status, 0, 'hook startu konczy sie kodem 0');
  return r.stdout;
}

test('hook startu w projekcie RelAI wypisuje regule pierwszenstwa z czterema obszarami', (t) => {
  const f = fikstura(t);
  const out = startSesji(f, f.projekt);
  const linia = out.split('\n').find((l) => l.startsWith(ZNAK));
  assert.ok(linia, 'linia reguly w wyjsciu hooka');
  for (const obszar of ['planowanie', 'testy', 'przeglad zmian', 'definicje ukonczenia']) assert.match(linia, new RegExp(obszar));
  assert.match(linia, /bezpieczenstwo, styl kodu, nazewnictwo/);
  assert.match(linia, /agenta przegladu uruchamiasz tylko wtedy, gdy zleca go RelAI albo czlowiek/);
  assert.match(linia, /Polecenie czlowieka w rozmowie ma pierwszenstwo/);
  assert.match(linia, /nie plikow, ktore zapisujesz/);
  assert.match(linia, /^[\x20-\x7e]+$/, 'komunikat hooka w ASCII (zasada 15)');
});

test('regula pada takze po kompakcji, raz na wyjscie hooka', (t) => {
  const f = fikstura(t);
  const out = startSesji(f, f.projekt, 'compact');
  assert.equal(out.split(ZNAK).length - 1, 1);
});

test('folder bez struktury RelAI: hook nie wypisuje reguly (kontrola pozytywna: projekt obok ja ma)', (t) => {
  const f = fikstura(t);
  assert.ok(!startSesji(f, f.obcy).includes(ZNAK));
  assert.ok(startSesji(f, f.projekt).includes(ZNAK));
});

test('tryb goscia: hook nie wypisuje reguly (kontrola pozytywna: ten sam folder bez markera goscia ja ma)', (t) => {
  const f = fikstura(t);
  assert.ok(!startSesji(f, f.gosc).includes(ZNAK));
  fs.rmSync(path.join(f.gosc, '.claude', 'relai.json'));
  assert.ok(startSesji(f, f.gosc).includes(ZNAK));
});

test('SPEC_CLAUDE_MD niesie regule pierwszenstwa dla nowego projektu', () => {
  const spec = fs.readFileSync(SPEC, 'utf8');
  assert.match(spec, /Pierwszeństwo RelAI/);
  assert.match(spec, /planowanie, testy, przegląd zmian i definicję ukończenia prowadzi RelAI/);
  assert.match(spec, /bezpieczeństwo, styl kodu, nazewnictwo/);
});

test('skill relai-core: zdanie o stylu dokumentow przy definicji ukonczenia', () => {
  const skill = fs.readFileSync(SKILL, 'utf8');
  assert.match(skill, /Styl odpowiedzi narzucony przez inny plugin dotyczy rozmowy, nie plików, które zapisujesz/);
});
