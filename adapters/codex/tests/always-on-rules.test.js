'use strict';

// TESTY_I_SPOJNOSC E8: the test-scope rule and RelAI precedence (D-94) reach Codex from one
// English source (core/process/rules-en.js) in three places — the SessionStart hook, the router
// written by install.js and adapters/codex/AGENTS.md — and a PreToolUse hook warns (never
// blocks) before a full test suite run without a scope decision. The live probe on Codex 0.179.0
// (2026-12-20, docs/plany/TESTY_I_SPOJNOSC/PROBA_E8.md) showed that PreToolUse additionalContext
// lands in the model input as a developer message. Every "silence" case has a positive control
// on the same fixture in the same test (principle 3).

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const RULES = require(path.join(ROOT, 'core', 'process', 'rules-en.js'));
const INSTALL = path.join(ROOT, 'adapters', 'codex', 'install.js');
const SESSION = path.join(ROOT, 'adapters', 'codex', 'hooks', 'session-context.js');
const GUARD = path.join(ROOT, 'adapters', 'codex', 'hooks', 'test-guard.js');
const TEST_SCOPE_TOOL = path.join(ROOT, 'core', 'process', 'test-scope.js');

const FULL = 'node --test "test/*.test.js"';
const SCOPED = 'node --test test/a.test.js';
const MAP = [
  '# TESTY', '', '## Komendy', '',
  '| Rodzaj | Komenda pełna | Komenda zakresowa | Dotyczy |', '|---|---|---|---|',
  '| jednostkowe | `' + FULL + '` | `node --test {pliki}` | * |', '',
  '## Mapa sekcji', '',
  '| Sekcja | Źródła | Testy jednostkowe | Testy e2e | Skrypty pomiaru | Zależy od |', '|---|---|---|---|---|---|',
  '| A | `src/**` | `test/*.test.js` | — | — | — |',
  '| Dokumenty | `docs/**` | — | — | — | — |', '',
  '## Zawsze pełny zestaw', '',
  '| Wzorzec | Rodzaj | Powód |', '|---|---|---|',
  '| `package.json` | jednostkowe | manifest |', '',
].join('\n');

function envCodex(home) {
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  delete env.CLAUDECODE;
  delete env.NODE_TEST_CONTEXT;
  return env;
}

