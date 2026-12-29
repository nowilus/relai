'use strict';

// Karta potwierdzenia panelu i to, co wolno jej wyslac (plan PANEL_CLAUDE, E5; R4, D-35, Aneks D).
// Kontrola pozytywna na realnym materiale: STATUS.md i PROMPT_ETAP_5.md tego planu; stan etapu
// w tabeli test ustawia sam (L-0150), bo proces zmienia go w trakcie etapu — i wskazuje etap wprost:
// po zamknieciu E5 etap GOTOWY DO STARTU to E6, a wybor bez wskazania wzialby jego.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const d = require('../decisions.mjs');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
// The plan is closed and archived (2026-10-10): the archive path no longer moves
const STATUS_PATH = 'docs/archiwum/plany/PANEL_CLAUDE/STATUS.md';
const REAL_STATUS = fs.readFileSync(path.join(ROOT, STATUS_PATH), 'utf8');
const REAL_PROMPT = fs.readFileSync(path.join(ROOT, 'docs/archiwum/plany/PANEL_CLAUDE/PROMPT_ETAP_5.md'), 'utf8');

/** Real STATUS.md with E5 set to the given status (whatever it says today). */
function statusWithE5(status) {
  const out = REAL_STATUS.replace(/^(\| E5 \| [^|]+\| )[^|]+(\|)/m, `$1${status} $2`);
  assert.notEqual(out.indexOf(`| E5 | Decyzje w panelu | ${status} |`), -1, 'wiersz E5 nie zostal ustawiony');
  return out;
}

const ID = 'karta-e5-0001';

function card(extra = {}) {
  return d.makeCard({ id: ID, title: 't', facts: [], question: 'q?', actions: [{ kind: 'command', command: 'relai-stage', args: 'X E1' }], ...extra });
}

test('karta: "nie" niczego nie wysyla, w zadnym stanie', () => {
  const second = { question: 'na pewno?', facts: [] };
  for (const c of [card(), card({ second })]) {
    const no = d.answer(c, 'nie');
    assert.equal(no.state, 'cancelled');
    assert.deepEqual(d.stepsToRun(no), []);
  }
  const mid = d.answer(card({ second }), 'tak');
  assert.equal(mid.state, 'second');
  assert.deepEqual(d.stepsToRun(d.answer(mid, 'nie')), []);
});

test('karta: bez "tak" nic do uruchomienia, po "tak" dokladnie dzialania karty', () => {
  const c = card();
  assert.deepEqual(d.stepsToRun(c), [], 'karta otwarta nie wysyla');
  const yes = d.answer(c, 'tak');
  assert.equal(yes.state, 'confirmed');
  assert.deepEqual(d.stepsToRun(yes), [{ kind: 'command', command: 'relai-stage', args: 'X E1' }]);
  assert.equal(c.state, 'open', 'karta wejsciowa nietknieta');
});

test('karta z drugim krokiem (Aneks D): jedno "tak" nie wystarcza', () => {
  const second = { question: 'Zapisac nowy cennik?', facts: [{ label: 'Opus 5.5', value: '5,00 → 6,00' }] };
  const c = card({ second });
  const one = d.answer(c, 'tak');
  assert.deepEqual(d.stepsToRun(one), []);
  assert.equal(d.shown(one).question, 'Zapisac nowy cennik?');
  const two = d.answer(one, 'tak');
  assert.equal(two.state, 'confirmed');
  assert.equal(d.stepsToRun(two).length, 1);
  assert.equal(d.answer(two, 'nie').state, 'confirmed', 'karta zamknieta nie cofa sie');
  assert.equal(d.answer(d.answer(c, 'nie'), 'tak').state, 'cancelled', 'anulowana nie wraca');
});

test('karta: zle id i brak dzialan to blad, nie karta', () => {
  assert.throws(() => d.makeCard({ id: 'X', title: '', facts: [], question: '', actions: [{ kind: 'clear' }] }));
  assert.throws(() => d.makeCard({ id: ID, title: '', facts: [], question: '', actions: [] }));
});

test('zgoda: token z panelu dochodzi, wpisany z klawiatury jest wycinany', () => {
  const args = d.withConsent('PANEL_CLAUDE E5', ID);
  assert.equal(args, `PANEL_CLAUDE E5 ${d.CONSENT_FLAG} ${ID}`);
  assert.equal(d.hasConsent(args), true);
  assert.equal(d.stripConsent(args), 'PANEL_CLAUDE E5');
  assert.equal(d.stripConsent(`${d.CONSENT_FLAG}=abc E5`), 'E5');
  assert.equal(d.stripConsent(`E5 ${d.CONSENT_FLAG}`), 'E5', 'flaga bez wartosci tez znika');
  assert.equal(d.stripConsent('PANEL_CLAUDE E5'), 'PANEL_CLAUDE E5', 'bez tokenu nic nie ginie');
  assert.equal(d.hasConsent('PANEL_CLAUDE E5'), false);
  assert.equal(d.withConsent(`E5 ${d.CONSENT_FLAG} stary-token-01`, ID), `E5 ${d.CONSENT_FLAG} ${ID}`, 'stary token nie zostaje obok nowego');
});

