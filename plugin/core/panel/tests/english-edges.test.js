'use strict';

// Edges of the English documents and words (USPRAWNIENIA_PANELU E7, step 1, the tester's): the documents as people leave
// them (Windows line ends, small letters, two languages in one file) and the limit thresholds of an English project,
// read and written by the cache keeper's own limit.ts.

const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const { pathToFileURL } = require('node:url');

const decisions = require('../decisions.mjs');
const { findProject, readDoc } = require('../doc-names.mjs');
const flow = require('../flow.mjs');
const lang = require('../lang.mjs');
const phrases = require('../phrases.mjs');
const plan = require('../plan-state.mjs');
const progress = require('../progress.mjs');

const ROOT = path.join(__dirname, '..', '..', '..', '..');
const crlf = (text) => text.replace(/\n/g, '\r\n');
const inEnglish = async (module, fn) => { module.setLanguage('en'); try { return await fn(); } finally { module.setLanguage(null); } };
const HEADS = { pl: '| Etap | Nazwa | Status | Prompt | Uwagi |', en: '| Stage | Name | Status | Prompt | Notes |' };
const status = (head, cells, metric = '**ACCEPTED 2026-12-20**') => `# STATUS\n\nPlan: [PLAN.html](PLAN.html) · Plan status: ${metric}\n\n${HEADS[head]}\n|---|---|---|---|---|\n${cells.map((s, i) => `| **E${i + 1}** | Name ${i + 1} | ${s} | [P](PROMPT_ETAP_${i + 1}.md) | |`).join('\n')}\n`;
const values = (md) => plan.parseStatus(md).stages.map((s) => s.status);

test('both languages of statuses under both heads, with Windows line ends, read the same', () => {
  const polish = ['ZREALIZOWANY 2026-12-20', '**W TOKU**', 'GOTOWY DO STARTU', 'OCZEKUJE', 'POMINIĘTY'];
  const english = ['done — 2026-12-20', '**In progress** (since Monday)', 'ready to start', 'Pending', 'skipped: no need'];
  const expected = ['ZREALIZOWANY', 'W TOKU', 'GOTOWY DO STARTU', 'OCZEKUJE', 'POMINIĘTY'];
  for (const head of ['pl', 'en']) for (const cells of [polish, english]) {
    for (const md of [status(head, cells), crlf(status(head, cells))]) {
      assert.deepEqual(values(md), expected);
      assert.equal(plan.unreadStages(md, 'x'), '');
      assert.equal(progress.promptLink(md, 'E3', 'docs/plany/X/STATUS.md'), 'docs/plany/X/PROMPT_ETAP_3.md');
    }
  }
});

test('a status is the start of the cell and a whole word: nothing is guessed from the middle', () => {
  for (const cell of ['NOT DONE', 'to be done', 'DONE_LATER', 'Donecht', 'opened', 'not ready to start', 'INPROGRESS']) assert.deepEqual(values(status('en', [cell])), [], cell);
});

test('a plan on hold is on hold whatever stands beside it, in either order', () => {
  for (const metric of ['**ACCEPTED 2026-12-01** · **ON HOLD 2026-12-20**', '**ON HOLD 2026-12-20** · **ACCEPTED 2026-12-01**', '**ZAAKCEPTOWANY** · **On hold**']) {
    assert.equal(plan.parseStatus(status('en', ['DONE'], metric)).planStatus, 'WSTRZYMANY', metric);
  }
  assert.equal(plan.parseStatus(status('en', ['DONE'], '**PARTIALLY DONE 2026-12-01**')).planStatus, 'CZĘŚCIOWO ZREALIZOWANY');
});

test('the date a plan or a stage closed on is read behind the English status too', () => {
  const node = (md) => flow.planNode('X', 'open', md);
  assert.deepEqual(node(status('en', ['COMPLETED 2026-12-20'], '**COMPLETED 2026-12-21**')), node(status('pl', ['ZREALIZOWANY 2026-12-20'], '**ZREALIZOWANY 2026-12-21**')));
});