function tmp(t, prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function git(root, args) {
  const r = spawnSync('git', ['-c', 'user.email=t@example.invalid', '-c', 'user.name=T', '-c', 'core.autocrlf=false', ...args], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, 'git ' + args.join(' ') + ': ' + r.stderr);
}

// RelAI project with a test map, one commit and an uncommitted change in section A.
function project(t, { marker = true } = {}) {
  const base = tmp(t, 'relai-e8-codex-');
  const root = path.join(base, 'projekt');
  const home = path.join(base, 'home');
  fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
  fs.mkdirSync(home, { recursive: true });
  if (marker) {
    fs.writeFileSync(path.join(root, 'docs', 'USTAWIENIA.md'),
      '# USTAWIENIA\n\nWersja RelAI: 3.10.0 · zainicjowano: 2026-12-20\n\n| Data | Czego dotyczy | Decyzja |\n|---|---|---|\n');
  }
  fs.writeFileSync(path.join(root, 'docs', 'TESTY.md'), MAP);
  fs.mkdirSync(path.join(root, 'src'));
  fs.mkdirSync(path.join(root, 'test'));
  fs.writeFileSync(path.join(root, 'src', 'a.js'), 'module.exports = 1;\n');
  fs.writeFileSync(path.join(root, 'test', 'a.test.js'), '// test\n');
  git(root, ['init', '-q']);
  git(root, ['add', '-A']);
  git(root, ['commit', '-q', '-m', 'start']);
  fs.appendFileSync(path.join(root, 'src', 'a.js'), '// change\n');
  return { root, home };
}

function hook(file, p, payload, extraEnv) {
  const r = spawnSync(process.execPath, [file], {
    cwd: p.root, input: JSON.stringify(payload), encoding: 'utf8',
    env: { ...envCodex(p.home), ...(extraEnv || {}) }, timeout: 30000,
  });
  assert.equal(r.status, 0, path.basename(file) + ': exit 0; ' + r.stderr);
  return r.stdout;
}

// "includes" of an empty rule is always true: every presence check first asserts a real sentence.
function has(text, rule, label) {
  assert.ok(typeof rule === 'string' && rule.length > 80, label + ': rule is a real sentence');
  assert.ok(text.includes(rule), label);
}

const pre = (p, command, tool) => ({
  session_id: 's', turn_id: 't', transcript_path: '', cwd: p.root, hook_event_name: 'PreToolUse',
  model: 'gpt-6.3-astra', permission_mode: 'default', tool_name: tool || 'Bash',
  tool_input: { command }, tool_use_id: 'u',
});

test('rules-en: both rules are non-empty ASCII and name what the Claude Code sentences name', () => {
  for (const [name, text] of Object.entries(RULES)) {
    assert.ok(typeof text === 'string' && text.length > 80, name + ' is a real sentence');
    assert.match(text, /^[\x20-\x7e]+$/, name + ' is ASCII');
  }
  assert.match(RULES.PRECEDENCE, /planning, tests, change review and definitions of done/);
  assert.match(RULES.PRECEDENCE, /review agent/);
  assert.match(RULES.PRECEDENCE, /security, code style, naming/);
  assert.match(RULES.PRECEDENCE, /instruction from the human in the conversation takes precedence over both/);
  assert.match(RULES.TEST_SCOPE, /node \.claude\/relai\/tools\/test-scope\.js plan/);
  assert.match(RULES.TEST_SCOPE, /"Test scope: /);
  assert.match(RULES.TEST_SCOPE, /record --rodzaj/);
  assert.match(RULES.TEST_SCOPE, /shared file, a file outside the map, a stage closing or a request from the human/);
  assert.match(RULES.TEST_SCOPE, /own assessment - tool without a subagent/);
  assert.match(RULES.TEST_SCOPE, /code 4/);
});

test('adapters/codex/AGENTS.md carries both rules verbatim and keeps its earlier lines', () => {
  const text = fs.readFileSync(path.join(ROOT, 'adapters', 'codex', 'AGENTS.md'), 'utf8');
  has(text, RULES.PRECEDENCE, 'precedence in AGENTS.md');
  has(text, RULES.TEST_SCOPE, 'test scope in AGENTS.md');
  assert.ok(text.includes('An explicit instruction from the user in this conversation takes precedence over a skill'), 'earlier line kept');
});

test('install.js writes a router AGENTS.md with both rules; the earlier router lines stay', (t) => {
  const dir = tmp(t, 'relai-e8-install-');
  const r = spawnSync(process.execPath, [INSTALL, dir], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const agents = fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8');
  has(agents, RULES.PRECEDENCE, 'precedence in the installed router');
  has(agents, RULES.TEST_SCOPE, 'test scope in the installed router');
  assert.match(agents, /^# RelAI project router/);
  assert.ok(agents.includes('Do not work outside the active stage without asking'), 'earlier router line kept');
});

test('SessionStart hook: both rules in a RelAI project, neither outside one', (t) => {
  const inside = project(t);
  const out = JSON.parse(hook(SESSION, inside, { hook_event_name: 'SessionStart', source: 'startup', cwd: inside.root }));
  const ctx = out.hookSpecificOutput.additionalContext;
  has(ctx, RULES.PRECEDENCE, 'precedence at session start');
  has(ctx, RULES.TEST_SCOPE, 'test scope at session start');

  const outside = project(t, { marker: false });
  const raw = hook(SESSION, outside, { hook_event_name: 'SessionStart', source: 'startup', cwd: outside.root });
  assert.ok(!raw.includes(RULES.PRECEDENCE), 'no precedence outside a RelAI project');
  assert.ok(!raw.includes(RULES.TEST_SCOPE), 'no test scope outside a RelAI project');
});

function noBlock(stdout, label) {
  assert.ok(!stdout.includes('"decision"'), label + ': no "decision"');
  assert.ok(!stdout.includes('"permissionDecision"'), label + ': no "permissionDecision"');
  if (stdout.trim()) assert.match(stdout.trim(), /^[\x20-\x7e]+$/, label + ': ASCII');
}

test('test-guard: the full command warns without a decision and is silent after plan --pelny; the scoped command is silent in both states', (t) => {
  const p = project(t);
  const before = hook(GUARD, p, pre(p, FULL));
  noBlock(before, 'full without decision');
  assert.ok(before.trim(), 'full without decision gives output');
  const out = JSON.parse(before).hookSpecificOutput;
  assert.equal(out.hookEventName, 'PreToolUse');
  assert.match(out.additionalContext, /^\[RelAI test-guard - WARNING, command not stopped\] /);
  assert.match(out.additionalContext, /komenda pelnego zestawu testow/i);
  assert.match(out.additionalContext, /test-scope\.js plan --pelny "<powod>"/);
  assert.equal(hook(GUARD, p, pre(p, SCOPED)), '', 'scoped without decision: silent');

  const plan = spawnSync(process.execPath, [TEST_SCOPE_TOOL, 'plan', '--repo', p.root, '--pelny', 'prosba'], { encoding: 'utf8', env: envCodex(p.home) });
  assert.equal(plan.status, 0, 'plan --pelny: ' + plan.stderr);

  const after = hook(GUARD, p, pre(p, FULL));
  noBlock(after, 'full after decision');
  assert.equal(after, '', 'full after plan --pelny: silent');
  assert.equal(hook(GUARD, p, pre(p, SCOPED)), '', 'scoped after decision: silent');
});

test('test-guard: silent under Claude Code, outside RelAI, for other tools and on bad input; the same fixture warns for Bash', (t) => {
  const p = project(t);
  assert.ok(hook(GUARD, p, pre(p, FULL)).trim(), 'positive control: Bash in Codex warns');
  assert.equal(hook(GUARD, p, pre(p, FULL), { CLAUDECODE: '1' }), '', 'Claude Code: bash-guard owns this warning');
  assert.equal(hook(GUARD, p, pre(p, FULL, 'apply_patch')), '', 'other tool: silent');
  const outside = project(t, { marker: false });
  assert.equal(hook(GUARD, outside, pre(outside, FULL)), '', 'outside RelAI: silent');
  const bad = spawnSync(process.execPath, [GUARD], { cwd: p.root, input: '{not json', encoding: 'utf8', env: envCodex(p.home) });
  assert.equal(bad.status, 0, 'bad input: exit 0');
  assert.equal(bad.stdout, '', 'bad input: no stdout');
});

test('hooks.json: the secret scanner stays PreToolUse group 0 (its trust key), test-guard is group 1 for Bash', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'hooks', 'hooks.json'), 'utf8'));
  const groups = cfg.hooks.PreToolUse;
  assert.equal(groups[0].matcher, 'Bash|apply_patch|Edit|Write');
  assert.match(groups[0].hooks[0].command, /secret-scanner\.sh/);
  assert.equal(groups.length, 2, 'two PreToolUse groups');
  assert.equal(groups[1].matcher, 'Bash');
  assert.equal(groups[1].hooks.length, 1);
  assert.equal(groups[1].hooks[0].command, 'node "${CLAUDE_PLUGIN_ROOT}/adapters/codex/hooks/test-guard.js"');
});
