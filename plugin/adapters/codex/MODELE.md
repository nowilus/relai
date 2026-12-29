# RelAI model list - Codex

Machine-readable list of models available in this tool, grouped into the three RelAI classes.
Read by the planning skill when it asks which model should execute the stages of a plan, and by
the prompt optimizer when it picks the family overlay for the target model.
The list says what exists - never which model is better. No prices, no limits, no benchmarks.

Refreshing this list is done by `/relai-models` run in a Codex session. Every entry carries its own
source, and the whole list carries a date.

## Data block

Parsing rules for whoever reads this file:

- one entry per line, the class keyword anchored at the start of the line;
- closed class vocabulary: `strong`, `balanced`, `cheap` - any other wording means silence,
  never a guess;
- a class may carry more than one line when the tool really offers more than one model of that
  weight; `<TO BE FILLED IN: ...>` in the `name` field means the entry has not been measured yet;
- fields inside a line are separated by ` | ` and named: `alias`, `id`, `family`, `source`;
- `family` names the vendor family of the model, from a closed vocabulary: `claude`, `openai`,
  `xai`, `cursor`, or `-` when the entry is not a single model; it is read from this field, never
  guessed from the name or the alias (an alias can point to a different model on another
  provider). The prompt optimizer picks its family overlay by this field; a family without an
  overlay, `-`, or a missing field means the core rules alone;
- `alias` is the wording the user actually types to switch the model in this tool; an entry with
  no alias carries `-`;
- `list-date` is the date of the whole list, in `YYYY-MM-DD`; an unreadable date means the reader
  treats the list as undated and stays silent about its age;
- `checked-date` (optional) is the day the sources were last read, also when nothing changed. The age
  of the list is counted from the later of the two dates; an unreadable or future `checked-date` is
  ignored. Only `list-date` says that the content changed.

```
list-date: 2026-12-22
checked-date: 2026-12-22
tool: codex

strong: gpt-6.3-astra | alias: - | id: gpt-6.3-astra | family: openai | source: learn.chatgpt.com/docs/models and the model catalogue of Codex CLI 0.179.0, both read 2026-12-22; class named by the human the same day
balanced: gpt-6.2-sol | alias: - | id: gpt-6.2-sol | family: openai | source: learn.chatgpt.com/docs/models and the model catalogue of Codex CLI 0.179.0, both read 2026-12-22; class named by the human the same day
cheap: gpt-6-luna | alias: - | id: gpt-6-luna | family: openai | source: learn.chatgpt.com/docs/models and the model catalogue of Codex CLI 0.179.0, both read 2026-12-22; class named by the human the same day
```

## Notes for the reader

- None of the three names has carried a RelAI stage yet: they come from the vendor page and the
  local catalogue, not from a measured session.
- `gpt-5.6-terra`, the former `balanced` entry, left the Codex model picker on 2026-12-02 (same page).
  A plan that names a model missing from this list still runs: the list says what exists, not who may
  work.
- Codex offers more current models than the three classes hold (for example `gpt-6.1-terra`); a
  project that prefers another one changes its own copy with `/relai-models`.
- Until 2.6.0 this file was a two-column table without sources; the entries above carry the
  sources recorded in the project journal for the same names.