test('model: zgodny, inny, nieznany', () => {
  assert.equal(d.requiredModel(REAL_STATUS), 'Opus');
  assert.equal(d.modelMatch('Opus', 'Opus 5.5'), 'match');
  assert.equal(d.modelMatch('Opus', 'claude-opus-5-5'), 'match');
  assert.equal(d.modelMatch('Opus 5.5', 'claude-opus-5-5'), 'match');
  assert.equal(d.modelMatch('Opus', 'claude-opus-5-5[1m]'), 'match', 'sufiks okna kontekstu z /model (terminal, 2026-10-09)');
  assert.equal(d.modelMatch('Opus 5.5', 'Opus 6'), 'mismatch');
  assert.equal(d.modelMatch('Opus', 'Sonnet 5.5'), 'mismatch');
  assert.equal(d.modelMatch(null, 'Opus 5.5'), 'unknown');
  assert.equal(d.modelMatch('Opus', ''), 'unknown');
});

// C1-8 (USPRAWNIENIA_PANELU E1): a warning only when the session's class is lower than the plan's.
// The list is the tool's own shape; the plans are real STATUS.md files of the archive.
const MODELS = [
  'list-date: 2026-12-21', 'tool: claude-code', '',
  'strong: Opus 5.6 | alias: opus | id: claude-opus-5-6 | family: claude | source: x',
  'strong: Fable 5.2 | alias: fable | id: claude-fable-5-2 | family: claude | source: x',
  'balanced: Sonnet 5.6 | alias: sonnet | id: claude-sonnet-5-6 | family: claude | source: x',
  'cheap: Haiku 5.5 | alias: haiku | id: claude-haiku-5-5 | family: claude | source: x',
  'strong: <TO BE FILLED IN: name> | alias: - | id: - | source: x',
].join('\n');

test('model na karcie: tabela przypadkow, ostrzega tylko klasa slabsza', () => {
  const cases = [
    // session, plan, list, tone
    ['claude-opus-5-6', 'Opus 5.5', MODELS, 'ok'],
    ['claude-fable-5-2', 'Opus 5.6', MODELS, 'ok'],
    ['claude-sonnet-5-6', 'Opus 5.6', MODELS, 'warn'],
    ['claude-sonnet-5-6', 'Opus', MODELS, 'warn'],
    ['claude-opus-5-6[1m]', 'Opus 5.6', MODELS, 'ok'],
    ['claude-opus-5-6[1m]', 'Opus 5.5', MODELS, 'ok'],
    ['claude-opus-5-5', 'Opus 5.6', MODELS, 'ok'], // an older version of a listed family: its class
    ['claude-opus-5-6', 'Sonnet 5.6', MODELS, 'ok'],
    ['claude-opus-5-6', 'Opus 5.5', null, undefined],
    ['claude-sonnet-5-6', 'Opus 5.6', null, undefined],
    ['claude-opus-6', 'Opus 5.6', MODELS, undefined], // newer than the list: not guessed
    ['claude-opus-5-6', 'gpt-6.1-sol', MODELS, undefined],
    [null, 'Opus 5.6', MODELS, undefined],
    ['claude-opus-5-6', null, MODELS, undefined],
  ];
  for (const [session, plan, list, tone] of cases) {
    const f = d.modelFact(plan, session, list);
    const what = `${session} / ${plan} / ${list ? 'lista' : 'brak listy'}: ${f.value}`;
    assert.equal(f.tone, tone, what);
    assert.equal(/przełącz/.test(f.value), tone === 'warn', what);
  }
  assert.equal(d.modelList(MODELS).length, 4, 'wiersz bez zmierzonej nazwy pominiety');
  assert.match(d.modelFact('Opus 5.5', 'claude-opus-5-6', null).value, /brak listy modeli/);
});

test('model na karcie: prawdziwe STATUS.md archiwum i lista repo', () => {
  const list = fs.readFileSync(path.join(ROOT, 'plugin/adapters/claude-code/MODELE.md'), 'utf8');
  assert.ok(d.modelList(list).length >= 4, 'kontrola: lista czyta sie');
  const dir = path.join(ROOT, 'docs/archiwum/plany');
  const plans = fs.readdirSync(dir).filter((n) => fs.existsSync(path.join(dir, n, 'STATUS.md')));
  const required = Object.fromEntries(plans.map((n) => [n, d.requiredModel(fs.readFileSync(path.join(dir, n, 'STATUS.md'), 'utf8'))]));
  assert.equal(required.TESTY_I_SPOJNOSC, 'Opus 5.6', 'pogrubiony model i „świeże sesje” po przecinku');
  const claude = Object.entries(required).filter(([, m]) => m && !m.startsWith('gpt'));
  assert.ok(claude.length >= 15, `kontrola: ${claude.length} planow z odczytanym modelem`);
  for (const [n, m] of claude) {
    assert.notEqual(d.modelFact(m, 'claude-opus-5-6', list).tone, 'warn', `${n}: ${m} przy Opusie 5.6`);
    if (/^(Opus|Fable)/.test(m)) assert.equal(d.modelFact(m, 'claude-sonnet-5-6', list).tone, 'warn', `${n}: ${m} przy Sonnecie 5.6`);
  }
});