test('branches: a table with Windows line ends, a list, a status of another plan', () => {
  const table = '## Branches\n\n| Branch | What | Source stage | Status |\n|---|---|---|---|\n| A | b | E1 | **Open** |\n| B | c | E2 of plan OLD | closed 2026-12-01 |\n| C | d | E3 | cancelled |\n\n## Notes\n\n| D | x | E1 | OPEN |\n';
  for (const md of [table, crlf(table)]) assert.deepEqual(flow.parseBranches(md).map((b) => [b.name, b.source, b.status]), [['A', 'E1', 'OTWARTA'], ['B', null, 'ZAMKNIĘTA'], ['C', 'E3', null]]);
  assert.deepEqual(flow.parseBranches('## Branches\n\n- **A** — about it · source stage: E2 · **OPEN**\n').map((b) => [b.name, b.about, b.source, b.status]), [['A', 'about it', 'E2', 'OTWARTA']]);
});

test('the prompt and the cheat sheet with Windows line ends', () => {
  const prompt = crlf('# P\n\nExecutor: **Opus 5.6 in Claude Code**\n\n## Verification\n\n- [x] a\n- [ ] b\n  goes on\n\n## At the end\n\n- [ ] c\n');
  assert.equal(decisions.verificationCount(prompt), 2);
  assert.equal(progress.checklistItems(prompt, 'p')[1].name, 'b goes on');
  const sheet = phrases.parseSheet(crlf('## Commands\n\n| Command | What | When |\n|---|---|---|\n| `/relai-stage` | runs | now |\n\n## Session phrases\n\n| You say | Effect |\n|---|---|\n| "status check" / "how are we doing" | a report |\n| status check | no quotes |\n'));
  assert.deepEqual([sheet.commands.length, sheet.phrases.map((p) => p.phrases), sheet.rejected], [1, [['status check', 'how are we doing']], 1]);
});

test('settings with a byte order mark, Windows line ends or a table row still name the language; folders are asked nearest first', async () => {
  for (const said of ['\ufeffRelAI version: 3\r\n', '# S\r\n\r\n> **RelAI version:** 3.1\r\n', '| RelAI version | 3.1 |']) assert.equal(lang.languageOf(said), 'en', said);
  const disk = { 'C:/p/docs/USTAWIENIA.md': 'Wersja RelAI: 3', 'C:/p/in/docs/SETTINGS.md': 'RelAI version: 3', 'C:/p/in/docs/USTAWIENIA.md': '# notes' };
  const read = async (p) => disk[p] ?? null;
  assert.deepEqual(await findProject(read, plan.ancestors('C:/p/in/src')), { root: 'C:/p/in', language: 'en' });
  assert.deepEqual(await findProject(read, plan.ancestors('C:/p/out')), { root: 'C:/p', language: 'pl' });
  assert.equal((await readDoc(async (p) => (p === 'docs/COMMANDS.md' ? '' : null), 'sheet')).text, '', 'an empty file is there');
});

test('counts in English: 1 is one, 0, 2, 5 and 22 are many; a value is never a template', async () => {
  await inEnglish(lang, () => {
    const st = (n) => progress.stageProgress({ kind: 'ok', plan: 'X', stage: { id: 'E1', name: '{1}', status: 'W TOKU' } }, '- [ ] {2} $&\n'.repeat(n));
    assert.deepEqual([1, 2, 5, 22].map((n) => st(n).words), ['0 of 1 check', '0 of 2 checks', '0 of 5 checks', '0 of 22 checks']);
    assert.equal(st(1).title, 'E1 · {1}');
    assert.equal(st(1).items[0].name, '{2} $&');
    assert.equal(progress.crewProgress('{1} $&', '[{"id":"a"}]', null, 0).title, 'crew {1} $&');
    for (const s of [...plan.STAGE_STATUSES, ...plan.PLAN_STATUSES, ...flow.BRANCH_STATUSES]) assert.match(plan.statusWords(s), /^[a-z ]+$/, s);
  });
});

