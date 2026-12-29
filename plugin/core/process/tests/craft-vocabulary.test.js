'use strict';

// Slownik rzemiosla — etap E2 planu SLOWNIK_RZEMIOSLA: kopia skilla craft-anchors w projekcie,
// sterowana jednym wierszem ustawien. Najwazniejszy jest dowod negatywny ryzyka SR2: katalog
// bez znacznika RelAI zostaje bajt w bajt po kazdej operacji.

const assert = require('node:assert/strict');
const test = require('node:test');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const slownik = require('../craft-vocabulary.js');
const core = require('../session-signals.js');
const meta = require('../../tools/skill-metadata.js');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const ZRODLO = path.join(ROOT, 'core', 'optional-skills', 'craft-anchors');
const NARZEDZIA = ['claude-code', 'codex', 'cursor'];
const HOOKI = Object.fromEntries(NARZEDZIA.map((n) => [n, path.join(ROOT, 'adapters', n, 'hooks', 'session-context.js')]));
const WLACZONY = '| 2026-12-28 | Słownik rzemiosła | włączony |';
const WYLACZONY = '| 2026-12-28 | Słownik rzemiosła | wyłączony |';

function zapisz(p, tresc) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, tresc);
}

function ustawienia(wiersze, wersja) {
  return '# USTAWIENIA\n\n' + (wersja === false ? '' : 'Wersja RelAI: 4.1.0\n\n') +
    '| Data | Czego dotyczy | Decyzja |\n|---|---|---|\n| 2026-08-07 | Język projektu | polski |\n' +
    wiersze.map((w) => w + '\n').join('');
}

function projekt(t, wiersze, opcje) {
  const o = opcje || {};
  const baza = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-slownik-test-'));
  t.after(() => fs.rmSync(baza, { recursive: true, force: true }));
  const cwd = path.join(baza, 'projekt');
  const home = path.join(baza, 'home');
  const tmp = path.join(baza, 'tmp');
  fs.mkdirSync(tmp, { recursive: true });
  fs.mkdirSync(home, { recursive: true });
  zapisz(path.join(cwd, 'docs', o.plik || 'USTAWIENIA.md'), o.tresc || ustawienia(wiersze || [], o.wersja));
  if (o.globalnie) zapisz(path.join(home, '.claude', 'relai', 'USTAWIENIA.md'), ustawienia(o.globalnie, false));
  const env = { ...process.env, HOME: home, USERPROFILE: home, TEMP: tmp, TMP: tmp, TMPDIR: tmp };
  for (const k of Object.keys(env)) if (/^(CLAUDE|CODEX|CURSOR)/.test(k)) delete env[k];
  return { baza, cwd, home, env };
}

const kopia = (p, narzedzie) => path.join(p.cwd, ...slownik.KATALOGI[narzedzie].split('/'));
const uzgodnij = (p, narzedzie) => slownik.uzgodnij(p.cwd, { narzedzie, home: p.home });
const zmienUstawienia = (p, wiersze) => zapisz(path.join(p.cwd, 'docs', 'USTAWIENIA.md'), ustawienia(wiersze));

// Suma calego drzewa: sciezki i bajty.
function sumaDrzewa(dir) {
  const h = crypto.createHash('sha256');
  const idz = (d, rel) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const r = rel + '/' + e.name;
      if (e.isDirectory()) idz(path.join(d, e.name), r);
      else h.update(r + '\0').update(fs.readFileSync(path.join(d, e.name)));
    }
  };
  idz(dir, '');
  return h.digest('hex');
}

function pliki(dir) {
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile())
    .map((e) => path.relative(dir, path.join(e.parentPath, e.name)).split(path.sep).join('/')).sort();
}

function asercjaKopii(katalog) {
  for (const rel of pliki(ZRODLO)) {
    assert.deepEqual(fs.readFileSync(path.join(katalog, rel)), fs.readFileSync(path.join(ZRODLO, rel)), rel);
  }
  assert.deepEqual(pliki(katalog), pliki(ZRODLO).concat(['.gitignore', slownik.ZNACZNIK]).sort());
}

