'use strict';

// Sekcja "Kontekst" zakladki Koszty (USPRAWNIENIA_PANELU E6): rozbicie z $.session.usage({ breakdown: 'summary' })
// czytane po kind i id, nigdy po nazwie. Dane: odpowiedz 2.1.355 z proby 2026-12-24, bez sciezek osoby.

const assert = require('node:assert/strict');
const test = require('node:test');

const { compactThreshold, contextUse } = require('../context-use.mjs');

const row = (id, kind, name, tokens) => ({ id, kind, name, tokens });
const BREAKDOWN = Object.freeze({
  rawMaxTokens: 1_000_000, isAutoCompactEnabled: true, autoCompactThreshold: 967_000,
  categories: [
    row('system_prompt', 'used', 'System prompt', 3759), row('system_tools', 'used', 'System tools', 30755), row('mcp_tools_deferred', 'deferred', 'MCP tools (deferred)', 15897),
    row('memory_files', 'used', 'Memory files', 11803), row('messages', 'used', 'Messages', 13043), row('autocompact_buffer', 'buffer', 'Autocompact buffer', 33000), row('free_space', 'free', 'Free space', 891702),
  ],
  memoryFiles: [{ path: 'C:\\proj\\CLAUDE.md', type: 'Project', tokens: 3388 }, { path: '/home/x/.claude/rules/a.md', type: 'User', tokens: 90 }],
  mcpTools: [{ name: 'mcp__linear__create_issue', serverName: 'linear', tokens: 50_000, isLoaded: false }, { name: 'mcp__linear__list_issues', serverName: 'linear', tokens: 700, isLoaded: true }],
  agents: [{ agentType: 'planner', tokens: 120 }],
  skills: { skillFrontmatter: [{ name: 'frontend-design', tokens: 74 }] },
  messageBreakdown: { userMessageTokens: 7, assistantMessageTokens: 362, toolCallsByType: [{ name: 'Read', callTokens: 100, resultTokens: 9000 }], attachmentsByType: [{ name: 'prompt_snapshot', tokens: 40645 }] },
});

test('the rows are the used ones, by id, the heaviest first, and their sum is the use', () => {
  const u = contextUse(BREAKDOWN);
  assert.deepEqual(u.rows.map((r) => [r.id, r.tokens]), [['system_tools', 30755], ['messages', 13043], ['memory_files', 11803], ['system_prompt', 3759]]);
  assert.deepEqual([u.used, u.window], [30755 + 13043 + 11803 + 3759, 1_000_000]);
});

test('a row is never told by its English name: another name changes nothing, another id does', () => {
  const renamed = { ...BREAKDOWN, categories: BREAKDOWN.categories.map((c) => ({ ...c, name: `x-${c.tokens}` })) };
  assert.deepEqual(contextUse(renamed), contextUse(BREAKDOWN));
  const later = { ...BREAKDOWN, categories: [...BREAKDOWN.categories, row('a_later_id', 'used', 'Messages', 5000), row(undefined, 'used', 'Skills', 10)] };
  assert.deepEqual(contextUse(later).rows.find((r) => r.id === 'other'), { id: 'other', name: 'Pozostałe', tokens: 5010 });
});

test('rows without id (2.1.295), no window and no breakdown give nothing', () => {
  const old = { ...BREAKDOWN, categories: BREAKDOWN.categories.map(({ id, ...c }) => c) };
  for (const b of [old, undefined, null, 'x', {}, { ...BREAKDOWN, rawMaxTokens: 0 }, { ...BREAKDOWN, categories: null }]) assert.equal(contextUse(b), null);
});

test('the three heaviest things: attachments and tools not loaded stay out, a path is said by its last part', () => {
  assert.deepEqual(contextUse(BREAKDOWN).heaviest, [
    { kind: 'tool', name: 'Read', tokens: 9100 }, { kind: 'rules', name: 'CLAUDE.md', tokens: 3388 }, { kind: 'mcp', name: 'list_issues', tokens: 700 },
  ]);
  const bare = { ...BREAKDOWN, memoryFiles: undefined, mcpTools: undefined, agents: undefined, skills: undefined, messageBreakdown: undefined };
  assert.deepEqual(contextUse(bare).heaviest, []);
});

test('the point of compaction: the engine’s, the person’s percent, off and unknown', () => {
  assert.equal(compactThreshold(967_000, undefined), 967_000);
  assert.equal(compactThreshold(967_000, '65'), 637_000); // P-046, the same as cache-keeper/hooks/rings.ts
  for (const wrong of ['abc', '0', '150', '']) assert.equal(compactThreshold(967_000, wrong), 967_000);
  assert.equal(compactThreshold(undefined, '65'), null);
  assert.equal(contextUse(BREAKDOWN, '65').compactAt, 637_000);
  const off = contextUse({ ...BREAKDOWN, isAutoCompactEnabled: false }, '65');
  assert.deepEqual([off.isCompacting, off.compactAt], [false, null]);
});
