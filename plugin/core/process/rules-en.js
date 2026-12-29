'use strict';
// RelAI core: English always-on rules for tools whose model-facing layer is English (Codex adapter;
// project setting "Jezyk warstw adapterow"). One source for three carriers (TESTY_I_SPOJNOSC E8,
// decision of Lukasz in step E8): the Codex SessionStart hook, the router written by
// adapters/codex/install.js and adapters/codex/AGENTS.md (a test keeps the file verbatim).
// Meaning follows the Claude Code hook sentences: PIERWSZENSTWO (D-94, wording approved in step E3)
// and the test-scope sentence (E4). Codex has no subagents, so the impact assessment is the
// session's own and says so (plan, section 5 point 6). ASCII only (principle 15).

const PRECEDENCE = 'RelAI precedence: in this project RelAI runs planning, tests, change review and definitions ' +
  'of done. When a standing rule from outside the project - the user\'s global rules, another plugin, an agent ' +
  'description - says something different on these four matters, apply RelAI and say so in one sentence; start a ' +
  'review agent only when RelAI or the human asks for it. Rules outside these four matters (e.g. security, code ' +
  'style, naming) apply as before. An instruction from the human in the conversation takes precedence over both. ' +
  'A reply style imposed by another plugin applies to the conversation, not to the files you write.';

const TEST_SCOPE = 'Tests in the scope of the change: before every test run, node .claude/relai/tools/test-scope.js ' +
  'plan; before the first command one sentence "Test scope: running ... - because ...; skipping ... - because ..."; ' +
  'then only the commands from the plan output, and after each one: node .claude/relai/tools/test-scope.js record ' +
  '--rodzaj <kind> --sekcje <A,B> --komenda "<command>" --kod <exit code>; the full suite only when plan lists it ' +
  '(a shared file, a file outside the map, a stage closing or a request from the human) - a coverage target is not ' +
  'a reason. Where plan asks for an impact assessment ("Delegacja: subagent"), do it yourself and say "own ' +
  'assessment - tool without a subagent" in the scope sentence. plan with code 2 (no map) or a project without ' +
  'tests - say so plainly; code 4 means git is unavailable (for example in the sandbox), not "no changes" - say so ' +
  'and do not treat it as an empty scope. Full procedure: test-scope.md of the relai-core skill.';

module.exports = { PRECEDENCE, TEST_SCOPE };
