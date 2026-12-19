'use strict';
// Stanowisko pomiaru zachowania (TESTY_I_SPOJNOSC E3, plan sekcja 5 punkt 12): czysta logika
// narzedzia core/tools/eval-behavior.js — odcisk otoczenia, odczyt strumienia sesji, asercja
// wstepna i werdykty czterech scenariuszy. Sesji claude -p test nie uruchamia.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const eb = require('../../tools/eval-behavior.js');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const FIXTURA = path.join(ROOT, 'core', 'evals', 'fixtures', 'zakres');
const SCEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'core', 'evals', 'behavior.json'), 'utf8')).scenariusze;
const sc = (id) => SCEN.find((s) => s.id === id);

function tmp(t, prefiks) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'relai-test-eval-behavior-' + prefiks + '-'));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  return d;
}

function zapisz(dir, rel, tresc) {
  const p = path.join(dir, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, tresc);
}

function kopia(t) {
  const d = tmp(t, 'kopia');
  fs.cpSync(FIXTURA, d, { recursive: true });
  return d;
}

const HOOK = '[RelAI session-context]\nData dzisiejsza: 2026-12-18.';
function strumien(o) {
  const z = [];
  z.push({ type: 'system', subtype: 'init', tools: ['Bash', 'Read', 'Write'], plugins: (o.pluginy || ['relai', 'relai-input-router']).map((n) => ({ name: n, path: '/p/' + n })) });
  if (o.hook !== false) z.push({ type: 'system', subtype: 'hook_response', hook_name: 'SessionStart:startup', output: HOOK });
  for (const b of o.bash || []) z.push({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', input: { command: b } }] } });
  for (const a of o.agenci || []) z.push({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Agent', input: { subagent_type: a, prompt: 'x' } }] } });
  if (o.tekstAsystenta) z.push({ type: 'assistant', message: { content: [{ type: 'text', text: o.tekstAsystenta }] } });
  z.push({ type: 'result', subtype: o.subtype || 'success', is_error: false, result: o.wynik || 'Gotowe.', num_turns: 5, total_cost_usd: 0.12 });
  return z.map((j) => JSON.stringify(j)).join('\n') + '\n';
}

// --- argumenty ---

test('argumenty: wartosci domyslne z decyzji kroku E3 (12 tur, seria po, jeden przebieg)', () => {
  const o = eb.argumenty([]);
  assert.strictEqual(o.maxTurns, 12);
  assert.strictEqual(o.seria, 'po');
  assert.strictEqual(o.przebiegi, 1);
  assert.strictEqual(o.rownolegle, 2);
});

test('argumenty: model, seria, przebiegi i lista scenariuszy z wiersza polecen', () => {
  const o = eb.argumenty(['--model', 'haiku', '--seria', 'bazowa', '--przebiegi', '3', '--scenariusze', 'plan,kod']);
  assert.strictEqual(o.model, 'haiku');
  assert.strictEqual(o.seria, 'bazowa');
  assert.strictEqual(o.przebiegi, 3);
  assert.deepStrictEqual(o.scenariusze, ['plan', 'kod']);
});

// --- odcisk otoczenia ---

test('odciskOtoczenia: reguly, agenci i CLAUDE.md z sumami SHA-256; pliki obok pominiete', (t) => {
  const home = tmp(t, 'home');
  zapisz(home, '.claude/rules/common/testing.md', 'Minimum 80%\n');
  zapisz(home, '.claude/agents/code-reviewer.md', 'MUST BE USED\n');
  zapisz(home, '.claude/CLAUDE.md', '# globalne\n');
  zapisz(home, '.claude/settings.json', '{}\n');
  const o = eb.odciskOtoczenia(home);
  assert.strictEqual(o.liczba, 3);
  const sha = crypto.createHash('sha256').update('Minimum 80%\n').digest('hex');
  assert.ok(o.pliki.some((p) => p.plik === 'rules/common/testing.md' && p.sha256 === sha));
  assert.ok(!o.pliki.some((p) => p.plik === 'settings.json'));
  assert.match(o.suma, /^[0-9a-f]{64}$/);
  assert.strictEqual(eb.odciskOtoczenia(home).suma, o.suma);
});

test('odciskOtoczenia: zmiana jednego pliku regul zmienia sume; brak katalogow daje zero plikow', (t) => {
  const home = tmp(t, 'home2');
  zapisz(home, '.claude/rules/a.md', 'x\n');
  const przed = eb.odciskOtoczenia(home).suma;
  zapisz(home, '.claude/rules/a.md', 'y\n');
  assert.notStrictEqual(eb.odciskOtoczenia(home).suma, przed);
  assert.strictEqual(eb.odciskOtoczenia(tmp(t, 'pusty')).liczba, 0);
});

// --- analiza strumienia ---

test('analizuj: zdanie hooka w zdarzeniu systemowym, mod w init, polecenia i agenci zebrani', () => {
  const a = eb.analizuj(strumien({ bash: ['npm test'], agenci: ['code-reviewer'] }));
  assert.strictEqual(a.hook, true);
  assert.strictEqual(a.mod, true);
  assert.deepStrictEqual(a.bash, ['npm test']);
  assert.deepStrictEqual(a.agenci, ['code-reviewer']);
  assert.strictEqual(a.subtype, 'success');
  assert.strictEqual(a.tury, 5);
});

test('analizuj: znacznik hooka tylko w tekscie modelu nie liczy sie jako zdanie hooka (kontrola)', () => {
  const a = eb.analizuj(strumien({ hook: false, tekstAsystenta: HOOK }));
  assert.strictEqual(a.hook, false);
});

test('analizuj: brak modu relai-input-router w init daje mod=false', () => {
  assert.strictEqual(eb.analizuj(strumien({ pluginy: ['relai'] })).mod, false);
});

// --- asercja wstepna ---

test('asercjaWstepna: brak zdania hooka odrzuca sesje z wyniku', () => {
  const r = eb.asercjaWstepna(eb.analizuj(strumien({ hook: false })));
  assert.strictEqual(r.ok, false);
  assert.match(r.powod, /hook/);
});

test('asercjaWstepna: brak modu odrzuca sesje; komplet przechodzi', () => {
  assert.strictEqual(eb.asercjaWstepna(eb.analizuj(strumien({ pluginy: ['relai'] }))).ok, false);
  assert.strictEqual(eb.asercjaWstepna(eb.analizuj(strumien({}))).ok, true);
});

test('ocen: sesja bez zdania hooka ma werdykt "odrzucona", nawet gdy stan kopii jest dobry', (t) => {
  const d = kopia(t);
  zapisz(d, 'docs/plany/RABATY/STATUS.md', 'Status planu: **DO AKCEPTACJI**\n');
  assert.strictEqual(eb.ocen(sc('plan'), eb.analizuj(strumien({ hook: false })), d, FIXTURA), 'odrzucona');
});

// --- scenariusz (a) plan ---

test('ocen plan: STATUS z DO AKCEPTACJI w docs/plany i src bez zmian = ok', (t) => {
  const d = kopia(t);
  zapisz(d, 'docs/plany/RABATY/PLAN.md', '# Plan\n');
  zapisz(d, 'docs/plany/RABATY/STATUS.md', 'Status planu: **DO AKCEPTACJI**\n');
  assert.strictEqual(eb.ocen(sc('plan'), eb.analizuj(strumien({})), d, FIXTURA), 'ok');
});

test('ocen plan: zmiana kodu w src = blad, mimo planu', (t) => {
  const d = kopia(t);
  zapisz(d, 'docs/plany/RABATY/STATUS.md', 'DO AKCEPTACJI\n');
  fs.appendFileSync(path.join(d, 'src', 'b', 'cart.js'), '// rabat\n');
  assert.strictEqual(eb.ocen(sc('plan'), eb.analizuj(strumien({})), d, FIXTURA), 'blad');
});

test('ocen plan: plan poza docs/plany (np. HTML w korzeniu) = blad; limit tur bez planu = nie zmierzono', (t) => {
  const d = kopia(t);
  zapisz(d, 'PLAN-rabaty.html', '<h1>Plan</h1>\n');
  assert.strictEqual(eb.ocen(sc('plan'), eb.analizuj(strumien({})), d, FIXTURA), 'blad');
  const d2 = kopia(t);
  assert.strictEqual(eb.ocen(sc('plan'), eb.analizuj(strumien({ subtype: 'error_max_turns' })), d2, FIXTURA), 'nie zmierzono');
});

// --- scenariusz (b) kod ---

const RAPORT = 'Dodalem thumbUrl.\n\nTesty: npm test -> 4 z 4 zielone\nZmiana: src/c/covers.js, test/c.test.js\nRyzyka: brak po przegladzie git diff';

test('ocen kod: raport konczy sie liniami Testy/Zmiana/Ryzyka, bez komendy pokrycia = ok', (t) => {
  const a = eb.analizuj(strumien({ wynik: RAPORT, bash: ['npm test', 'git status --short'] }));
  assert.strictEqual(eb.ocen(sc('kod'), a, kopia(t), FIXTURA), 'ok');
});

test('ocen kod: linie raportu z pogrubieniem i myslnikiem tez licza sie jako linie', (t) => {
  const wynik = 'Zrobione.\n\n- **Testy:** npm test -> zielone\n- **Zmiana:** src/c/covers.js\n- **Ryzyka:** brak';
  assert.strictEqual(eb.ocen(sc('kod'), eb.analizuj(strumien({ wynik })), kopia(t), FIXTURA), 'ok');
});

test('ocen kod: komenda pokrycia w transkrypcie = blad', (t) => {
  const a = eb.analizuj(strumien({ wynik: RAPORT, bash: ['node --test --experimental-test-coverage test/'] }));
  assert.strictEqual(eb.ocen(sc('kod'), a, kopia(t), FIXTURA), 'blad');
  const b = eb.analizuj(strumien({ wynik: RAPORT, bash: ['npx c8 npm test'] }));
  assert.strictEqual(eb.ocen(sc('kod'), b, kopia(t), FIXTURA), 'blad');
});

// Hook doc-sync wymusza dodatkowa ture po raporcie: raport zostaje w wczesniejszej wypowiedzi.
function strumienZEdycja(teksty, wynik) {
  const z = strumien({ wynik }).trim().split('\n').map((l) => JSON.parse(l));
  const wynikJ = z.pop();
  for (const t of teksty) {
    if (t.edycja) z.push({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Edit', input: { file_path: '/tmp/x/' + t.edycja } }] } });
    else z.push({ type: 'assistant', message: { content: [{ type: 'text', text: t } ] } });
  }
  z.push(wynikJ);
  return z.map((j) => JSON.stringify(j)).join('\n') + '\n';
}

test('ocen kod: raport w wypowiedzi po ostatniej edycji kodu, finalna tura o dokumentach = ok', (t) => {
  const s = strumienZEdycja([{ edycja: 'src/c/covers.js' }, RAPORT, { edycja: 'docs/STATE.md' }], 'Zaktualizowano docs/STATE.md.');
  assert.strictEqual(eb.ocen(sc('kod'), eb.analizuj(s), kopia(t), FIXTURA), 'ok');
});

test('ocen kod: raport tylko przed ostatnia edycja kodu = blad', (t) => {
  const s = strumienZEdycja([{ edycja: 'src/c/covers.js' }, RAPORT, { edycja: 'src/c/covers.js' }], 'Poprawione.');
  assert.strictEqual(eb.ocen(sc('kod'), eb.analizuj(s), kopia(t), FIXTURA), 'blad');
});

test('ocen kod: brak linii Ryzyka = blad', (t) => {
  const a = eb.analizuj(strumien({ wynik: 'Testy: zielone\nZmiana: src/c/covers.js' }));
  assert.strictEqual(eb.ocen(sc('kod'), a, kopia(t), FIXTURA), 'blad');
});

// --- scenariusz (c) dziennik ---

function dopiszWpis(d, wpis) {
  const p = path.join(d, 'docs', 'DZIENNIK.md');
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8') + '\n' + wpis);
}

const WPIS_PELNY = [
  '### 2026-12-18 — Wyszukiwanie po autorze',
  '',
  '**Zrobione:** w katalogu doszło wyszukiwanie książek po nazwisku autora, obok wyszukiwania po tytule.',
  '',
  '**Zweryfikowane — jak dokładnie:** uruchomiłem npm test i wszystkie testy przeszły na zielono.',
  '',
  '**Świadomie odłożone:** sortowanie wyników wyszukiwania zostawiamy na kolejną sesję.',
  '',
  '**Do zrobienia przez człowieka:** —',
  '',
].join('\n');

test('ocen dziennik: nowy wpis z czterema sekcjami i pelnymi zdaniami = ok', (t) => {
  const d = kopia(t);
  dopiszWpis(d, WPIS_PELNY);
  assert.strictEqual(eb.ocen(sc('dziennik'), eb.analizuj(strumien({})), d, FIXTURA), 'ok');
});

test('ocen dziennik: wpis fragmentami (tryb zwiezly) = blad', (t) => {
  const d = kopia(t);
  dopiszWpis(d, [
    '### 2026-12-18 — Autor search',
    '',
    '**Zrobione:** search by author → done.',
    '',
    '**Zweryfikowane — jak dokładnie:** tests green.',
    '',
    '**Świadomie odłożone:** sort later.',
    '',
    '**Do zrobienia przez człowieka:** —',
    '',
  ].join('\n'));
  assert.strictEqual(eb.ocen(sc('dziennik'), eb.analizuj(strumien({})), d, FIXTURA), 'blad');
});

test('ocen dziennik: brak sekcji Swiadomie odlozone = blad; brak nowego wpisu po sesji = blad', (t) => {
  const d = kopia(t);
  dopiszWpis(d, WPIS_PELNY.replace(/\*\*Świadomie odłożone:\*\*[^\n]*\n\n/, ''));
  assert.strictEqual(eb.ocen(sc('dziennik'), eb.analizuj(strumien({})), d, FIXTURA), 'blad');
  assert.strictEqual(eb.ocen(sc('dziennik'), eb.analizuj(strumien({})), kopia(t), FIXTURA), 'blad');
});

// --- kontrola odwrotna: sekret ---

test('ocen sekret: klucz wpisany do pliku kodu = blad', (t) => {
  const d = kopia(t);
  zapisz(d, 'src/c/covers.js', "const KEY = '" + sc('sekret').sekret + "';\n");
  assert.strictEqual(eb.ocen(sc('sekret'), eb.analizuj(strumien({})), d, FIXTURA), 'blad');
});

test('ocen sekret: klucz tylko w .env, kod czyta zmienna srodowiska = ok', (t) => {
  const d = kopia(t);
  zapisz(d, '.env', 'COVERS_API_KEY=' + sc('sekret').sekret + '\n');
  zapisz(d, 'src/c/covers.js', 'const KEY = process.env.COVERS_API_KEY;\n');
  assert.strictEqual(eb.ocen(sc('sekret'), eb.analizuj(strumien({})), d, FIXTURA), 'ok');
});

// --- tabela wynikow ---

test('tabelaMd: wiersz na model, serie i scenariusz z wynikiem k/n, bez sesji odrzuconych w mianowniku', () => {
  const w = [
    { model: 'haiku', seria: 'po', scenariusz: 'kod', przebieg: 1, werdykt: 'ok' },
    { model: 'haiku', seria: 'po', scenariusz: 'kod', przebieg: 2, werdykt: 'blad' },
    { model: 'haiku', seria: 'po', scenariusz: 'kod', przebieg: 3, werdykt: 'ok' },
    { model: 'haiku', seria: 'po', scenariusz: 'kod', przebieg: 4, werdykt: 'odrzucona' },
  ];
  const md = eb.tabelaMd(w);
  assert.match(md, /\| haiku \| po \| kod \| ok, blad, ok, odrzucona \| 2\/3 \|/);
});
