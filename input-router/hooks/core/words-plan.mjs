// RelAI core / panel: words-plan — the English words of plan-state.mjs (lang.mjs says how a pair works).

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  'linia „Aktywny plan” bez linku do STATUS.md': 'the “Active plan” line has no link to a STATUS.md',
  'nie rozpoznaję tabeli etapów w {1}': 'cannot recognise the stage table in {1}',
  'nie rozpoznaję statusów etapów w {1}': 'cannot recognise the stage statuses in {1}',
  'nie można odczytać CLAUDE.md': 'cannot read CLAUDE.md',
  'nie można odczytać {1}': 'cannot read {1}',

  // The statuses of a stage, a plan and a branch
  'zamknięty': 'done',
  'pominięty': 'skipped',
  'w toku': 'in progress',
  'gotowy do startu': 'ready to start',
  'czeka': 'waiting',
  'zaakceptowany': 'accepted',
  'do akceptacji': 'awaiting approval',
  'częściowo zrealizowany': 'partially done',
  'wstrzymany': 'on hold',
  'otwarta': 'open',
  'zamknięta': 'closed',
  'przeniesiona': 'moved',
  'status nieznany': 'status unknown',
});
