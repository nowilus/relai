// RelAI core / panel: words-pricing — the English words of the price list: pricing.mjs, its reasons, warnings and card (lang.mjs says how a pair works).

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  // Where a list comes from
  'strona cennika Anthropic (platform.claude.com)': 'the Anthropic pricing page (platform.claude.com)',
  '{1}, odczyt {2}': '{1}, read {2}',
  'cennik API Anthropic, odczyt {1}': 'Anthropic API price list, read {1}',

  // A record with no figure
  'odpowiedź bez usage': 'an answer without usage data',
  'brak ceny dla {1}': 'no price for {1}',
  'nieznanego modelu': 'an unknown model',

  // A page or a file that cannot be read
  'na stronie nie ma tabeli cen modeli': 'the page has no model price table',
  'strona zmieniona: brak drugiego progu ceny {1}': 'the page changed: the second price tier of {1} is missing',
  'strona zmieniona: {1}': 'the page changed ({1})',
  'wiersz nierozpoznany|wiersze nierozpoznane|wierszy nierozpoznanych': 'row not recognized|rows not recognized',
  'tabela cen modeli bez żadnego modelu': 'the model price table lists no models',
  '{1} nie jest JSON-em': '{1} is not JSON',
  '{1}: nieznany format': '{1}: unknown format',
  '{1}: wersja w złym kształcie': '{1}: a version entry is malformed',

  // Warnings
  'rekord|rekordy|rekordów': 'record|records',
  '{1} — {2} bez ceny': '{1}: {2} with no price',
  'dzień|dni|dni': 'day|days',
  'cennik z {1} ma {2} (próg {3}) — kwoty mogą nie odpowiadać dzisiejszym cenom': 'the price list from {1} is {2} old (threshold {3}): amounts may not match today’s prices',

  // The kinds of rate
  'wejście': 'input',
  'wyjście': 'output',
  'odczyt cache': 'cache read',
  'zapis cache 5 min': 'cache write 5 min',
  'zapis cache 1 h': 'cache write 1 h',

  // The card
  'Cennik': 'Price list',
  'z {1}{2}': 'from {1}{2}',
  ' — stary': ', out of date',
  'Bez ceny': 'No price',
  'Odczyt': 'Fetch',
  'jeden, {1} — bez danych projektu': 'one request to {1}; no project data is sent',
  'Zapis': 'Save',
  'dopiero po drugim „Tak”, do {1}': 'only after a second “Yes”, to {1}',
  'Zaktualizować cennik?': 'Update the price list?',
  'Pobrać stronę cennika Anthropic i pokazać różnicę stawek?': 'Fetch the Anthropic pricing page and show how the rates differ?',
  'Czytam stronę cennika…': 'Reading the pricing page…',
  'brak odczytu strony cennika ({1}) — cennik nietknięty': 'the pricing page could not be read ({1}); the price list is unchanged',
  'strona cennika odpowiedziała {1} — cennik nietknięty': 'the pricing page returned {1}; the price list is unchanged',
  '{1} — cennik nietknięty': '{1}; the price list is unchanged',
  '; nadal bez ceny: {1} — modelu nie ma na stronie': '; still no price for {1} (not on the page)',
  'strona cennika bez zmian wobec cennika z {1}{2} — nic do zapisu': 'the pricing page matches the list from {1}{2}: nothing to save',
  'model|modele|modeli': 'model|models',
  'próg|progi|progów': 'price tier|price tiers',
  '{1}, {2} ceny, 0 wierszy odrzuconych': '{1}, {2}, 0 rows rejected',
  'Nowy': 'New',
  'Zmiana': 'Change',
  'Inne nowe': 'Other new models',
  '{1} spoza pomiarów: {2}': '{1} not measured here: {2}',
  'Nadal bez ceny': 'Still no price',
  '{1} — modelu nie ma na stronie': '{1}: not on the page',
  'Wcześniejsze kwoty': 'Earlier amounts',
  'zostają przy stawkach, którymi je policzono': 'keep the rates they were calculated with',
  'model zmieniony|modele zmienione|modeli zmienionych': 'model changed|models changed',
  'Zapisać cennik z {1} ({2})?': 'Save the price list from {1} ({2})?',
});
