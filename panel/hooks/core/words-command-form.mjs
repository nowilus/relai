// RelAI core / panel: words-command-form — the English words of the "Commands" tab and its forms: pane-commands.tsx and
// command-form.tsx (lang.mjs says how a pair works).

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  // The tiles and the groups
  'aktywny plan {1} prowadzony w {2} — tu brak planu do uruchomienia': 'active plan {1} runs in {2}, no plan to run here',
  '{1} · wszystkie etapy zamknięte': '{1} · every stage done',
  'Praca': 'Work',
  'Wiedza': 'Knowledge',
  'Porządek': 'Upkeep',
  'Mody': 'Mods',
  'Polecane teraz': 'Recommended now',
  'Zamknij': 'Close',
  'Otwórz': 'Open',
  'Niedostępna w tej sesji': 'Not available in this session',
  'Nie masz tego moda. Otwórz, żeby go dodać': 'You do not have this mod. Open it to see how to add it',
  'komenda|komendy|komend': 'command|commands',
  '{1} RelAI i {2} modów, z tego {3} do użycia w tej sesji.': '{1} from RelAI and {2} from mods; {3} can be used in this session.',
  '{1} · {2} w tej sesji': '{1} · {2} in this session',

  // The form
  'Wklej je w terminalu, w folderze tego projektu. Potem wpisz w czacie /reload-plugins i otwórz panel jeszcze raz komendą /relai-panel.':
    'Paste it in a terminal, in the folder of this project. Then type /reload-plugins in the chat and open the panel again with /relai-panel.',
  'Tę komendę daje mod „{1}”, a w tej sesji go nie ma. {2}': 'This command comes from the “{1}” mod, which this session does not have. {2}',
  'Skopiuj polecenie. {1}': 'Copy the command. {1}',
  'Kopiuj polecenie': 'Copy the command',
  'nowa — otwiera się obok i tam pyta o start': 'new: opens alongside and asks there before starting',
  'świeża — /clear po „Tak”, potem etap': 'fresh: /clear after “Yes”, then the stage',
  'ta — etap w tej sesji': 'this one: the stage runs here',
  'ścieżka': 'path',
  'Przygotuj start': 'Prepare the start',
  'Kopiuj prompt': 'Copy the prompt',
  'Przygotuj': 'Prepare',
  'Wyślij do czatu': 'Send to the chat',
  '✓ Wysłano': '✓ Sent',
  'Ta komenda nie ma opcji — przygotuj kartę i potwierdź.': 'This command has no options. Prepare the card and confirm.',
  'Ta komenda nie ma opcji — wystarczy ją wysłać.': 'This command has no options, just send it.',
  'Teraz ustawione: {1}': 'Current setting: {1}',
  'Sesja: ': 'Session: ',
  '{1} — po „Tak” na karcie': '{1} — after “Yes”',
  'Komenda niedostępna w tej sesji — nic nie zostanie wysłane.': 'This command is not available in this session, nothing will be sent.',
  'Popraw opcje, żeby wysłać.': 'Fix the options before sending.',

  // The clean-up list
  'Lista grup do wyboru: raport narzędzia sprzątania, bez kasowania.': 'Groups to choose from: the clean-up tool only reports, nothing is deleted.',
  'Wczytaj listę': 'Load the list',
  '⚠ Nie wczytano listy: {1}': '⚠ The list did not load: {1}',
  'Grupy do wyboru · zaznaczone {1} z {2}': 'Groups · {1} of {2} selected',
  'Raport pusty — nie ma czego sprzątać.': 'The report is empty, nothing to clean up.',
  'poz.|poz.|poz.': 'item|items',
  'Odznacz': 'Deselect',
  'Zaznacz': 'Select',
  'Chronione — poza wyborem': 'Protected, not selectable',
  'Przygotuj sprzątanie': 'Prepare the clean-up',
  'Wczytaj ponownie': 'Load again',
});
