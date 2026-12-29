'use strict';

// The documents of an English RelAI project (USPRAWNIENIA_PANELU E7, C1-13): each is written here in both languages,
// and the panel has to read the same thing out of the two.

const assert = require('node:assert/strict');
const test = require('node:test');

const decisions = require('../decisions.mjs');
const { columnOf, findProject, readDoc, SECTIONS } = require('../doc-names.mjs');
const { setLanguage } = require('../lang.mjs');
const phrases = require('../phrases.mjs');
const plan = require('../plan-state.mjs');
const progress = require('../progress.mjs');

const statusPl = (rows, metric) => `# STATUS\n\n[PLAN.html](PLAN.html) · ${metric}\n\n| Etap | Nazwa | Status | Prompt | Uwagi |\n|---|---|---|---|---|\n${rows.map((s, i) => `| E${i + 1} | N${i + 1} | ${s} | — | |`).join('\n')}\n`;
const statusEn = (rows, metric) => `# STATUS\n\n[PLAN.html](PLAN.html) · ${metric}\n\n| Stage | Name | Status | Prompt | Notes |\n|---|---|---|---|---|\n${rows.map((s, i) => `| E${i + 1} | N${i + 1} | ${s} | — | |`).join('\n')}\n`;

const STAGES = [
  ['ZREALIZOWANY 2026-12-20', 'COMPLETED 2026-12-20'], ['ZREALIZOWANY', '**DONE** 2026-12-20'], ['POMINIĘTY', 'SKIPPED — out of scope'],
  ['**W TOKU**', '**IN PROGRESS**'], ['GOTOWY DO STARTU', 'READY TO START'], ['OCZEKUJE', 'PENDING'], ['OCZEKUJE', 'Waiting'],
];
const PLANS = [
  ['**ZAAKCEPTOWANY 2026-12-20**', '**ACCEPTED 2026-12-20**'], ['**DO AKCEPTACJI**', '**AWAITING APPROVAL**'], ['**WSTRZYMANY 2026-10-27**', '**ON HOLD 2026-10-27**'],
  ['**ZREALIZOWANY**', '**COMPLETED**'], ['**W TOKU**', '**IN PROGRESS**'], ['**CZĘŚCIOWO ZREALIZOWANY**', '**PARTIALLY COMPLETED**'],
];

test('stages and plan statuses: the English spellings read as the Polish values', () => {
  for (const [pl, en] of PLANS) {
    const polish = plan.parseStatus(statusPl(STAGES.map((s) => s[0]), pl));
    const english = plan.parseStatus(statusEn(STAGES.map((s) => s[1]), en));
    assert.deepEqual(english, polish, en);
    assert.equal(english.stages.length, STAGES.length);
    assert.ok(english.planStatus);
  }
});

test('a word that only starts like a status is not one', () => {
  const { stages } = plan.parseStatus(statusEn(['DONENESS', 'PENDINGS', 'IN PROGRESSION', 'COMPLETED'], '**ACCEPTED**'));
  assert.deepEqual(stages.map((s) => s.id), ['E4']);
});

test('the active plan line: English, bold, in a list, none', () => {
  const linked = { kind: 'plan', plan: 'X', statusPath: 'docs/plany/X/STATUS.md' };
  for (const line of ['Active plan: [X](docs/plany/X/STATUS.md) — note', '**Active plan:** [X](docs/plany/X/STATUS.md)', '**Aktywny plan:** [X](docs/plany/X/STATUS.md)', '- Active plan: [X](docs/plany/X/STATUS.md)']) {
    assert.deepEqual(plan.parseActivePlan(`# CLAUDE\n\n${line}\n`), linked, line);
  }
  for (const line of ['Active plan: none', '**Active plan:** none', '**Active plan:** **none**', '**Aktywny plan:** brak']) assert.deepEqual(plan.parseActivePlan(line), { kind: 'none' }, line);
  assert.equal(plan.parseActivePlan('- Aktywny plan: brak oznacza, że nie ma planu.\n\nAktywny plan: [X](docs/plany/X/STATUS.md)').kind, 'plan', 'a plain line before one in a list');
  assert.equal(plan.parseActivePlan('Aktywny plan: brak\n\n- **Aktywny plan:** [X](docs/plany/X/STATUS.md)').kind, 'none');
  assert.equal(plan.parseActivePlan('Active plan: X, see STATE').kind, 'unknown');
  assert.equal(plan.parseActivePlan('Read the active plan: it is in docs.').kind, 'none');
});

