// RelAI core / panel: words-agents — the English words of agents.mjs and agentcard.mjs: what a subagent's step says,
// the button of the agents and the context it holds (lang.mjs says how a pair works).

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  // The kind of a step
  'polecenie': 'command',
  'konektor': 'connector',
  'odczyt': 'read',
  'zapis': 'write',
  'szukanie': 'search',
  'sieć': 'web',
  'skill': 'skill',
  'subagent': 'subagent',
  'narzędzie': 'tool',

  // One tool call, as the card says it
  'plik': 'file',
  'Czyta plik': 'Reading a file',
  'Czyta {1}': 'Reading {1}',
  'Zapisuje plik': 'Writing a file',
  'Zapisuje {1}': 'Writing {1}',
  'Edytuje plik': 'Editing a file',
  'Edytuje {1}': 'Editing {1}',
  'Konektor {1}': 'Connector {1}',
  '„{1}”': '“{1}”',
  'Szuka „{1}”': 'Searching for “{1}”',
  'pliki': 'files',
  'Szuka w plikach': 'Searching the files',
  'Uruchamia: {1}': 'Running: {1}',
  'wyszukiwanie': 'search',
  'Szuka w sieci: {1}': 'Searching the web: {1}',
  'Szuka w sieci': 'Searching the web',
  'strona': 'page',
  'Otwiera {1}': 'Opening {1}',
  'Używa skilla {1}': 'Using the skill {1}',
  'Uruchamia subagenta: {1}': 'Starting a subagent: {1}',
  'Uruchamia subagenta': 'Starting a subagent',
  'wiadomość': 'message',
  'Wysyła wiadomość': 'Sending a message',
  'lista zadań': 'task list',
  'Aktualizuje listę zadań': 'Updating the task list',
  'ładowanie narzędzi': 'loading tools',
  'Ładuje narzędzia': 'Loading tools',
  'Używa {1}': 'Using {1}',

  // The button of the agents
  '● {1} działa': '● {1} working',
  'Agenci': 'Agents',

  // The model and the context
  'model nieznany': 'unknown model',
  'Kontekst: {1} z {2} tokenów okna modelu': 'Context: {1} of the model’s {2}-token window',
});
