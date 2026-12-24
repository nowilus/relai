// RelAI core / panel: words-launch — the English words of a stage started in a session of its own: launch.ts, beside.ts
// and stage-session.ts, what goes to the app in the person's name included (lang.mjs says how a pair works). The buttons
// “Let’s start” and “Open {1} beside” stand on the plan bar: words-bar.mjs names them, and here they are called the same.

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  'komenda dłuższa niż {1} znaków': 'the command is longer than {1} characters',
  'Etap {1} planu {2}': 'Stage {1} of plan {2}',
  'Panel RelAI: człowiek potwierdził na karcie start etapu {1} planu {2} w nowej sesji. ':
    'RelAI panel: the person confirmed on a card the start of stage {1} of plan {2} in a new session. ',
  'Zgoda z karty leży w pliku .claude/relai/zgoda-etapu/ i jest ważna 10 minut; komenda etapu jest w prompcie.':
    'The consent from the card is in a file in .claude/relai/zgoda-etapu/ and lasts 10 minutes; the stage command is in the prompt.',
  'Pasek RelAI: człowiek otworzył tę sesję przyciskiem „Otwórz {1} obok” dla planu {2}. ':
    'RelAI bar: the person opened this session with the “Open {1} beside” button for plan {2}. ',
  'To nie jest zgoda na start etapu: pokaż kartę startu i poczekaj na odpowiedź człowieka. Komenda etapu jest w prompcie.':
    "This is not consent to start the stage: show the start card and wait for the person's answer. The stage command is in the prompt.",
  'znajdziesz ją na liście sesji po lewej': 'find it in the session list on the left',
  'Otwarto nową sesję z {1} — naciśnij w niej Enter (zgoda ważna 10 min).': 'A new session with {1} is open: press Enter in it (the consent lasts 10 min).',
  'Nowa sesja z {1} stoi obok. Zapyta tam jeszcze raz, czy zaczynać.': 'A new session with {1} is open alongside. It will ask once more before it starts.',
  'Nowa sesja z {1} ruszyła, ale nie stanęła obok: {2}. Zapyta jeszcze raz, czy zaczynać.': 'A new session with {1} started, but not alongside: {2}. It will ask once more before it starts.',
  'Okno z nową sesją otworzyła aplikacja. Ta sesja zostaje bez zmian.': 'The app opened a window with the new session. This session stays as it is.',
  'Potwierdź tam start przyciskiem „Zaczynamy” na pasku albo jednym słowem. Ta sesja zostaje bez zmian.':
    'Confirm the start there with the “Let’s start” button on the bar, or with one word. This session stays as it is.',
  'Otwarto okno nowej sesji z {1}: naciśnij w nim Enter, a potem potwierdź start': 'A window with a new session for {1} is open: press Enter in it, then confirm the start',
  '{1} stoi obok i zapyta tam o zgodę na start': '{1} is open alongside and will ask there before it starts',
  'Sesja z {1} ruszyła, ale nie stanęła obok: {2}': 'The session with {1} started, but not alongside: {2}',

  // The model of the new session
  'Ta sesja działa na {1}, więc nowa ruszy najwyżej na nim, a plan wymaga {2}': 'This session runs on {1}, so a new one can be no stronger, but the plan needs {2}',
  'Plan nie wskazuje modelu etapu': 'The plan names no model for the stage',
  'Z tej sesji aplikacja nie otworzy {1}': 'The app cannot open {1} from this session',
  'Projekt nie ma listy modeli': 'The project has no list of models',
  'Na liście modeli nie ma {1}': '{1} is not on the model list',
  'jak ta: na {1}': 'on {1}, like this one',
  'na domyślnym modelu aplikacji': 'on the default model of the app',
  '{1}, więc nowa sesja ruszy {2}': '{1}, so the new session will run {2}',

  // Opening, showing and refusing
  '{1} jest już otwarty w nowej sesji, znajdziesz ją na liście po lewej': '{1} is already open in a new session, find it in the list on the left',
  'aplikacja odmówiła': 'the app refused',
  'Nowa sesja stoi obok.': 'The new session is open alongside.',
  'Ta sesja zostaje bez zmian.': 'This session stays as it is.',
  'Znajdziesz ją na liście sesji po lewej.': 'You will find it in the session list on the left.',
  'Nie otwarto sesji obok': 'The session was not opened alongside',
  'aplikacja odmówiła startu sesji': 'the app refused to start the session',
  'nie rozpoznano systemu, więc nie ma czym otworzyć linku': 'the operating system was not recognised, so the link cannot be opened',
  'otwarcie linku zakończyło się kodem {1}{2}': 'opening the link ended with code {1}{2}',
  'Wpisz /relai-stage w czacie — procedura zapyta o zgodę.': 'Type /relai-stage in the chat: the procedure asks for your consent.',
  'Nie uruchomiono {1}': '{1} did not start',
  'Start etapu {1} z karty panelu (zgoda {2}).': 'Start of stage {1} from the panel card (consent {2}).',
  'brak aktywnego planu — wpisz TEMAT planu': 'there is no active plan: type the TOPIC of a plan',
  'nie można odczytać {1}': 'cannot read {1}',
});
