#!/usr/bin/env node
'use strict';

// PreToolUse hook for Codex (TESTY_I_SPOJNOSC E8): warns - never blocks - when a Bash command is a
// full test suite run without a scope decision for the current change set. The verdict comes from
// core/process/test-guard.js, the same core as the fifth habit of bash-guard in Claude Code (E5).
// Live probe on Codex 0.179.0 (2026-12-20, docs/plany/TESTY_I_SPOJNOSC/PROBA_E8.md): PreToolUse
// additionalContext lands in the model input as a developer message, and tool_input.command is
// the raw command (before the PowerShell wrapper). The hook runs outside the sandbox, so git works
// here even when it does not for test-scope.js inside the sandbox.
// Root hooks/ also loads in Claude Code, where bash-guard owns this warning: stay silent (P-013).
if (process.env.CLAUDECODE) process.exit(0);

const path = require('node:path');

const ROOT = process.env.CLAUDE_PLUGIN_ROOT || path.resolve(__dirname, '..', '..', '..');
const MARKERS = ['.claude/relai.json'];
const PREFIX = '[RelAI test-guard - WARNING, command not stopped] ';

function trace(e) {
  process.stderr.write('[RelAI test-guard] ' + (e && e.message ? e.message : String(e)) + '\n');
}

function warning(input) {
  if (String(input.tool_name || '') !== 'Bash') return null;
  const ti = input.tool_input || {};
  const command = typeof ti.command === 'string' ? ti.command : '';
  if (!command.trim()) return null;
  const cwd = input.cwd || process.cwd();
  const signals = require(path.join(ROOT, 'core', 'process', 'session-signals.js'));
  if (!signals.relaiMarkerFile(cwd, MARKERS)) return null;
  const guard = require(path.join(ROOT, 'core', 'process', 'test-guard.js'));
  const verdict = guard.werdykt(command, cwd);
  if (!verdict || !verdict.ostrzez) return null;
  return PREFIX + String(verdict.tekst).replace(/[^\x20-\x7e]/g, '?');
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { raw += chunk; });
process.stdin.on('end', () => {
  try {
    const text = warning(JSON.parse(raw.replace(/^\uFEFF/, '') || '{}'));
    if (text) {
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: text } }));
    }
  } catch (e) {
    trace(e); // a warning hook never blocks and never breaks the tool call
  }
  process.exit(0);
});
