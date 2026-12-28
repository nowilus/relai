'use strict';

// Slownik rzemiosla w worktree z aplikacji desktop (SLOWNIK_RZEMIOSLA, Aneks A): linia kopii
// w .worktreeinclude idzie za wierszem ustawien, a cudze linie zostaja bajt w bajt.

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const slownik = require('../craft-vocabulary.js');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const CLI = path.join(ROOT, 'core', 'process', 'craft-vocabulary.js');
const HOOK = path.join(ROOT, 'adapters', 'claude-code', 'hooks', 'session-context.js');
const LINIA = '.claude/skills/craft-anchors/';

function ustawienia(wartosc) {
  return '# USTAWIENIA\n\nWersja RelAI: 4.2.0\n\n| Data | Czego dotyczy | Decyzja |\n|---|---|---|\n' +
    (wartosc ? '| 2026-12-28 | Słownik rzemiosła | ' + wartosc + ' |\n' : '');
}

// git: 'repo' (.git to katalog), 'worktree' (.git to plik) albo null.
function projekt(t, wartosc, opcje) {
  const o = { git: 'repo', ...opcje };
  const baza = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-slownik-wt-'));
  t.after(() => fs.rmSync(baza, { recursive: true, force: true }));
  const cwd = path.join(baza, 'projekt');
  const home = path.join(baza, 'home');
  fs.mkdirSync(path.join(cwd, 'docs'), { recursive: true });
  fs.mkdirSync(path.join(home, '.claude', 'relai'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'docs', 'USTAWIENIA.md'), ustawienia(wartosc));
  if (o.globalnie) fs.writeFileSync(path.join(home, '.claude', 'relai', 'USTAWIENIA.md'), ustawienia(o.globalnie).replace(/Wersja RelAI.*\n/, ''));
  if (o.git === 'repo') fs.mkdirSync(path.join(cwd, '.git'));
  if (o.git === 'worktree') fs.writeFileSync(path.join(cwd, '.git'), 'gitdir: gdzie indziej\n');
  if (o.include !== undefined) fs.writeFileSync(path.join(cwd, '.worktreeinclude'), o.include);
  const env = { ...process.env, HOME: home, USERPROFILE: home, TEMP: baza, TMP: baza, TMPDIR: baza };
  for (const k of Object.keys(env)) if (/^(CLAUDE|CODEX|CURSOR)/.test(k)) delete env[k];
  return { baza, cwd, home, env, plik: path.join(cwd, '.worktreeinclude') };
}

const tresc = (p) => (fs.existsSync(p.plik) ? fs.readFileSync(p.plik, 'utf8') : null);
const uzgodnij = (p, narzedzie) => slownik.uzgodnij(p.cwd, { narzedzie: narzedzie || 'claude-code', home: p.home });
const zmienWiersz = (p, wartosc) => fs.writeFileSync(path.join(p.cwd, 'docs', 'USTAWIENIA.md'), ustawienia(wartosc));

function cli(p, ...argumenty) {
  const r = spawnSync(process.execPath, [CLI, ...argumenty], { encoding: 'utf8', env: p.env, cwd: p.cwd, timeout: 60000 });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  return JSON.parse(r.stdout);
}