test('karta jednego "tak": ta sama tylko przy tym samym id i stanie', () => {
  const c = card({ second: { question: 'q', facts: [] } });
  assert.equal(d.isSameCard(c, c), true);
  assert.equal(d.isSameCard(null, c), false, 'karta juz zdjeta');
  assert.equal(d.isSameCard(d.answer(c, 'tak'), c), false, 'karta przeszla do drugiego kroku');
  assert.equal(d.isSameCard({ ...c, id: 'karta-inna-01' }, c), false);
});

test('ostrzezenie karty liczy sie z kroku, ktory widac', () => {
  const warn = [{ label: 'a', value: 'b', tone: 'warn' }];
  assert.equal(d.hasWarning(card()), false);
  assert.equal(d.hasWarning(card({ facts: warn })), true);
  const two = card({ facts: warn, second: { question: 'q', facts: [] } });
  assert.equal(d.hasWarning(d.answer(two, 'tak')), false);
});

test('karta etapu nieaktualna: etap zamkniety, inny plan, brak pliku; aktualna przechodzi', () => {
  const make = (status, isActive) => d.stageCard({ id: ID, statusMd: statusWithE5(status), statusPath: STATUS_PATH, stage: 'E5', promptText: null, sessionModel: null, isFresh: true, isActive }).card;
  const active = { kind: 'plan', statusPath: STATUS_PATH };
  const ref = d.stageRef(make('GOTOWY DO STARTU', true));
  assert.equal(d.staleStage(ref, statusWithE5('GOTOWY DO STARTU'), active), '');
  assert.equal(d.staleStage(ref, statusWithE5('W TOKU'), active), '', 'etap w toku nie jest zamkniety');
  assert.match(d.staleStage(ref, statusWithE5('ZREALIZOWANY 2026-10-09'), active), /jest już zamknięty/);
  assert.deepEqual(['ZREALIZOWANY 2026-10-09', 'W TOKU'].map((s) => d.isClosedStage(statusWithE5(s), 'E5')), [true, false]);
  assert.match(d.staleStage(ref, statusWithE5('GOTOWY DO STARTU'), { kind: 'plan', statusPath: 'docs/plany/INNY/STATUS.md' }), /to już nie PANEL_CLAUDE/);
  assert.match(d.staleStage(ref, statusWithE5('GOTOWY DO STARTU'), { kind: 'none' }), /nie jest już aktywny/);
  assert.match(d.staleStage(ref, null, active), /nie można odczytać/);
  // A plan named in the form does not have to be the active one; a stage closed from the start is the person's choice
  const named = d.stageRef(make('ZREALIZOWANY 2026-10-09', false));
  assert.equal(d.staleStage(named, statusWithE5('ZREALIZOWANY 2026-10-09'), { kind: 'none' }), '');
  // A card of 0.25.0 has no `start`: the stage is read from its action
  const { start: _none, ...old } = make('GOTOWY DO STARTU', true);
  assert.deepEqual(d.stageRef(old), { topic: 'PANEL_CLAUDE', stage: 'E5', statusPath: 'docs/plany/PANEL_CLAUDE/STATUS.md', status: '', isActive: false });
  assert.equal(d.stageRef(d.commandCard(ID, 'relai-update', []).card), null, 'inna karta nie jest karta etapu');
});

// SPEC_STATUS does not require a label before the model (FILM_PREZENTACYJNY, Aneks F): metric
// lines copied from the plans in this repository on 2026-10-13, every wording that exists there
test('model: kazdy zapis linii metrycznej z planow repo', () => {
  const line = (m) => `# STATUS — plan X\n\n${m}\n\n| Etap | Nazwa | Status | Prompt | Uwagi |`;
  const cases = [
    ['[PLAN.html](PLAN.html) · utworzony 2026-10-12 · **ZAAKCEPTOWANY 2026-10-12** · Aneks E (2026-10-13) · Opus 5.5 w Claude Code (ustawienia projektu, D-85)', 'Opus 5.5'],
    ['[PLAN.html](PLAN.html) · utworzony 2026-10-08 · **ZAAKCEPTOWANY 2026-10-10** · model wykonawczy etapów: **gpt-6.1-sol w Codeksie** (wybór użytkownika 2026-10-08; także autor planu)', 'gpt-6.1-sol'],
    ['Plan: [PLAN.html](PLAN.html) • Utworzony: 2026-08-07 • Status planu: **ZREALIZOWANY 2026-08-10** • Model wykonawczy: **Opus** (D-85)', 'Opus'],
    ['Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-10-11 · Status planu: **ZREALIZOWANY 2026-10-12** (zaakceptowany 2026-10-11) · Model wykonawczy etapów: **Opus 5.5 w świeżych sesjach** (D-85; wybór Łukasza)', 'Opus 5.5'],
    ['[PLAN.html](PLAN.html) · utworzony 2026-10-08 · **ZREALIZOWANY 2026-10-10** · model wykonawczy: Opus, w Claude Code (autor planu: Opus 5.5)', 'Opus'],
    ['Plan: [PLAN.md](PLAN.md) · Utworzony: 2026-08-12 · Status planu: **ZAAKCEPTOWANY 2026-08-13** · Model wykonawczy etapów: Fable 5.1', 'Fable 5.1'],
  ];
  for (const [m, want] of cases) assert.equal(d.requiredModel(line(m)), want, m);
  // The metric line wrapped in Markdown, label broken too (SPRZATANIE_ARTEFAKTOW, SPEC_STATUS example)
  const wrapped = 'Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-09-03 · Status planu: **ZREALIZOWANY 2026-09-03** · Model\nwykonawczy etapów: Opus (D-85; z ustawień projektu — architektura i plany: Fable)';
  assert.equal(d.requiredModel(line(wrapped)), 'Opus');
  assert.equal(d.requiredModel(line(wrapped.replace(/\n/g, '\r\n'))), 'Opus', 'CRLF');
});

