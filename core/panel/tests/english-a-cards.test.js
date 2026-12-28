'use strict';

// The cards and the forms of an English project (USPRAWNIENIA_PANELU E7, step 2 part A, the tester's): what the screens
// of panel/hooks/english-a-fixture.ts do not reach — each reason a card or a form refuses with, the numbers of a clean-up,
// and that a command, its values and the consent are the same in both languages.

const assert = require('node:assert/strict');
const test = require('node:test');

const commands = require('../commands.mjs');
const d = require('../decisions.mjs');
const lang = require('../lang.mjs');
const { lexicon, polishIn } = require('../polish.mjs');
const { titleOf } = require('../session-title.mjs');
const { EN: COMMAND_WORDS } = require('../words-commands.mjs');
const { EN: DECISION_WORDS } = require('../words-decisions.mjs');

const said = (language, fn) => { lang.setLanguage(language); try { return fn(); } finally { lang.setLanguage(null); } };
const inEnglish = (fn) => said('en', fn);
const SETS = [COMMAND_WORDS, DECISION_WORDS];
const KNOWN = lexicon(SETS.flatMap((s) => Object.keys(s)), SETS.flatMap((s) => Object.values(s)));
const ID = 'k7x2m9qa';

/** Each case says something else in English than in Polish, and no Polish word. */
function speaksEnglish(cases) {
  for (const [name, fn] of Object.entries(cases)) {
    const [en, pl] = [inEnglish(fn), said('pl', fn)].map(String);
    assert.notEqual(en, '', name);
    assert.notEqual(en, pl, `${name}: the same words in both languages`);
    assert.deepEqual(polishIn(en, KNOWN), [], `${name}: ${en}`);
  }
}
const thrown = (fn) => () => { try { fn(); } catch (err) { return err.message; } return ''; };

// ---------- the commands ----------

const FORMS = [...commands.FORMS, ...commands.MOD_FORMS];
const SAMPLES = ['E5', 'PAYMENTS', 'opus', '2026-12-01', '2.7.0', '10,5', '7', 'a few words'];
/** A value the field takes. */
const valid = (f) => (f.pattern ? SAMPLES.find((s) => f.pattern.test(s)) : 'a few words');
/** Every form with each of its choices taken, each text filled in. */
const filledForms = () => FORMS.flatMap((form) => {
  const texts = Object.fromEntries(form.fields.filter((f) => f.kind !== 'choice').map((f) => [f.key, valid(f)]));
  const picks = form.fields.filter((f) => f.kind === 'choice').flatMap((f) => f.options.map((o) => ({ ...(f.when ? { [f.when.key]: f.when.values[0] } : {}), [f.key]: o.value })));
  return [{}, ...picks].map((p) => ({ form, values: { ...texts, ...p } }));
});

test('a command is built the same in both languages, whatever is chosen: no value and no switch is translated', () => {
  const all = filledForms();
  assert.ok(all.length > 80, String(all.length));
  for (const { form, values } of all) {
    const [en, pl] = ['en', 'pl'].map((l) => said(l, () => commands.buildCommand(form, values)));
    assert.deepEqual([en.isOk, en.args, en.text], [true, pl.args, pl.text], JSON.stringify([form.command, values, en.errors]));
  }
  const args = (command, values) => inEnglish(() => commands.buildCommand(commands.formOf(command), values).args);
  assert.equal(args('relai-changelog', { range: 'date', date: '2026-12-01' }), 'od 2026-12-01');
  assert.equal(args('relai-changelog', { range: 'last', last: '10' }), 'ostatnie 10');
  assert.equal(args('relai-prompt', { target: 'opus', text: 'x' }), '--dla opus x');
  assert.equal(args('relai-prompt', { mode: 'on', scope: '--globalnie' }), 'on --globalnie');
  assert.equal(args('relai-cache-keeper-handoff', { mode: 'dalej' }), 'dalej');
  assert.equal(args('relai-clean', { mode: 'raport' }), 'raport');
});

test('each thing a form refuses is said in English, with the label of its field', () => {
  let n = 0;
  for (const form of FORMS) for (const f of form.fields) {
    const depends = f.when ? { [f.when.key]: f.when.values[0] ?? 'NAME' } : {};
    const wrong = f.kind === 'choice' ? ['nowhere'] : ['a\nb', ...(f.isRequired ? [''] : []), ...(f.pattern && !f.pattern.test('!') ? ['!'] : [])];
    for (const v of wrong) {
      const errors = () => commands.buildCommand(form, { ...depends, [f.key]: v }).errors;
      const own = inEnglish(errors);
      assert.ok(own.length, `${form.command} ${f.key}`);
      assert.deepEqual(own.flatMap((e) => polishIn(e, KNOWN)), [], own.join(' · '));
      n += 1;
    }
  }
  assert.ok(n > 50, String(n));
  const form = { command: 'x', argumentHint: '', fields: [{ kind: 'text', key: 'a', label: 'tryb', pattern: /^\d$/ }] };
  assert.deepEqual(inEnglish(() => commands.buildCommand(form, { a: 'z' }).errors), ['mode: wrong format']);
});