function wlasnySkill(p, narzedzie) {
  zapisz(path.join(kopia(p, narzedzie), 'SKILL.md'), '---\nname: craft-anchors\ndescription: moj wlasny\n---\nMoje.\r\n');
  zapisz(path.join(kopia(p, narzedzie), 'references', 'moje.md'), 'notatki\n');
  return sumaDrzewa(kopia(p, narzedzie));
}

function hook(p, narzedzie, wejscie) {
  const r = spawnSync(process.execPath, [HOOKI[narzedzie]], {
    input: JSON.stringify({ hook_event_name: narzedzie === 'cursor' ? 'sessionStart' : 'SessionStart', cwd: p.cwd, session_id: 'proba', ...wejscie }),
    encoding: 'utf8', env: p.env, cwd: p.baza, timeout: 60000,
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

const CLI = path.join(ROOT, 'core', 'process', 'craft-vocabulary.js');
function cli(p, argumenty, plik) {
  const r = spawnSync(process.execPath, [plik || CLI, ...argumenty], { encoding: 'utf8', env: p.env, cwd: p.cwd, timeout: 60000 });
  let json = null;
  try { json = JSON.parse(r.stdout); } catch (_) { /* asercja nizej pokaze stdout */ }
  assert.ok(json, 'CLI nie oddalo JSON: ' + r.stdout + r.stderr);
  return { kod: r.status, json };
}

test('source skill: metadata within limits, outside the plugin skill lists, no private traces', () => {
  const tekst = fs.readFileSync(path.join(ZRODLO, 'SKILL.md'), 'utf8');
  assert.deepEqual(meta.sprawdz({ rel: 'x', tekst }).bledy, []);
  assert.equal(meta.frontmatter(tekst).name, 'craft-anchors');
  assert.ok(!require('../bundled-skills.js').BUNDLED_SKILL_NAMES.includes('craft-anchors'));
  assert.ok(!/optional-skills/.test(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'plugin.json'), 'utf8')));
  assert.match(tekst, /when access is refused or the file is missing, say in one line/);
  for (const rel of pliki(ZRODLO)) {
    assert.ok(!/[lł]ukasz|C:[\\/]Users|@ibpm/i.test(fs.readFileSync(path.join(ZRODLO, rel), 'utf8')), rel);
  }
});

test('row reading: closed vocabulary, project before global, withdrawn rows ignored', (t) => {
  const stan = (wiersze, opcje) => {
    const p = projekt(t, wiersze, opcje);
    return slownik.odczytaj({ cwd: p.cwd, home: p.home });
  };
  for (const [komorka, oczekiwany] of [['włączony', true], ['**włączony** — decyzja z rozmowy', true], ['on', true],
    ['wyłączony', false], ['off · od marca', false], ['nie wiem, może włączony', null], ['', null]]) {
    const w = stan(['| 2026-12-28 | Słownik rzemiosła | ' + komorka + ' |']);
    assert.equal(w.stan, oczekiwany, komorka);
    assert.equal(w.nierozpoznany, oczekiwany === null, komorka);
  }
  assert.equal(stan(['| 2026-12-28 | Craft vocabulary | on |'], { plik: 'SETTINGS.md' }).stan, true);
  assert.equal(stan(['| 2026-12-28 | Uwagi: Słownik rzemiosła | włączony |']).stan, null, 'nazwa w srodku komorki');
  assert.equal(stan([]).zrodlo, 'brak');
  assert.deepEqual(['stan', 'zrodlo'].map((k) => stan([], { globalnie: [WLACZONY] })[k]), [true, 'globalnie']);
  assert.deepEqual(['stan', 'zrodlo'].map((k) => stan([WYLACZONY], { globalnie: [WLACZONY] })[k]), [false, 'projekt']);
  // literowka w projekcie daje cisze, a nie wartosc globalna
  assert.equal(stan(['| 2026-12-28 | Słownik rzemiosła | wlaczyc? |'], { globalnie: [WLACZONY] }).stan, null);
  assert.equal(stan(['', '## Ustawienia wycofane', '', '| Data | Czego dotyczy | Decyzja |', '|---|---|---|', WLACZONY]).stan, null);
  // wiersz globalny lezy dalej niz 2500 znakow, na ktorych tnie sie tekst dla modelu
  const daleko = Array.from({ length: 60 }, (_, i) => '| 2026-01-01 | Wiersz ' + i + ' | ' + 'x'.repeat(60) + ' |').concat([WLACZONY]);
  assert.equal(stan([], { globalnie: daleko }).stan, true);
});

for (const narzedzie of NARZEDZIA) {
  test(narzedzie + ': on creates, second run is quiet, off removes', (t) => {
    const p = projekt(t, [WLACZONY]);
    assert.equal(uzgodnij(p, narzedzie).co, 'utworzona');
    asercjaKopii(kopia(p, narzedzie));
    assert.equal(fs.readFileSync(path.join(kopia(p, narzedzie), '.gitignore'), 'utf8'), '*\n');
    assert.equal(uzgodnij(p, narzedzie).co, 'bez-zmian');
    for (const inne of NARZEDZIA.filter((n) => n !== narzedzie)) assert.ok(!fs.existsSync(kopia(p, inne)), inne);
    zmienUstawienia(p, [WYLACZONY]);
    assert.equal(uzgodnij(p, narzedzie).co, 'usunieta');
    assert.ok(!fs.existsSync(kopia(p, narzedzie)));
    assert.equal(uzgodnij(p, narzedzie).co, 'bez-zmian');
  });

  test(narzedzie + ': own skill without the marker keeps its bytes after on, off, hook start and the tool (SR2)', (t) => {
    const p = projekt(t, [WLACZONY]);
    const przed = wlasnySkill(p, narzedzie);
    const bezZmian = (kiedy) => assert.equal(sumaDrzewa(kopia(p, narzedzie)), przed, kiedy);
    assert.equal(uzgodnij(p, narzedzie).co, 'cudzy-katalog');
    bezZmian('wlaczony');
    const wyjscie = hook(p, narzedzie);
    bezZmian('hook, wlaczony');
    assert.ok(wyjscie.includes(slownik.KATALOGI[narzedzie]), 'jedno zdanie o cudzym katalogu');
    zmienUstawienia(p, [WYLACZONY]);
    uzgodnij(p, narzedzie);
    bezZmian('wylaczony');
    assert.ok(!hook(p, narzedzie).includes('craft-anchors'), 'po "wylaczony" cisza');
    bezZmian('hook, wylaczony');
    assert.equal(cli(p, ['on', '--narzedzie', narzedzie]).json.kopia.co, 'cudzy-katalog');
    bezZmian('narzedzie on');
    cli(p, ['off']);
    bezZmian('narzedzie off');
    // kontrola pozytywna: ten sam przebieg na katalogu ze znacznikiem naprawde kasuje
    fs.rmSync(kopia(p, narzedzie), { recursive: true });
    cli(p, ['on', '--narzedzie', narzedzie]);
    asercjaKopii(kopia(p, narzedzie));
    cli(p, ['off']);
    assert.ok(!fs.existsSync(kopia(p, narzedzie)));
  });

  test(narzedzie + ': start hook without the row, outside RelAI and in guest mode leaves no trace', (t) => {
    const bezWiersza = projekt(t, []);
    const nierozpoznany = projekt(t, ['| 2026-12-28 | Słownik rzemiosła | może |']);
    const poza = projekt(t, [WLACZONY], { wersja: false, globalnie: [WLACZONY] });
    const gosc = projekt(t, [WLACZONY]);
    zapisz(path.join(gosc.cwd, '.claude', 'relai.json'), '{"mode":"guest"}');
    for (const [nazwa, p] of Object.entries({ bezWiersza, nierozpoznany, poza, gosc })) {
      const wyjscie = hook(p, narzedzie);
      assert.ok(!/craft|rzemios/i.test(wyjscie), nazwa);
      assert.ok(!wyjscie.includes('reloadSkills'), nazwa);
      for (const n of NARZEDZIA) assert.ok(!fs.existsSync(path.dirname(kopia(p, n))), nazwa + ' ' + n);
    }
    // kontrola pozytywna na tej samej fiksturze
    zmienUstawienia(bezWiersza, [WLACZONY]);
    hook(bezWiersza, narzedzie);
    asercjaKopii(kopia(bezWiersza, narzedzie));
    zmienUstawienia(bezWiersza, [WYLACZONY]);
    hook(bezWiersza, narzedzie);
    assert.ok(!fs.existsSync(kopia(bezWiersza, narzedzie)));
  });
}

test('unrecognised value neither copies nor removes an existing copy', (t) => {
  const p = projekt(t, [WLACZONY]);
  uzgodnij(p, 'codex');
  zmienUstawienia(p, ['| 2026-12-28 | Słownik rzemiosła | hm |']);
  assert.equal(uzgodnij(p, 'codex').co, 'bez-zmian');
  asercjaKopii(kopia(p, 'codex'));
});

test('hand edits, extra files, missing files and a half-written copy are refreshed', (t) => {
  const p = projekt(t, [WLACZONY]);
  const k = kopia(p, 'claude-code');
  const psucia = {
    'zmieniony plik': () => fs.appendFileSync(path.join(k, 'SKILL.md'), 'dopisek\n'),
    'plik dolozony': () => zapisz(path.join(k, 'references', 'stary.md'), 'x'),
    'brak pliku': () => fs.rmSync(path.join(k, 'references', 'video.md')),
    'brak .gitignore': () => fs.rmSync(path.join(k, '.gitignore')),
    'sam znacznik': () => { for (const n of fs.readdirSync(k)) if (n !== slownik.ZNACZNIK) fs.rmSync(path.join(k, n), { recursive: true }); },
  };
  uzgodnij(p, 'claude-code');
  for (const [nazwa, zepsuj] of Object.entries(psucia)) {
    zepsuj();
    assert.equal(uzgodnij(p, 'claude-code').co, 'odswiezona', nazwa);
    asercjaKopii(k);
  }
  fs.rmSync(k, { recursive: true });
  fs.mkdirSync(k);
  assert.equal(uzgodnij(p, 'claude-code').co, 'utworzona', 'pusty katalog nie jest cudzym skillem');
});

test('a marker that is not ours, or a link out of the project, counts as foreign', (t) => {
  const p = projekt(t, [WLACZONY]);
  const k = kopia(p, 'claude-code');
  wlasnySkill(p, 'claude-code');
  for (const tresc of ['{}', 'nie json', '{"copiedBy":"RelAI","skill":"inny"}']) {
    zapisz(path.join(k, slownik.ZNACZNIK), tresc);
    const przed = sumaDrzewa(k);
    assert.equal(uzgodnij(p, 'claude-code').co, 'cudzy-katalog', tresc);
    assert.equal(sumaDrzewa(k), przed);
  }
  // dowiazanie katalogu skilla do prawdziwej kopii RelAI gdzie indziej
  const obca = path.join(p.baza, 'prywatne', 'craft-anchors');
  const inny = projekt(t, [WLACZONY]);
  uzgodnij(inny, 'claude-code');
  fs.cpSync(kopia(inny, 'claude-code'), obca, { recursive: true });
  fs.rmSync(k, { recursive: true });
  fs.symlinkSync(obca, k, 'junction');
  zmienUstawienia(p, [WYLACZONY]);
  const przed = sumaDrzewa(obca);
  uzgodnij(p, 'claude-code');
  assert.equal(sumaDrzewa(obca), przed, 'dowiazany skill');
  // dowiazanie calego katalogu skilli poza projekt
  fs.unlinkSync(k);
  fs.rmdirSync(path.dirname(k));
  fs.symlinkSync(path.dirname(obca), path.dirname(k), 'junction');
  uzgodnij(p, 'claude-code');
  assert.equal(sumaDrzewa(obca), przed, 'dowiazany katalog skilli');
});

test('cursor uses the RelAI copy in .agents/skills instead of a second one', (t) => {
  const p = projekt(t, [WLACZONY]);
  uzgodnij(p, 'cursor');
  asercjaKopii(kopia(p, 'cursor'));
  uzgodnij(p, 'codex');
  assert.equal(uzgodnij(p, 'cursor').co, 'usunieta');
  assert.ok(!fs.existsSync(kopia(p, 'cursor')));
  asercjaKopii(kopia(p, 'codex'));
  assert.equal(uzgodnij(p, 'cursor').co, 'bez-zmian');
  // nieaktualna kopia w .agents/skills jest odswiezana, bo to ja czyta Cursor
  fs.appendFileSync(path.join(kopia(p, 'codex'), 'SKILL.md'), 'stare');
  assert.equal(uzgodnij(p, 'cursor').co, 'odswiezona');
  asercjaKopii(kopia(p, 'codex'));
  zmienUstawienia(p, [WYLACZONY]);
  assert.equal(uzgodnij(p, 'cursor').co, 'usunieta');
  assert.ok(!fs.existsSync(kopia(p, 'codex')));
  // .cursor/skills dowiazane do .agents/skills: jedna kopia, drugi start jej nie kasuje
  const d = projekt(t, [WLACZONY]);
  uzgodnij(d, 'codex');
  fs.mkdirSync(path.join(d.cwd, '.cursor'));
  fs.symlinkSync(path.dirname(kopia(d, 'codex')), path.dirname(kopia(d, 'cursor')), 'junction');
  assert.equal(uzgodnij(d, 'cursor').co, 'bez-zmian');
  asercjaKopii(kopia(d, 'codex'));
  // cudzy skill w .agents/skills nie jest kopia RelAI
  const q = projekt(t, [WLACZONY]);
  const przed = wlasnySkill(q, 'codex');
  uzgodnij(q, 'cursor');
  asercjaKopii(kopia(q, 'cursor'));
  assert.equal(sumaDrzewa(kopia(q, 'codex')), przed);
});

test('Claude Code hook: JSON with reloadSkills only when the copy changed, same context as text', (t) => {
  const p = projekt(t, []);
  hook(p, 'claude-code', { session_id: 'rozgrzewka' });
  const tekst = hook(p, 'claude-code');
  assert.match(tekst, /^\[RelAI session-context\]/);
  zmienUstawienia(p, [WLACZONY]);
  const wynik = JSON.parse(hook(p, 'claude-code')).hookSpecificOutput;
  assert.equal(wynik.hookEventName, 'SessionStart');
  assert.equal(wynik.reloadSkills, true);
  assert.equal(wynik.additionalContext, tekst);
  assert.equal(hook(p, 'claude-code'), tekst, 'kopia aktualna: zwykly tekst');
  zmienUstawienia(p, [WYLACZONY]);
  assert.equal(JSON.parse(hook(p, 'claude-code')).hookSpecificOutput.reloadSkills, true);
  assert.equal(hook(p, 'claude-code'), tekst);
});

test('Codex and Cursor hooks say where to read a copy made this start; all messages are ASCII', (t) => {
  for (const [narzedzie, pole] of [['codex', (j) => j.hookSpecificOutput.additionalContext], ['cursor', (j) => j.additional_context]]) {
    const p = projekt(t, [WLACZONY]);
    const sciezka = slownik.KATALOGI[narzedzie] + '/SKILL.md';
    assert.ok(pole(JSON.parse(hook(p, narzedzie))).includes(sciezka), narzedzie);
    assert.ok(!pole(JSON.parse(hook(p, narzedzie))).includes(sciezka), narzedzie + ': drugi start milczy');
  }
  const niePuste = [];
  for (const narzedzie of NARZEDZIA) {
    for (const co of ['utworzona', 'odswiezona', 'usunieta', 'bez-zmian', 'cudzy-katalog']) {
      niePuste.push(...slownik.raport({ co, katalog: slownik.KATALOGI[narzedzie] }, { narzedzie }));
    }
  }
  assert.ok(niePuste.length >= 5);
  for (const l of niePuste) assert.match(l, /^[\x20-\x7e]+$/);
});

test('tool: writes the row and the copy at once, keeps the other lines, works without the plugin folder', (t) => {
  const crlf = ustawienia([]).replace(/\n/g, '\r\n') + '\r\nKoniec bez zmian\r\n';
  const p = projekt(t, [], { tresc: crlf });
  core.provisionTemplates(p.cwd);
  const lokalne = path.join(p.cwd, '.claude', 'relai', 'tools', 'craft-vocabulary.js');
  const on = cli(p, ['on', '--narzedzie', 'claude-code'], lokalne);
  assert.equal(on.kod, 0);
  assert.equal(on.json.kopia.co, 'utworzona');
  assert.match(on.json.wskazowka, /\/reload-skills/);
  asercjaKopii(kopia(p, 'claude-code'));
  const plik = path.join(p.cwd, 'docs', 'USTAWIENIA.md');
  const po = fs.readFileSync(plik, 'utf8');
  assert.match(po, /\| \d{4}-\d{2}-\d{2} \| Słownik rzemiosła \| włączony \|\r\n/);
  assert.equal(po.replace(/\|[^|\n]*\| Słownik rzemiosła \|[^\n]*\n/, ''), crlf);
  cli(p, ['on', '--narzedzie', 'codex'], lokalne);
  assert.equal(fs.readFileSync(plik, 'utf8').match(/Słownik rzemiosła/g).length, 1, 'jeden wiersz');
  const off = cli(p, ['off'], lokalne);
  assert.deepEqual(off.json.usuniete.sort(), [slownik.KATALOGI.codex, slownik.KATALOGI['claude-code']].sort());
  assert.match(fs.readFileSync(plik, 'utf8'), /\| Słownik rzemiosła \| wyłączony \|/);
  assert.equal(cli(p, ['status'], lokalne).json.stan, false);
});

test('tool: English settings, refusals before any write', (t) => {
  const en = projekt(t, [], { plik: 'SETTINGS.md' });
  cli(en, ['on', '--narzedzie', 'codex']);
  assert.match(fs.readFileSync(path.join(en.cwd, 'docs', 'SETTINGS.md'), 'utf8'), /\| Craft vocabulary \| on \|/);
  const p = projekt(t, []);
  const plik = path.join(p.cwd, 'docs', 'USTAWIENIA.md');
  const przed = fs.readFileSync(plik, 'utf8');
  for (const a of [['on'], ['on', '--narzedzie', 'vim'], ['moze'], []]) assert.equal(cli(p, a).kod, 2, a.join(' '));
  assert.equal(fs.readFileSync(plik, 'utf8'), przed);
  // rozpoznanie narzedzia z otoczenia: jedno trafienie wystarcza, dwa to odmowa
  p.env.CODEX_THREAD_ID = 'x';
  p.env.CLAUDECODE = '1';
  assert.equal(cli(p, ['on']).kod, 2);
  delete p.env.CLAUDECODE;
  assert.equal(cli(p, ['on']).json.kopia.katalog, slownik.KATALOGI.codex);
  const poza = projekt(t, [], { wersja: false });
  assert.equal(cli(poza, ['on', '--narzedzie', 'codex']).kod, 2);
  assert.ok(!fs.existsSync(kopia(poza, 'codex')));
});

test('provisioning keeps an exact source copy in .claude/relai and drops files gone from the source', (t) => {
  const p = projekt(t, []);
  core.provisionTemplates(p.cwd);
  const cel = path.join(p.cwd, '.claude', 'relai', 'optional-skills', 'craft-anchors');
  assert.equal(sumaDrzewa(cel), sumaDrzewa(ZRODLO));
  zapisz(path.join(cel, 'references', 'wycofany.md'), 'x');
  fs.rmSync(path.join(cel, 'SKILL.md'));
  core.provisionTemplates(p.cwd);
  assert.equal(sumaDrzewa(cel), sumaDrzewa(ZRODLO));
});

test('the copy is invisible to git', (t) => {
  const p = projekt(t, [WLACZONY]);
  const git = (...a) => spawnSync('git', a, { cwd: p.cwd, encoding: 'utf8', env: p.env });
  git('init', '-q');
  for (const n of ['claude-code', 'codex']) {
    uzgodnij(p, n);
    asercjaKopii(kopia(p, n));
  }
  const status = git('status', '--short', '-uall').stdout;
  assert.match(status, /docs\/USTAWIENIA\.md/, 'kontrola pozytywna');
  assert.ok(!/craft-anchors/.test(status), status);
});
