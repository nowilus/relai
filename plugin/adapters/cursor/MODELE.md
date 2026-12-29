# RelAI model list - Cursor

Machine-readable list of models available in this tool, grouped into the three RelAI classes.
Read by the planning skill when it asks which model should execute the stages of a plan.
The list says what exists - never which model is better. No prices, no limits, no benchmarks.

Refreshing this list is done by `/relai-models`. Every entry carries its own source, and the whole
list carries a date. Cursor ships models from several vendors and changes them faster than RelAI
releases, so this list stays deliberately short: what was measured in a session or named by the human.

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
tool: cursor

strong: Grok 4.7 | alias: - | id: - | family: xai | source: docs.grok.com/build/agents-window/models-and-pricing, read 2026-12-22 (cursor.com/docs/models-and-pricing redirects there); the page prints no id; class named by the human the same day
strong: Grok 4.6 | alias: - | id: grok-4.6 | family: xai | source: RelAI pilot E6 in the Cursor app, 2026-08-17 - carried a whole plan stage
balanced: Composer 2.5 | alias: - | id: composer-2.5 | family: cursor | source: named by the human, 2026-09-04 - listed under "Cursor Models" on cursor.com/docs/models-and-pricing, read the same day
cheap: Auto | alias: - | id: - | family: - | source: named by the human, 2026-09-04 - the tool's built-in automatic pick, not a single model
```

## Notes for the reader

- `cheap: Auto` is the tool's own mode, not a model name: Cursor picks the model behind it and the
  pick can change between sessions. It is written down because it is what the user actually selects
  in the app, and it carries `id: -` for the same reason - there is no stable identifier to record.
- Grok 4.6 is the only entry measured in a real session (pilot E6). The class of the other three comes
  from the human, not from a measurement.
- On 2026-12-22 the model pages of cursor.com redirected permanently to docs.grok.com, where the
  product is called "Grok Build". Composer 2.5, Grok 4.6 and Auto were still offered there.
- Cursor lists dozens of models from several vendors and RelAI has three classes, so a refresh shows
  the candidates grouped by vendor and asks - it never picks a class on its own.
