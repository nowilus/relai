# RelAI model list - Claude Code

Machine-readable list of models available in this tool, grouped into the three RelAI classes.
Read by the planning skill when it asks which model should execute the stages of a plan.
The list says what exists - never which model is better. No prices, no limits, no benchmarks.

Refreshing this list is done by `/relai-models` (RelAI 1.9.x). Until then it is maintained by hand:
every entry carries its own source, and the whole list carries a date.

## Data block

Parsing rules for whoever reads this file:

- one entry per line, the class keyword anchored at the start of the line;
- closed class vocabulary: `strong`, `balanced`, `cheap` - any other wording means silence,
  never a guess;
- a class may carry more than one line when the tool really offers more than one model of that
  weight; `<TO BE FILLED IN: ...>` in the `name` field means the entry has not been measured yet;
- fields inside a line are separated by ` | ` and named: `alias`, `id`, `family`, `effort`, `source`;
- `family` names the vendor family of the model, from a closed vocabulary: `claude`, `openai`,
  `xai`, `cursor`, or `-` when the entry is not a single model; it is read from this field, never
  guessed from the name or the alias (an alias can point to a different model on another
  provider). The prompt optimizer picks its family overlay by this field; a family without an
  overlay, `-`, or a missing field means the core rules alone;
- `alias` is the wording the user actually types to switch the model in this tool; an entry with
  no alias carries `-`;
- `effort` is the starting point of `/effort` for the model, from a closed vocabulary: `low`,
  `medium`, `high`, `xhigh`, `max`; a missing field or any other wording means `medium`. It is where
  work starts, not a limit: a level named in the stage table of a plan goes first;
- `list-date` is the date of the whole list, in `YYYY-MM-DD`; an unreadable date means the reader
  treats the list as undated and stays silent about its age;
- `checked-date` (optional) is the day the sources were last read, also when nothing changed. The age
  of the list is counted from the later of the two dates; an unreadable or future `checked-date` is
  ignored. Only `list-date` says that the content changed.

```
list-date: 2026-12-22
checked-date: 2026-12-22
tool: claude-code

strong: Opus 5.6 | alias: opus | id: claude-opus-5-6 | family: claude | effort: medium | source: code.claude.com/docs/en/model-config, read 2026-12-22; id from a Claude Code 2.1.354 session, the page does not print it; effort from platform.claude.com/docs/en/build-with-claude/effort, read 2026-12-22
strong: Fable 5.2 | alias: fable | id: claude-fable-5-2 | family: claude | effort: high | source: code.claude.com/docs/en/model-config, read 2026-12-22; id from support.claude.com/en/articles/11940350-claude-code-model-configuration, read 2026-11-10; effort from platform.claude.com/docs/en/build-with-claude/effort, read 2026-12-22
balanced: Sonnet 5.6 | alias: sonnet | id: claude-sonnet-5-6 | family: claude | effort: medium | source: code.claude.com/docs/en/model-config, read 2026-12-22; id from a Claude Code 2.1.354 session, the page does not print it; effort from platform.claude.com/docs/en/build-with-claude/effort, read 2026-12-22
cheap: Haiku 5.5 | alias: haiku | id: claude-haiku-5-5 | family: claude | effort: medium | source: code.claude.com/docs/en/model-config, read 2026-12-22; id from support.claude.com/en/articles/11940350-claude-code-model-configuration, read 2026-10-08; effort from platform.claude.com/docs/en/build-with-claude/effort, read 2026-12-22
```

## Notes for the reader

- Both `strong` entries are real. A project that wants one strong model picks either - the list does
  not rank them.
- Fable 5.2 starts at `high` because its vendor recommends that level for long agentic work and the
  API uses it by default; Claude Code itself starts this model at `medium`, so `/effort` has to be
  set by hand.
- Haiku 5.5 and the test scope rule: the decision sentence and the delegation to a subagent are
  unreliable on this model (RelAI measurement of 2026-12-19: 1 of 3 and 0 of 3 runs).
- Opus 5.6 and the test scope rule: the model runs the right tests and records them, but often skips
  the decision sentence before them when one section changed (RelAI measurement of 2026-12-22: 1 of 3
  runs). With two or more sections it delegated the impact assessment in every run.
- These two are the only measured notes on this list, kept here by the maintainer's decision.
- The class of a model is a RelAI judgement about its weight, not a vendor label. When a new model
  appears and its class is unclear, it goes in as `<TO BE FILLED IN: ...>` rather than into a class
  picked by guesswork.
- The alias resolves to the newest model of its family, so an alias outlives a version bump while
  the `id` does not. The source page for aliases carries no date of its own - `list-date` is the
  date the page was read.
- The aliases `opus` and `sonnet` lead to the 5.6 models from Claude Code 2.1.354 on; in 2.1.353
  `opus` still started `claude-opus-5-5`.
