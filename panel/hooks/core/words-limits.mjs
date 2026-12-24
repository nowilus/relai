// RelAI core / panel: words-limits — the English words of the plan limits and the settings of the cache keeper: cost-limits.tsx, limit-ruler.ts, limits.ts, keeper-now.ts (lang.mjs says how a pair works).

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  // The windows and where a threshold comes from
  'Limit 5 godzin': '5-hour limit',
  'Limit tygodnia': 'Weekly limit',
  'ta sesja': 'this session',
  'ten projekt': 'this project',
  'wszystkie projekty': 'all projects',
  'domyślny': 'default',
  'ustawione dla tej sesji': 'set for this session',
  'ustawione dla tego projektu': 'set for this project',
  'ustawione dla wszystkich projektów': 'set for all projects',
  'wartość domyślna': 'the default',

  // The section and the ruler
  'Ostrzeżenie przy {1} % ({2}){3}.': 'Warning at {1}% ({2}){3}.',
  ', limit {1}': ', the limit {1}',
  '{1}: ostrzeżenie przy {2} %, {3}': '{1}: warning at {2}%, {3}',
  '{1} %': '{1}%',
  'Inna…': 'Other…',
  'brak danych o zużyciu': 'usage not known',
  'zużyte {1} % · po ostrzeżeniu': '{1}% used · past the warning',
  'zużyte {1} % · ostrzeżenie za {2} %': '{1}% used · warning in {2}%',
  'ostrzeżenie {1} %': 'warning {1}%',

  // A change that did not go through, and the ledger
  'Próg limitu zmienia plugin relai-cache-keeper, a w tej sesji go nie ma. Zainstaluj go albo włącz i otwórz panel ponownie.': 'The relai-cache-keeper plugin changes the limit threshold, and this session does not have it. Install it or turn it on, then open the panel again.',
  'Spróbuj ponownie albo wpisz /{1} {2} w czacie.': 'Try again or type /{1} {2} in the chat.',
  'Nie zmieniono progu limitu': 'The limit threshold was not changed',
  'Nie znam katalogu domowego — rejestru nie da się odczytać.': 'The home folder is not known, so the ledger cannot be read.',

  // What a setting of the cache keeper is now
  'włączone': 'on',
  'wyłączone': 'off',
  'mod mierzy sam': 'the mod measures it itself',
  '{1} minut': '{1} minutes',
  '{1} tokenów': '{1} tokens',
  ' i ': ' and ',
  '{1} % ({2})': '{1}% ({2})',
});
