// RelAI core / panel: words-measure — the English words of what measure.mjs says of a session’s sum (lang.mjs says how a pair works).

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  'wywołanie|wywołania|wywołań': 'call|calls',
  'brak pomiarów w tej sesji — żadne wywołanie modelu nie zostało jeszcze zmierzone': 'no measurements in this session: no model call has been measured yet',
  '{1} {2} bez pomiaru — suma częściowa': '{1} {2} not measured: the total is partial',
  'brak ceny dla {1} — tokeny policzone, koszt pominięty': 'no price for {1}: tokens counted, cost left out',
  'nieznany model': 'an unknown model',
});