// ---------- the limit thresholds of an English project ----------

const where = { root: 'C:/p', home: 'C:/h', sessionId: 's1' };
const EN_FILE = 'C:/p/docs/SETTINGS.md';
const EN_GLOBAL = 'C:/h/.claude/relai/SETTINGS.md';
const PL_GLOBAL = 'C:/h/.claude/relai/USTAWIENIA.md';
const SETTINGS = '# SETTINGS\n\n**RelAI version:** 3.13.1\n\n| Date | Concerns | Decision |\n|---|---|---|\n| 2026-12-19 | Project language | English |\n\n## Withdrawn settings\n\n| Date | Concerns | Decision |\n|---|---|---|\n| 2026-01-01 | Limit threshold | 50 |\n';
const load = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
const diskOf = (files) => ({ files, read: async (p) => files[p] ?? null, write: async (p, text) => { files[p] = text; } });

test('thresholds in an English project: written as an English row above the withdrawn ones, and read back', async () => {
  const limit = await load('cache-keeper/hooks/limit.ts');
  const own = await load('cache-keeper/hooks/relai/lang.mjs');
  await inEnglish(own, async () => {
    for (const text of [SETTINGS, crlf(SETTINGS)]) {
      const io = diskOf({ [EN_FILE]: text });
      assert.equal((await limit.thresholdOf(io, where)).source, 'domyślny', 'a withdrawn row decides nothing');
      assert.deepEqual(await limit.rememberThreshold(io, where, 80, 'projekt', '2026-12-24'), { path: EN_FILE });
      assert.deepEqual(await limit.rememberThreshold(io, where, 97, 'projekt', '2026-12-24', 'week'), { path: EN_FILE });
      assert.deepEqual(await limit.rememberThreshold(io, where, 81, 'projekt', '2026-12-25'), { path: EN_FILE });
      assert.deepEqual(await limit.thresholdsOf(io, where), { five: { value: 81, source: 'projekt' }, week: { value: 97, source: 'projekt' } });
      assert.equal(io.files[EN_FILE].match(/Limit threshold/g).length, 2, 'the one row and the withdrawn one');
      assert.match(io.files[EN_FILE], /\| 2026-12-24 \| Weekly limit threshold \| 97 \|/);
      assert.ok(io.files[EN_FILE].indexOf('| 81 |') < io.files[EN_FILE].indexOf('## Withdrawn'));
      assert.deepEqual(Object.keys(io.files), [EN_FILE]);
    }
  });
});

test('the global threshold: a new file takes the project\'s language, one that is there is kept whatever its language', async () => {
  const limit = await load('cache-keeper/hooks/limit.ts');
  const own = await load('cache-keeper/hooks/relai/lang.mjs');
  await inEnglish(own, async () => {
    const fresh = diskOf({});
    assert.deepEqual(await limit.rememberThreshold(fresh, where, 80, 'globalnie', '2026-12-24'), { path: EN_GLOBAL });
    assert.deepEqual(await limit.thresholdOf(fresh, where), { value: 80, source: 'globalnie' });
    assert.doesNotMatch(fresh.files[EN_GLOBAL], /Wersja RelAI|RelAI version/, 'the home folder is no project');
    const kept = diskOf({ [PL_GLOBAL]: '# USTAWIENIA\n\n| Data | Czego dotyczy | Decyzja |\n|---|---|---|\n| 2026-01-01 | Próg limitu | 70 |\n' });
    assert.deepEqual(await limit.rememberThreshold(kept, where, 80, 'globalnie', '2026-12-24'), { path: PL_GLOBAL });
    assert.deepEqual(await limit.thresholdOf(kept, where), { value: 80, source: 'globalnie' });
    assert.equal(kept.files[PL_GLOBAL].split('\n').filter((l) => /\| (?:70|80) \|/.test(l)).length, 1);
  });
  const polish = diskOf({});
  assert.deepEqual(await limit.rememberThreshold(polish, where, 80, 'globalnie', '2026-12-24'), { path: PL_GLOBAL });
});