// ---------- the stage card ----------

const status = (rows, metric = '**ACCEPTED 2026-12-20** · Execution model for stages: Opus 5.6') =>
  `# STATUS\n\nPlan: [PLAN.html](PLAN.html) · Plan status: ${metric}\n\n| Stage | Name | Status | Prompt | Notes |\n|---|---|---|---|---|\n${rows.map((s, i) => `| E${i + 1} | Name ${i + 1} | ${s} | — | |`).join('\n')}\n`;
const card = (more = {}) => d.stageCard({ id: ID, statusMd: status(['COMPLETED', 'READY TO START']), statusPath: 'docs/plany/PANEL_X/STATUS.md', promptText: null, sessionModel: 'claude-opus-5-6', isFresh: false, ...more });
const MODELS = 'list-date: 2026-10-08\nstrong: Opus 5.6 | alias: opus | id: claude-opus-5-6\nbalanced: Sonnet 5.6 | alias: sonnet | id: claude-sonnet-5-6\ncheap: Haiku 5.5 | alias: haiku | id: claude-haiku-5-5\n';

test('why a stage card cannot be made', () => speaksEnglish({
  'awaiting approval': () => card({ statusMd: status(['READY TO START'], '**AWAITING APPROVAL**') }).reason,
  'no such stage': () => card({ stage: 'E9' }).reason,
  'nothing to start': () => card({ statusMd: status(['COMPLETED', 'COMPLETED']) }).reason,
  'a name a new session cannot take': () => card({ statusPath: 'docs/plany/PLAN X/STATUS.md', isNew: true }).reason,
}));

test('why a stage card no longer holds', () => {
  const ref = { topic: 'PANEL_X', stage: 'E2', statusPath: 'docs/plany/PANEL_X/STATUS.md', status: 'GOTOWY DO STARTU', isActive: true };
  const here = { kind: 'plan', statusPath: ref.statusPath };
  speaksEnglish({
    'another plan': () => d.staleStage(ref, status(['COMPLETED', 'PENDING']), { kind: 'plan', statusPath: 'docs/plany/Y/STATUS.md' }),
    'no plan': () => d.staleStage(ref, null, { kind: 'none' }),
    'the file is gone': () => d.staleStage(ref, null, here),
    'the stage is gone': () => d.staleStage(ref, status(['COMPLETED']), here),
    'the stage is closed': () => d.staleStage(ref, status(['COMPLETED', 'SKIPPED']), here),
  });
  assert.equal(inEnglish(() => d.staleStage(ref, status(['COMPLETED', 'SKIPPED']), here)), 'stage E2 is already skipped');
});

test('the model on a stage card: who runs and who is needed never change places', () => {
  const fact = (...args) => inEnglish(() => d.modelFact(...args));
  const value = (...args) => fact(...args).value;
  assert.deepEqual(fact('Opus 5.6', 'claude-sonnet-5-6', MODELS), { label: 'Model', value: 'session: claude-sonnet-5-6 (balanced), the plan needs Opus 5.6 (strong): switch before the start', tone: 'warn' });
  assert.deepEqual(fact('Sonnet 5.6', 'claude-opus-5-6', MODELS), { label: 'Model', value: 'session: claude-opus-5-6 (strong), the plan names Sonnet 5.6 (balanced): higher class, ready to start', tone: 'ok' });
  assert.match(value('Opus 5.5', 'claude-opus-5-6', MODELS), /names Opus 5\.5 \(strong\): same class/);
  assert.equal(value('Opus 5.6', 'claude-opus-5-6', null), 'claude-opus-5-6: as the plan asks (Opus 5.6)');
  assert.equal(value(null, 'claude-opus-5-6', null), 'session: claude-opus-5-6; the plan names no model');
  assert.equal(value('Opus 5.6', null, null), 'the plan needs Opus 5.6; the model of the session could not be read');
  assert.equal(value('Opus 5.6', 'gpt-6', null), 'session: gpt-6, the plan needs Opus 5.6; classes not compared (there is no list of models)');
  assert.match(value('Opus 5.6', 'gpt-6', MODELS), /\(gpt-6 is not on the model list \(list date: 2026-10-08\)\)$/);
  assert.match(value('Opus 5.6', 'gpt-6', MODELS.replace(/^.*\n/, '')), /model list \(list date: unknown\)\)$/);
});