test('model: kilka modeli albo brak modelu to cisza, nie zgadywanie', () => {
  const line = (m) => `# STATUS — plan X\n\n${m}\n`;
  // Several models in one line: the card cannot know which stage it is for
  assert.equal(d.requiredModel(line('Plan: [PLAN.md](PLAN.md) · Utworzony: 2026-08-12 · Model wykonawczy etapów: Opus dla E2–E3, Haiku dla reszty (wybór użytkownika)')), null);
  assert.equal(d.requiredModel(line('Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-08-12 · Status: **ZREALIZOWANY 2026-09-05 (A–C)** · Modele: Opus; **E7: gpt-5.6-terra/high w Codeksie**')), null);
  assert.equal(d.requiredModel(line('Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-09-01 · Status planu: **ZREALIZOWANY 2026-09-01**')), null);
  // A model name inside another segment is not the executing model
  assert.equal(d.requiredModel(line('[PLAN.html](PLAN.html) · utworzony 2026-10-12 · Aneks A (autor: Opus 5.5)')), null);
});

test('model etapu: prompt etapu przed planem, bo plan z dwoma modelami nie mówi, który jest dla którego etapu', () => {
  const plan = (m) => `# STATUS — plan X\n\nPlan: [PLAN.html](PLAN.html) · Utworzony: 2026-12-24 · Model wykonawczy etapów: ${m}\n`;
  // The real line of a plan whose E2 opened on Sonnet (2026-12-24)
  const mixed = plan('Opus 5.6, etapy mechaniczne Sonnet 5.6 (ustawienie projektu z 2026-09-28: złożone Opus, mechaniczne Sonnet), makiety Codex');
  assert.equal(d.requiredModel(mixed), null, 'control: the plan alone does not say');
  const cases = [
    ['Plan: X • Etap: **E2 z E8** • Wykonawca: **Opus 5.6** (plan: złożone Opus 5.6, mechaniczne Sonnet 5.6), `/effort medium`', 'Opus 5.6'],
    ['Plan: X • Etap: **E6 z E8** • Wykonawca: **Sonnet 5.6** (plan: złożone Opus 5.6)', 'Sonnet 5.6'],
    ['• Wykonawca: **Opus 5.5 do wszystkiego (z `docs/USTAWIENIA.md`, ustalony w Claude Code)**', 'Opus 5.5'],
    ['• Wykonawca: **Claude Opus 5.5** (`STATUS.md`: E16)', 'Opus 5.5'],
    ['• Wykonawca: **gpt-6.1-sol w Codeksie**', 'gpt-6.1-sol'],
    // A class instead of a name: the control line names the model, here wrapped inside its quote
    ['• Wykonawca: **model klasy wyważony** (STATUS)\n\n> **Kontrola modelu:** ten etap wymaga modelu klasy **balanced**; w tym\n> narzędziu: **Sonnet 5.6** (lista modeli)', 'Sonnet 5.6'],
  ];
  for (const [prompt, want] of cases) {
    assert.equal(d.stageModel(prompt, mixed), want, prompt);
    assert.equal(d.stageModel(prompt.replace(/\n/g, '\r\n'), mixed), want, 'CRLF: ' + prompt);
  }
});

test('model etapu: prompt milczy albo wymienia dwa modele — decyduje plan, a gdy i on milczy, null', () => {
  const plan = (m) => `Plan: [PLAN.html](PLAN.html) · Model wykonawczy etapów: ${m}\n`;
  for (const prompt of [null, '', '# PROMPT', '• Wykonawca: **Opus 5.6 dla kodu, Sonnet 5.6 dla testów**']) {
    assert.equal(d.stageModel(prompt, plan('Opus 5.6 w Claude Code')), 'Opus 5.6');
    assert.equal(d.stageModel(prompt, plan('Opus 5.6, reszta Sonnet 5.6')), null);
  }
});

test('karta etapu ostrzega według modelu z promptu, gdy plan ma dwa modele', () => {
  const statusMd = '# STATUS — plan X\n\nPlan: [PLAN.html](PLAN.html) · Status planu: **ZAAKCEPTOWANY 2026-12-24** · Model wykonawczy etapów: Opus 5.6, mechaniczne Sonnet 5.6\n\n| Etap | Nazwa | Status | Prompt | Uwagi |\n|---|---|---|---|---|\n| E2 | Baza | GOTOWY DO STARTU | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | |';
  const modelsMd = 'list-date: 2026-12-22\nstrong: Opus 5.6 | alias: opus | id: claude-opus-5-6\nbalanced: Sonnet 5.6 | alias: sonnet | id: claude-sonnet-5-6';
  const card = d.stageCard({ id: 'karta-1', statusMd, statusPath: 'docs/plany/X/STATUS.md', promptText: 'Wykonawca: **Opus 5.6**', sessionModel: 'claude-sonnet-5-6', modelsMd, isFresh: false });
  assert.equal(card.kind, 'card');
  assert.equal(card.card.facts[0].tone, 'warn');
  assert.match(card.card.facts[0].value, /plan wymaga: Opus 5\.6/);
});