test('a plan nobody can read says so, in the project\'s language, and never looks like an empty one', async () => {
  const of = async (status) => plan.planState('Active plan: [X](docs/plany/X/STATUS.md)', () => status);
  const strange = '| Key | Value |\n|---|---|\n| E1 | x |\n';
  assert.deepEqual(await of(strange), { kind: 'unknown', reason: 'nie rozpoznaję tabeli etapów w docs/plany/X/STATUS.md' });
  assert.deepEqual(await of(statusEn(['blorp'], '**ACCEPTED**')), { kind: 'unknown', reason: 'nie rozpoznaję statusów etapów w docs/plany/X/STATUS.md' });
  assert.equal((await of('')).kind, 'ok');
  setLanguage('en');
  try {
    assert.doesNotMatch((await of(strange)).reason, /nie rozpoznaj/);
    assert.match((await of(strange)).reason, /docs\/plany\/X\/STATUS\.md/);
    assert.equal(plan.statusWords('W TOKU'), 'in progress');
    assert.equal(plan.statusWords('ZAMKNIĘTA 2026-12-01'), 'closed 2026-12-01');
  } finally { setLanguage(null); }
});

test('the stage prompt: checks, model, working folder', () => {
  const pl = '# P\n\nWykonawca: **Opus 5.6 w Claude Code**\n\n> **Katalog roboczy tego etapu: `.claude/relai/work/X/E2/`.**\n\n## Weryfikacja\n\n- [x] a\n- [ ] b\n\n## Na koniec\n\n- [ ] c\n';
  for (const en of [
    '# P\n\nExecutor: **Opus 5.6 in Claude Code**\n\n> **Working folder of this stage: `.claude/relai/work/X/E2/`.**\n\n## Verification\n\n- [x] a\n- [ ] b\n\n## At the end\n\n- [ ] c\n',
    '# P\n\nExecuting model: **Opus 5.6 (high)**\n\n> **Working directory for this stage: `.claude/relai/work/X/E2/`.**\n\n## Verification (every point has to pass)\n\n- [x] a\n- [ ] b\n\n## At the end\n\n- [ ] c\n',
  ]) {
    assert.equal(decisions.stageModel(en, ''), 'Opus 5.6');
    assert.equal(decisions.stageModel(en, ''), decisions.stageModel(pl, ''));
    assert.deepEqual(decisions.workDir(en, 'X', 'E2'), decisions.workDir(pl, 'X', 'E2'));
    assert.equal(decisions.verificationCount(en), 2);
    assert.deepEqual(progress.checklist(en), progress.checklist(pl));
  }
  assert.equal(decisions.requiredModel('[PLAN.html](PLAN.html) · **ACCEPTED** · Execution model for stages: Opus, in Claude Code'), 'Opus');
});

test('the cheat sheet: phrases in English quotes, commands and their rows', () => {
  const sheet = phrases.parseSheet('# COMMANDS\n\n## Commands\n\n| Command | What | When |\n|---|---|---|\n| `/relai-stage` | runs a stage | when ready |\n\n## Phrases that work\n\n| You say | What happens |\n|---|---|\n| “let\'s continue” / “status check” | reads the documents |\n| "make a plan for …" | a plan appears |\n');
  assert.equal(sheet.reason, null);
  assert.equal(sheet.rejected, 0);
  assert.deepEqual(sheet.phrases.map((p) => [p.phrase, p.isTemplate]), [["let's continue", false], ['make a plan for …', true]]);
  assert.deepEqual(sheet.commands.map((c) => [c.command, c.what, c.when]), [['relai-stage', 'runs a stage', 'when ready']]);
  assert.equal(phrases.parseSheet('## Frazy, które działają\n\n| Powiesz | Skutek |\n|---|---|\n| "zapisz" | x |\n').rejected, 1, 'a Polish sheet keeps its Polish quotes');
  assert.equal(phrases.isReadOnlyPhrase('status check'), phrases.isReadOnlyPhrase('sprawdź status'));
});

test('names of files and headings: both languages, the Polish file first', async () => {
  const disk = (files) => async (path) => files[path] ?? null;
  assert.deepEqual(await findProject(disk({ 'C:/p/docs/SETTINGS.md': 'RelAI version: 3' }), ['C:/p/src', 'C:/p']), { root: 'C:/p', language: 'en' });
  assert.deepEqual(await findProject(disk({ 'C:/p/docs/USTAWIENIA.md': 'Wersja RelAI: 3', 'C:/p/docs/SETTINGS.md': 'RelAI version: 3' }), ['C:/p']), { root: 'C:/p', language: 'pl' });
  assert.equal(await findProject(disk({ 'C:/p/docs/SETTINGS.md': 'my settings' }), ['C:/p']), null);
  assert.equal((await readDoc(disk({ 'docs/COMMANDS.md': 'x' }), 'sheet')).path, 'docs/COMMANDS.md');
  assert.equal(await readDoc(disk({}), 'sheet'), null);
  assert.equal(columnOf(['Stage', 'Name', 'Status', 'Prompt'], 'Prompt'), 3);
  assert.ok(SECTIONS.verification.test('## Verification') && !SECTIONS.verification.test('## Verifications'));
});