test('the facts of a stage card, a new session by the app and by the link, and the command it sends', () => {
  const facts = (more) => Object.fromEntries(inEnglish(() => card(more)).card.facts.map((f) => [f.label, f.value]));
  const own = facts();
  assert.deepEqual([own.Plan, own.Stage], ['PANEL_X · accepted', 'E2 of E2 · Name 2 · ready to start']);
  assert.deepEqual(['Working folder', 'Checks', 'Session'].filter((l) => !(l in own)), []);
  assert.equal(facts({ promptText: '## Verification\n\n- [ ] a\n' }).Checks, '1 check');
  assert.equal(facts({ promptText: '## Verification\n\n- [ ] a\n- [ ] b\n' }).Checks, '2 checks');
  assert.equal(facts({ statusMd: status(['IN PROGRESS'], '**SOMETHING ELSE**') }).Plan, 'PANEL_X · status not recognised');
  assert.match(facts({ statusMd: status(['IN PROGRESS']) }).Note, /finish it or start over$/);
  speaksEnglish(Object.fromEntries([{ isNew: true, via: 'app' }, { isNew: true, via: 'link' }, { isFresh: true }, {}].map((m) => [JSON.stringify(m), () => card(m).card.facts.find((f) => /^Ses/.test(f.label)).value])));
  for (const more of [{}, { isFresh: true }, { isNew: true }]) assert.deepEqual(inEnglish(() => card(more)).card.actions, said('pl', () => card(more)).card.actions, 'the command and the consent are the machine\'s');
  assert.deepEqual(inEnglish(() => card()).card.actions, [{ kind: 'command', command: 'relai-stage', args: `PANEL_X E2 --zgoda-panelu ${ID}` }]);
});

test('the consent file is one in both languages; what is wrong with it is said in each', () => {
  const file = { card: ID, topic: 'PANEL_X', stage: 'E2', cwd: 'C:/p', at: 1000 };
  const ask = { now: 2000, cwd: 'C:/p', topic: 'PANEL_X', stage: 'E2' };
  assert.equal(inEnglish(() => d.consentPath('PANEL_X', 'E2')), '.claude/relai/zgoda-etapu/PANEL_X-E2.json');
  assert.deepEqual(d.consentOf(inEnglish(() => d.consentFile(file)), ask), { ok: true, card: ID });
  const of = (text, more = {}) => () => d.consentOf(text, { ...ask, ...more }).reason;
  const text = JSON.stringify(file);
  speaksEnglish({
    none: of(null), broken: of('{'), empty: of('{}'), 'another stage': of(text, { stage: 'E3' }), 'another folder': of(text, { cwd: 'C:/q' }),
    used: of(d.usedConsent(text, 5)), old: of(text, { now: 9e9 }),
    'a invalid id': thrown(() => d.withConsent('X E1', '!')), 'a invalid id in the file': thrown(() => d.consentFile({ ...file, card: '!' })), 'a invalid stage': thrown(() => d.consentPath('X', 'e')),
    'a card with a invalid id': thrown(() => d.makeCard({ id: '!', facts: [], actions: [] })), 'a card that does nothing': thrown(() => d.makeCard({ id: ID, facts: [], actions: [] })),
    'a card that reads and stops': thrown(() => d.makeCard({ id: ID, facts: [], actions: [], fetch: 'x' })),
  });
});

// ---------- a phrase, the crew, the clean-up ----------

test('a phrase card says around the phrase, never in it', () => {
  const phrase = () => d.phraseCard(ID, 'zakończ {1} $&', 'It closes the day');
  const { card: c } = inEnglish(phrase);
  assert.deepEqual([c.title, c.question, c.facts.map((f) => f.label), c.actions], ['Phrase “zakończ {1} $&”', 'Send it to the chat?', ['To the chat', 'What happens'], [{ kind: 'submit', text: 'zakończ {1} $&' }]]);
  speaksEnglish({ empty: () => d.phraseCard(ID, ' ', '').reason });
  assert.deepEqual([inEnglish(() => d.cardTitle('Nowy plan')), d.cardTitle('Nowy plan'), inEnglish(() => d.cardTitle(c.title))], ['New plan', 'Nowy plan', c.title]);
});