test('karta etapu na realnym STATUS.md i PROMPT_ETAP_5.md', () => {
  const r = d.stageCard({ id: ID, statusMd: statusWithE5('GOTOWY DO STARTU'), statusPath: STATUS_PATH, stage: 'E5', promptText: REAL_PROMPT, sessionModel: 'claude-opus-5-5', isFresh: true });
  assert.equal(r.kind, 'card');
  const f = Object.fromEntries(r.card.facts.map((x) => [x.label, x]));
  assert.match(f.Model.value, /zgodny z planem \(Opus\)/);
  assert.equal(f.Model.tone, 'ok');
  assert.equal(f.Plan.value, 'PANEL_CLAUDE · ZREALIZOWANY');
  assert.equal(f.Etap.value, 'E5 z E9 · Decyzje w panelu · gotowy do startu');
  assert.equal(f['Katalog roboczy'].value, '.claude/relai/work/PANEL_CLAUDE/E5/');
  // The count on the material: boxes between "## Weryfikacja" and the next "## "
  const sect = REAL_PROMPT.split('## Weryfikacja')[1].split(/\r?\n## /)[0];
  const boxes = (sect.match(/^\s*- \[[ xX]\]/gm) || []).length;
  assert.ok(boxes >= 10, 'kontrola pozytywna: sekcja Weryfikacja ma punkty');
  assert.equal(f.Weryfikacja.value, d.count(boxes, 'punkt', 'punkty', 'punktów'));
  assert.equal(f.Uwaga, undefined);
  assert.deepEqual(r.card.actions, [{ kind: 'clear' }, { kind: 'command', command: 'relai-stage', args: `PANEL_CLAUDE E5 ${d.CONSENT_FLAG} ${ID}` }]);
  assert.deepEqual(d.stepsToRun(r.card), [], 'R4: /clear nie pada bez "tak"');
});

test('karta etapu: biezacy czat bez /clear, slabszy model ostrzega pierwszy, etap w toku', () => {
  const r = d.stageCard({ id: ID, statusMd: statusWithE5('W TOKU'), statusPath: STATUS_PATH, stage: 'E5', promptText: REAL_PROMPT, sessionModel: 'Sonnet 5.5', modelsMd: MODELS, isFresh: false });
  assert.equal(r.kind, 'card');
  assert.equal(r.card.actions.some((a) => a.kind === 'clear'), false);
  assert.equal(r.card.facts[0].label, 'Model');
  assert.equal(r.card.facts[0].tone, 'warn');
  assert.match(r.card.facts[0].value, /przełącz przed startem/);
  assert.match(r.card.facts.find((x) => x.label === 'Uwaga').value, /dokończyć czy od nowa/);
});

test('karta etapu: zablokowana, gdy komenda i tak by nie wystartowala', () => {
  // Whatever bold status the real metric line carries today (accepted, closed), it becomes pending
  const pending = REAL_STATUS.replace(/\*\*(ZAAKCEPTOWANY|ZREALIZOWANY) \d{4}-\d{2}-\d{2}\*\*/, '**DO AKCEPTACJI**');
  assert.notEqual(pending, REAL_STATUS, 'kontrola: linia metryczna podmieniona');
  assert.equal(d.stageCard({ id: ID, statusMd: pending, statusPath: STATUS_PATH, promptText: null, sessionModel: null, isFresh: true }).kind, 'blocked');
  assert.equal(d.stageCard({ id: ID, statusMd: REAL_STATUS, statusPath: STATUS_PATH, promptText: null, stage: 'E42', sessionModel: null, isFresh: true }).kind, 'blocked');
});

test('karta etapu: prompt bez katalogu roboczego i brak promptu mowione wprost', () => {
  const r = d.stageCard({ id: ID, statusMd: statusWithE5('GOTOWY DO STARTU'), statusPath: STATUS_PATH, stage: 'E5', promptText: '# P\n\n## Weryfikacja\n\n- [ ] a\n', sessionModel: null, isFresh: false });
  const f = Object.fromEntries(r.card.facts.map((x) => [x.label, x.value]));
  assert.match(f['Katalog roboczy'], /prompt go nie podaje/);
  assert.equal(f.Weryfikacja, '1 punkt');
  assert.match(f.Model, /modelu sesji nie odczytano/);
  const none = d.stageCard({ id: ID, statusMd: statusWithE5('GOTOWY DO STARTU'), statusPath: STATUS_PATH, stage: 'E5', promptText: null, sessionModel: null, isFresh: false });
  assert.match(none.card.facts.find((x) => x.label === 'Weryfikacja').value, /brak promptu/);
  assert.equal(d.copyText(STATUS_PATH, 'E5'), '/relai-stage PANEL_CLAUDE E5', 'kopia promptu bez zgody');
});

// NOWA_SESJA N1: the card's one step opens a new session; no /clear, no token in the command typed
// there (that session's hook would cut it), the consent goes by the file
test('karta etapu w nowej sesji: dokladnie jeden krok newSession, bez /clear i bez tokenu', () => {
  for (const via of ['link', 'app']) {
    const r = d.stageCard({ id: ID, statusMd: statusWithE5('GOTOWY DO STARTU'), statusPath: STATUS_PATH, stage: 'E5', promptText: REAL_PROMPT, sessionModel: 'claude-opus-5-5', isFresh: true, isNew: true, via });
    assert.equal(r.kind, 'card');
    assert.deepEqual(r.card.actions.map((a) => a.kind), ['newSession']);
    assert.deepEqual(r.card.actions[0], { kind: 'newSession', command: 'relai-stage', args: 'PANEL_CLAUDE E5', topic: 'PANEL_CLAUDE', stage: 'E5', name: 'Decyzje w panelu', card: ID });
    assert.equal(d.hasConsent(r.card.actions[0].args), false);
    const chat = r.card.facts.find((x) => x.label === 'Sesja').value;
    assert.match(chat, via === 'app' ? /zapyta tam o start; ta sesja zostaje/ : /Enter tam; ta sesja zostaje; zgoda ważna 10 min/);
    assert.deepEqual(d.stepsToRun(r.card), [], 'R4: nic przed "tak"');
  }
});

test('karta etapu w nowej sesji: temat, ktorego plik zgody nie uniesie, blokuje karte przed "tak"', () => {
  const x = { id: ID, statusMd: statusWithE5('GOTOWY DO STARTU'), statusPath: 'docs/plany/PLAN.X/STATUS.md', stage: 'E5', promptText: null, sessionModel: null, isFresh: false };
  const r = d.stageCard({ ...x, isNew: true });
  assert.equal(r.kind, 'blocked');
  assert.match(r.reason, /wybierz sesję „świeża”/);
  assert.equal(d.stageCard(x).kind, 'card', 'kontrola: ten sam plan bez nowej sesji daje karte');
});

const AT = Date.UTC(2026, 9, 12, 10, 0);
const HERE = 'C:\\Users\\Lukasz\\Desktop\\RelAI';
const WANT = { now: AT + 60_000, cwd: 'c:/Users/Lukasz/Desktop/RelAI/', topic: 'PANEL_X', stage: 'E2' };

test('plik zgody: liczy sie tylko ten etap, ten folder, w 10 min, raz', () => {
  const FILE = d.consentFile({ card: ID, topic: 'PANEL_X', stage: 'E2', cwd: HERE, at: AT });
  assert.equal(d.consentPath('PANEL_X', 'E2'), '.claude/relai/zgoda-etapu/PANEL_X-E2.json');
  assert.throws(() => d.consentPath('../X', 'E2'), 'temat ze sciezka to blad');
  assert.deepEqual(d.consentOf(FILE, WANT), { ok: true, card: ID }, 'kontrola pozytywna: ta sama sciezka zapisana inaczej');
  assert.deepEqual(d.consentOf(FILE, { ...WANT, now: AT + d.CONSENT_TTL_MS }), { ok: true, card: ID }, 'granica 10 min wlacznie');
  assert.equal(d.consentOf(FILE, { ...WANT, now: AT + d.CONSENT_TTL_MS + 1 }).reason, 'zgoda wygasła');
  assert.equal(d.consentOf(FILE, { ...WANT, now: AT - 1 }).reason, 'zgoda wygasła', 'czas z przyszlosci nie jest zgoda');
  assert.equal(d.consentOf(FILE, { ...WANT, cwd: 'C:/Users/Lukasz/Desktop/Inny' }).reason, 'zgoda z innego folderu');
  assert.equal(d.consentOf(FILE, { ...WANT, stage: 'E3' }).reason, 'zgoda na inny etap');
  assert.equal(d.consentOf(d.usedConsent(FILE, AT + 1000), WANT).reason, 'zgoda już użyta');
  assert.equal(d.consentOf(null, WANT).reason, 'brak pliku zgody');
  assert.equal(d.consentOf('{', WANT).reason, 'plik zgody nieczytelny');
  assert.equal(d.consentOf(FILE.replace(ID, 'X'), WANT).reason, 'plik zgody nieczytelny', 'id karty spoza wzorca');
});

test('komenda nowej sesji: plik zgody obsluguje wylacznie "TEMAT EN"', () => {
  assert.deepEqual(d.stageArgs('PANEL_X E2'), { topic: 'PANEL_X', stage: 'E2' });
  assert.deepEqual(d.stageArgs('  PANEL_X   E2 '), { topic: 'PANEL_X', stage: 'E2' });
  assert.equal(d.stageArgs('E2'), null);
  assert.equal(d.stageArgs(''), null);
  assert.equal(d.stageArgs('PANEL_X E2 cos'), null);
  assert.equal(d.stageArgs('PANEL_X krok'), null);
});

const TASKS = JSON.stringify([
  { id: 'a', title: 'Kod', files: ['src/a.js'], dependsOn: [], role: 'coder', runtime: 'claude-code', model: 'opus' },
  { id: 'b', title: 'Testy', files: ['src/a.js', 'test/a.test.js'], dependsOn: [], role: 'tester', runtime: 'codex', model: '' },
  { id: 'c', title: 'Przeglad', files: [], dependsOn: ['b'], role: 'reviewer', runtime: 'cursor', model: '' },
]);

test('zaloga: szkic edytowalny tylko przed startem, przebieg z manifestem nietkniety', () => {
  const live = d.crewDraft('r1', TASKS, '{"tasks":[]}');
  assert.equal(live.isEditable, false);
  const r = d.setTask(live, 'a', 'role', 'tester');
  assert.notEqual(r.error, '');
  assert.equal(r.draft, live);
  assert.equal(d.crewCard(ID, live).kind, 'blocked');
  assert.equal(d.crewDraft('r1', '{zly', null).isEditable, false);
});

test('zaloga: pola nieznane panelowi zostaja, zmienia sie tylko edytowane (C1-4)', () => {
  const file = [{ id: 'a', title: 'Kod', done: 'node --test', extra: { x: [1, null] } }, { id: 'b', role: 'tester', dependsOn: ['a'], done: 'raport' }];
  const draft = d.crewDraft('r1', JSON.stringify(file), null);
  assert.deepEqual(JSON.parse(d.serializeDraft(draft)), file, 'bez edycji plik ma te same pola, bez dopisanych pustych');
  const edited = d.setTask(draft, 'b', 'model', 'opus').draft;
  assert.deepEqual(JSON.parse(d.serializeDraft(edited)), [file[0], { ...file[1], model: 'opus' }]);
  assert.equal(d.crewCard(ID, edited).card.actions[0].expected, JSON.stringify(file), 'karta niesie tekst, z ktorego powstala');
  for (const bad of [{ title: 'bez id' }, { id: '' }, { id: 7 }, null]) {
    const r = d.crewDraft('r1', JSON.stringify([file[0], bad]), null);
    assert.equal(r.isEditable, false);
    assert.match(r.reason, /zadanie nr 2/);
    assert.equal(d.crewCard(ID, r).kind, 'blocked');
  }
});

test('zaloga: zapis tylko przed startem i na nieruszonym pliku (C1-3)', () => {
  assert.equal(d.crewWriteBlock({ isStarted: false, tasksText: 'x', expected: 'x' }), '');
  assert.match(d.crewWriteBlock({ isStarted: true, tasksText: 'x', expected: 'x' }), /wystartował/);
  assert.match(d.crewWriteBlock({ isStarted: false, tasksText: 'y', expected: 'x' }), /zmienił się/);
  assert.match(d.crewWriteBlock({ isStarted: false, tasksText: null, expected: 'x' }), /zmienił się/);
  assert.match(d.crewWriteBlock({ isStarted: false, tasksText: 'x' }), /przed aktualizacją/);
  assert.equal(d.runOfTasks(d.crewTasksPath('r1')), 'r1');
  assert.equal(d.runOfTasks('.claude/relai/panel/cennik.json'), null);
});

test('fraza: karta niesie dokladny tekst, bez "tak" nic nie idzie', () => {
  const r = d.phraseCard(ID, 'zapisz pracę', 'testy i commit');
  assert.equal(r.kind, 'card');
  assert.deepEqual(r.card.actions, [{ kind: 'submit', text: 'zapisz pracę' }]);
  assert.deepEqual(d.stepsToRun(r.card), []);
  assert.equal(d.hasWarning(r.card), false, 'karta frazy ma "Tak" takze na pasku');
  assert.equal(d.phraseCard(ID, '  ', '').kind, 'blocked');
});

test('zaloga: edycja niemutujaca, listy zamkniete, fale wg crew.js', () => {
  const draft = d.crewDraft('r1', TASKS, null);
  assert.deepEqual(d.draftWaves(draft).waves, [['a'], ['b'], ['c']], 'wspolny plik a/b rozdziela fale');
  const moved = d.setTask(draft, 'b', 'files', ['test/a.test.js']);
  assert.equal(moved.error, '');
  assert.deepEqual(d.draftWaves(moved.draft).waves, [['a', 'b'], ['c']]);
  assert.deepEqual(draft.tasks[1].files, ['src/a.js', 'test/a.test.js'], 'szkic wejsciowy nietkniety');
  assert.match(d.setTask(draft, 'a', 'role', 'admin').error, /spoza listy/);
  assert.match(d.setTask(draft, 'a', 'runtime', 'gemini').error, /spoza listy/);
  assert.match(d.setTask(draft, 'a', 'model', 'opus; rm -rf').error, /modelu/);
  assert.equal(d.setTask(draft, 'a', 'model', 'claude-opus-5-6[1m]').error, '', 'jak w formularzu /relai-crew');
  assert.match(d.setTask(draft, 'a', 'files', ['../poza']).error, /poza projekt/);
  assert.match(d.setTask(draft, 'zz', 'role', 'coder').error, /nie ma zadania/);
  assert.match(d.addTask(draft, { ...draft.tasks[0] }).error, /powtórzone/);
  const gone = d.removeTask(draft, 'b').draft;
  assert.deepEqual(gone.tasks.map((t) => [t.id, t.dependsOn]), [['a', []], ['c', []]]);
  const cyc = d.setTask(d.setTask(draft, 'a', 'dependsOn', ['c']).draft, 'c', 'dependsOn', ['a']).draft;
  assert.equal(d.crewCard(ID, cyc).kind, 'blocked');
  const ok = d.crewCard(ID, moved.draft);
  assert.equal(ok.kind, 'card');
  assert.equal(ok.card.facts[0].value, 'a @claude-code/coder [opus], b @codex/tester');
  assert.deepEqual(ok.card.actions.map((a) => a.kind), ['write', 'submit'], 'najpierw plik, potem zdanie do czatu');
  assert.equal(ok.card.actions[0].path, '.claude/relai/work/CREW/r1/zadania.json');
  assert.deepEqual(JSON.parse(ok.card.actions[0].text)[1].files, ['test/a.test.js']);
  assert.match(ok.card.actions[1].text, /3 zadania, 2 fale/);
  assert.deepEqual(d.stepsToRun(ok.card), [], 'nic nie zapisane bez "tak"');
  const evil = { ...moved.draft, run: '../../docs' };
  assert.equal(d.crewCard(ID, evil).kind, 'blocked', 'nazwa przebiegu nie wyprowadza zapisu poza CREW');
  assert.deepEqual(JSON.parse(d.serializeDraft(moved.draft))[1].files, ['test/a.test.js']);
});

test('sprzatanie: nic nie jest zaznaczone na starcie, chronione osobno', () => {
  const report = JSON.stringify({
    grupy: [
      { id: 'work:E3', nazwa: 'etap zamkniety E3', bajty: 2 * 1048576, pytanie: 'q', pozycje: [{}] },
      { id: 'temp:relai', nazwa: 'temp', bajty: 1048576, pytanie: 'q', pozycje: [{}, {}] },
    ],
    chronione: [{ wzgledna: '.claude/relai/work/PANEL_CLAUDE/E5', chronione: { powod: 'etap trwa' } }],
  });
  const c = d.cleanChoices(report);
  assert.equal(c.groups.length, 2, 'kontrola pozytywna: grupy wczytane');
  assert.equal(c.groups.filter((g) => g.isPicked).length, 0);
  assert.deepEqual(c.kept, [{ path: '.claude/relai/work/PANEL_CLAUDE/E5', reason: 'etap trwa' }]);
  assert.equal(d.cleanCard(ID, c).kind, 'blocked', 'nic nie zaznaczono — nie ma czego potwierdzac');
  const one = d.togglePick(c, 'work:E3');
  assert.equal(c.groups[0].isPicked, false, 'wybor niemutujacy');
  const r = d.cleanCard(ID, one);
  assert.equal(r.kind, 'card');
  assert.equal(r.card.question, 'Skasować 1 grupę (2,00 MB)?');
  assert.equal(d.count(5, 'grupę', 'grupy', 'grup'), '5 grup');
  assert.equal(d.count(22, 'grupę', 'grupy', 'grup'), '22 grupy');
  assert.equal(d.count(12, 'grupę', 'grupy', 'grup'), '12 grup');
  assert.equal(r.card.actions[0].kind, 'command', 'host odrzuca prompt od "/" z wtyczki (P-022)');
  assert.equal(r.card.actions[0].command, 'relai-clean');
  assert.match(r.card.actions[0].args, /skasować grupy `work:E3`.*zostawić tym razem `temp:relai`/);
  assert.doesNotMatch(r.card.actions[0].args, /[\r\n]/);
  assert.deepEqual(d.stepsToRun(r.card), []);
  assert.equal(d.cleanChoices('nie json').error !== '', true);
});

test('sprzatanie: proces panelu to jedna zamknieta lista argumentow', () => {
  assert.deepEqual([...d.CLEAN_ARGV], ['node', '.claude/relai/tools/clean-work.js', 'raport', '--json']);
  assert.equal(Object.isFrozen(d.CLEAN_ARGV), true);
});

test('aktualizacja i modele: wersja i data listy z realnych plikow', () => {
  const ust = fs.readFileSync(path.join(ROOT, 'docs/USTAWIENIA.md'), 'utf8');
  assert.match(d.projectVersion(ust), /^\d+\.\d+\.\d+$/);
  assert.equal(d.projectVersion('brak'), null);
  // The list the plugin ships (tracked); the project's copy in .claude/relai/ is outside git and
  // a clean clone has none (L-0156, E7)
  const modele = fs.readFileSync(path.join(ROOT, 'plugin/adapters/claude-code/MODELE.md'), 'utf8');
  assert.match(d.listDate(modele), /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(d.listDate('list-date is described here'), null);
  assert.equal(d.daysBetween('2026-10-08', '2026-10-09'), 1);
  assert.equal(d.daysBetween(null, '2026-10-09'), null);
  const r = d.commandCard(ID, 'relai-models', [{ label: 'Lista', value: '2026-10-08' }]);
  assert.deepEqual(r.card.actions, [{ kind: 'command', command: 'relai-models', args: '' }]);
});