function hook(p) {
  const r = spawnSync(process.execPath, [HOOK], {
    input: JSON.stringify({ hook_event_name: 'SessionStart', cwd: p.cwd, session_id: 'proba' }),
    encoding: 'utf8', env: p.env, cwd: p.baza, timeout: 60000,
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

test('on adds the line once, off removes it together with a file that held nothing else', (t) => {
  const p = projekt(t, 'włączony');
  assert.equal(uzgodnij(p).worktree, 'dopisana');
  assert.equal(tresc(p), LINIA + '\n');
  assert.equal(uzgodnij(p).worktree, undefined, 'drugi start milczy');
  assert.equal(tresc(p), LINIA + '\n');
  zmienWiersz(p, 'wyłączony');
  assert.equal(uzgodnij(p).worktree, 'usunieta');
  assert.equal(tresc(p), null);
  assert.equal(uzgodnij(p).worktree, undefined);
});

test('other lines keep their bytes: LF, CRLF, no newline at the end, a comment', (t) => {
  for (const cudze of ['.claude/settings.local.json\n', '# moje\r\n.env\r\n', '.env\n\n*.key\n']) {
    const p = projekt(t, 'włączony', { include: cudze });
    uzgodnij(p);
    const nl = cudze.includes('\r\n') ? '\r\n' : '\n';
    assert.equal(tresc(p), cudze + LINIA + nl);
    zmienWiersz(p, 'wyłączony');
    uzgodnij(p);
    assert.equal(tresc(p), cudze);
  }
  const bezKonca = projekt(t, 'włączony', { include: '.env' });
  uzgodnij(bezKonca);
  assert.equal(tresc(bezKonca), '.env\n' + LINIA + '\n');
  const juzJest = projekt(t, 'włączony', { include: LINIA + '\n.env\n' });
  uzgodnij(juzJest);
  assert.equal(tresc(juzJest), LINIA + '\n.env\n', 'bez dubla');
});

test('bytes that are not UTF-8 stay as they were', (t) => {
  const p = projekt(t, 'włączony');
  const cudze = Buffer.from([0x23, 0x20, 0xb3, 0xf3, 0x64, 0x9f, 0x0a]); // komentarz w cp1250
  fs.writeFileSync(p.plik, cudze);
  uzgodnij(p);
  assert.deepEqual(fs.readFileSync(p.plik), Buffer.concat([cudze, Buffer.from(LINIA + '\n')]));
  zmienWiersz(p, 'wyłączony');
  uzgodnij(p);
  assert.deepEqual(fs.readFileSync(p.plik), cudze);
});

test('a file RelAI must not touch: the copy, reloadSkills and the switch still work, and the reason is said', (t) => {
  const utf16 = Buffer.from('.env\n', 'utf16le');
  const przypadki = {
    katalog: (p) => fs.mkdirSync(p.plik),
    utf16: (p) => fs.writeFileSync(p.plik, utf16),
  };
  for (const [nazwa, przygotuj] of Object.entries(przypadki)) {
    const p = projekt(t, 'włączony');
    przygotuj(p);
    const wynik = JSON.parse(hook(p)).hookSpecificOutput;
    assert.equal(wynik.reloadSkills, true, nazwa);
    const zdanie = wynik.additionalContext.split('\n').find((l) => l.includes('.worktreeinclude'));
    assert.match(zdanie, /nie udalo sie zmienic/, nazwa);
    assert.match(zdanie, /^[\x20-\x7e]+$/, nazwa);
    assert.ok(!wynik.additionalContext.includes('nie zadzialala'), nazwa);
    const on = cli(p, 'on', '--narzedzie', 'claude-code');
    assert.equal(on.worktree, 'blad', nazwa);
    assert.ok(on.worktreeBlad, nazwa);
    assert.equal(on.kopia.co, 'bez-zmian', nazwa);
    assert.deepEqual(cli(p, 'off').usuniete, ['.claude/skills/craft-anchors'], nazwa);
    if (nazwa === 'utf16') assert.deepEqual(fs.readFileSync(p.plik), utf16);
  }
});

test('a link is not written through', (t) => {
  const p = projekt(t, 'włączony');
  const cel = path.join(p.baza, 'cudzy.txt');
  fs.writeFileSync(cel, '.env\n');
  try { fs.symlinkSync(cel, p.plik, 'file'); } catch (e) {
    if (e.code === 'EPERM') return t.skip('dowiazania wymagaja uprawnien');
    throw e;
  }
  assert.equal(uzgodnij(p).worktree, 'blad');
  assert.equal(fs.readFileSync(cel, 'utf8'), '.env\n');
});

test('no line in a worktree, without git, without a decision, or for another tool', (t) => {
  for (const [nazwa, p] of Object.entries({
    worktree: projekt(t, 'włączony', { git: 'worktree' }),
    bezGita: projekt(t, 'włączony', { git: null }),
    bezWiersza: projekt(t, null),
    nieznana: projekt(t, 'może'),
  })) {
    assert.equal(uzgodnij(p).worktree, undefined, nazwa);
    assert.equal(tresc(p), null, nazwa);
  }
  for (const narzedzie of ['codex', 'cursor']) {
    const p = projekt(t, 'włączony');
    assert.equal(uzgodnij(p, narzedzie).co, 'utworzona');
    assert.equal(tresc(p), null, narzedzie);
  }
});

test('a skill of the person with this name: their line is neither added nor removed', (t) => {
  const p = projekt(t, 'włączony');
  const katalog = path.join(p.cwd, '.claude', 'skills', 'craft-anchors');
  fs.mkdirSync(katalog, { recursive: true });
  fs.writeFileSync(path.join(katalog, 'SKILL.md'), 'moj\n');
  assert.equal(uzgodnij(p).co, 'cudzy-katalog');
  assert.equal(tresc(p), null);
  fs.writeFileSync(p.plik, LINIA + '\n');
  cli(p, 'off');
  assert.equal(tresc(p), LINIA + '\n');
  assert.equal(fs.readFileSync(path.join(katalog, 'SKILL.md'), 'utf8'), 'moj\n');
});

test('the tool says in its JSON what happened to the line', (t) => {
  const p = projekt(t, null, { include: '.env\n' });
  const on = cli(p, 'on', '--narzedzie', 'claude-code');
  assert.equal(on.worktree, 'dopisana');
  assert.deepEqual(Object.keys(on.kopia), ['co', 'katalog']);
  assert.equal(tresc(p), '.env\n' + LINIA + '\n');
  assert.equal(cli(p, 'on', '--narzedzie', 'claude-code').worktree, undefined);
  assert.equal(cli(p, 'off').worktree, 'usunieta');
  assert.equal(tresc(p), '.env\n');
});

test('the start hook follows the global row and tells the person once, in ASCII', (t) => {
  const p = projekt(t, null, { globalnie: 'włączony' });
  const pierwszy = JSON.parse(hook(p)).hookSpecificOutput.additionalContext;
  assert.equal(tresc(p), LINIA + '\n');
  const zdanie = pierwszy.split('\n').find((l) => l.includes('.worktreeinclude'));
  assert.match(zdanie, /dopisana/);
  assert.match(zdanie, /^[\x20-\x7e]+$/);
  assert.ok(!hook(p).includes('.worktreeinclude'), 'drugi start milczy');
  // kopia juz jest, brakuje samej linii (projekt po 4.2.0): zdanie pada mimo braku zmiany kopii
  fs.rmSync(p.plik);
  assert.ok(hook(p).includes('dopisana do .worktreeinclude'));
});