const TASKS = JSON.stringify([{ id: 'a', title: 'Code', files: ['a.js'], dependsOn: [], role: 'coder', runtime: 'codex', model: '' }]);
test('each reason a line-up is not changed, not written or not approved', () => {
  const draft = d.crewDraft('r1', TASKS, null);
  const task = { ...draft.tasks[0], id: 'b' };
  const set = (key, value) => () => d.setTask(draft, 'a', key, value).error;
  speaksEnglish({
    unreadable: () => d.crewDraft('r', '{', null).reason, started: () => d.crewDraft('r', TASKS, '{}').reason, 'no id': () => d.crewDraft('r', '[{"title":"x"}]', null).reason,
    'written after the start': () => d.crewWriteBlock({ isStarted: true, tasksText: '', expected: '' }), 'an old card': () => d.crewWriteBlock({ isStarted: false, tasksText: '' }),
    'moved meanwhile': () => d.crewWriteBlock({ isStarted: false, tasksText: 'a', expected: 'b' }),
    role: set('role', 'boss'), tool: set('runtime', 'vim'), model: set('model', 'a b'), title: set('title', 'a\nb'), list: set('files', [1]), path: set('files', ['../x']),
    'no such task': () => d.setTask(draft, 'x1', 'role', 'coder').error, closed: () => d.setTask({ ...draft, isEditable: false }, 'a', 'role', 'coder').error,
    'closed to a new one': () => d.addTask({ ...draft, isEditable: false }, task).error, 'closed to a removal': () => d.removeTask({ ...draft, isEditable: false }, 'a').error,
    'a invalid id': () => d.addTask(draft, { ...task, id: 'a b' }).error, 'the same id': () => d.addTask(draft, { ...task, id: 'a' }).error,
    'a wrong run': () => d.crewCard(ID, { ...draft, run: 'a b' }).reason,
  });
  const c = inEnglish(() => d.crewCard(ID, draft)).card;
  assert.deepEqual([c.title, c.facts, c.question], ['Crew r1', [{ label: 'Wave 1', value: 'a @codex/coder' }], 'Save the line-up and start?']);
  assert.match(c.actions[1].text, /\(1 task, 1 wave\)/);
  assert.equal(c.actions[0].path, '.claude/relai/work/CREW/r1/zadania.json');
});

test('a clean-up: what goes, what stays and how much, in the facts, the question and the words for the chat', () => {
  const report = JSON.stringify({ grupy: [{ id: 'work:E1', nazwa: 'stage E1', bajty: 1572864, pozycje: [{}] }, { id: 'temp', nazwa: 'temp', bajty: 1048576, pozycje: [{}, {}] }], chronione: [{ wzgledna: 'x' }] });
  const made = (language, ids) => said(language, () => d.cleanCard(ID, ids.reduce((c, id) => d.togglePick(c, id), d.cleanChoices(report))));
  const one = made('en', ['work:E1']).card;
  assert.deepEqual([one.title, one.question], ['Clean-up of working files', 'Delete 1 group (1.50 MB)?']);
  assert.deepEqual(one.facts, [{ label: 'Delete', value: 'stage E1 — 1 item, 1.50 MB', tone: 'warn' }, { label: 'Kept', value: 'temp' }]);
  assert.equal(one.actions[0].args, 'a decision from the panel card, confirmed by the person: delete the groups `work:E1` (1.50 MB); keep this time `temp`; protected groups stay as they are');
  const both = made('en', ['work:E1', 'temp']).card;
  assert.equal(both.question, 'Delete 2 groups (2.50 MB)?');
  assert.doesNotMatch(both.actions[0].args, /keep/);
  assert.equal(made('pl', ['work:E1']).card.question, 'Skasować 1 grupę (1,50 MB)?');
  speaksEnglish({ nothing: () => d.cleanCard(ID, d.cleanChoices(report)).reason, unreadable: () => d.cleanChoices('{').error, protected: () => d.cleanChoices(report).kept[0].reason });
});

test('the update and the models ask in English and send the bare command', () => {
  for (const command of ['relai-update', 'relai-models']) {
    speaksEnglish({ [command]: () => d.commandCard(ID, command, []).card.question });
    assert.deepEqual(inEnglish(() => d.commandCard(ID, command, [])).card.actions, [{ kind: 'command', command, args: '' }]);
  }
});

test('the title of a branch follows the language, the one of a stage has no word to translate', () => {
  const branch = () => titleOf({ kind: 'branch', card: 'SIDE_ROAD' });
  const stage = () => titleOf({ kind: 'plan', plan: 'PANEL_X', stage: 'E2', name: 'Bridge probe' });
  assert.deepEqual([inEnglish(branch), branch(), inEnglish(stage), stage()], ['Branch SIDE_ROAD', 'Odnoga SIDE_ROAD', 'E2 · PANEL_X — Bridge probe', 'E2 · PANEL_X — Bridge probe']);
});
