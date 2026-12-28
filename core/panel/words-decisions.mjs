// RelAI core / panel: words-decisions — the English words of the cards, their facts and why one cannot be made:
// decisions.mjs, and the title of the card of a new plan (lang.mjs says how a pair works). What a card sends to the chat
// is here too: in an English project it goes in English.

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  'karta: niepoprawne id {1}': 'card: invalid id {1}',
  'karta z odczytem bez drugiego kroku': 'a card that reads a page has no second step',
  'karta bez działania': 'a card without an action',
  'zgoda: niepoprawne id {1}': 'consent: invalid id {1}',
  'zgoda: niepoprawny etap {1} {2}': 'consent: invalid stage {1} {2}',
  'brak pliku zgody': 'there is no consent file',
  'plik zgody nieczytelny': 'the consent file cannot be read',
  'zgoda na inny etap': 'the consent is for another stage',
  'zgoda z innego folderu': 'the consent is from another folder',
  'zgoda już użyta': 'the consent has been used',
  'zgoda wygasła': 'the consent has expired',

  // The model
  'sesja: {1}; ': 'session: {1}; ',
  'plan nie wskazuje modelu': 'the plan names no model',
  'plan wymaga: {1}; modelu sesji nie odczytano': 'the plan needs {1}; the model of the session could not be read',
  '{1} — zgodny z planem ({2})': '{1}: as the plan asks ({2})',
  'brak listy modeli': 'there is no list of models',
  'nieznanego dnia': 'unknown',
  'na liście modeli z {1} nie ma: {2}': '{2} is not on the model list (list date: {1})',
  'sesja: {1}, plan wymaga: {2} — klas nie porównano ({3})': 'session: {1}, the plan needs {2}; classes not compared ({3})',
  'sesja: {1} ({2}), plan wymaga: {3} ({4}) — przełącz przed startem': 'session: {1} ({2}), the plan needs {3} ({4}): switch before the start',
  'sesja: {1} ({2}), plan wskazuje: {3} ({4}) — {5}, można zaczynać': 'session: {1} ({2}), the plan names {3} ({4}): {5}, ready to start',
  'ta sama klasa': 'same class',
  'wyższa klasa': 'higher class',

  // The craft vocabulary (craft.mjs): its cards' titles, said by cardTitle()
  'Włącz słownik rzemiosła': 'Turn on the craft vocabulary',
  'Wyłącz słownik rzemiosła': 'Turn off the craft vocabulary',

  // The stage card
  '{1} z E{2}': '{1} of E{2}',
  'nowa, obok tej — zapyta tam o start; ta sesja zostaje': 'new, beside this one: it asks there before starting; this session stays',
  'nowa, w osobnym oknie — komenda czeka w polu, Enter tam; ta sesja zostaje; zgoda ważna 10 min': 'new, in its own window: the command waits in the box, press Enter there; this session stays; the consent lasts 10 min',
  'świeża — /clear, potem komenda etapu': 'fresh: /clear, then the stage command',
  'ta — komenda idzie do czatu tej sesji': 'this one: the command goes to the chat of this session',
  'plan {1} czeka na akceptację — żaden etap nie startuje': 'plan {1} is awaiting approval, so no stage starts',
  'w planie {1} nie ma etapu {2}': 'plan {1} has no stage {2}',
  'plan {1} nie ma etapu do startu': 'plan {1} has no stage to start',
  'nowa sesja nie przyjmie {1} {2} — wybierz sesję „świeża”': 'a new session cannot take {1} {2}: choose the “fresh” session',
  'status nierozpoznany': 'status not recognised',
  'Etap': 'Stage',
  'Katalog roboczy': 'Working folder',
  '{1} (prompt go nie podaje)': '{1} (the prompt does not name it)',
  'Weryfikacja': 'Checks',
  'brak promptu etapu — komenda go wygeneruje': 'no stage prompt yet; the command will write it',
  'punkt|punkty|punktów': 'check|checks',
  'Sesja': 'Session',
  'Uwaga': 'Note',
  'etap w toku — komenda zapyta: dokończyć czy od nowa': 'in progress: the command asks: finish it or start over',
  'Start etapu {1}': 'Start stage {1}',
  ' (bez promptu)': ' (no prompt)',
  'Zaczynamy?': 'Shall we start?',

  // A card that waited too long
  'aktywny plan to już nie {1}': '{1} is no longer the active plan',
  'plan {1} nie jest już aktywny': 'plan {1} is no longer active',
  'nie można odczytać {1} — plan mógł trafić do archiwum': 'cannot read {1}: the plan may have been archived',
  'w planie {1} nie ma już etapu {2}': 'plan {1} no longer has stage {2}',
  'etap {1} jest już {2}': 'stage {1} is already {2}',

  // A phrase and a new plan
  'pusta fraza': 'empty phrase',
  'Do czatu': 'To the chat',
  'Co się stanie': 'What happens',
  'Fraza „{1}”': 'Phrase “{1}”',
  'Wysłać do czatu?': 'Send it to the chat?',
  'Nowy plan': 'New plan',

  // The crew
  'przebieg wystartował — pliki przebiegu nietknięte': 'the run has started, its files are untouched',
  'zadania.json nieczytelny': 'zadania.json cannot be read',
  'zadanie nr {1} w zadania.json nie ma pola id': 'task no. {1} in zadania.json has no id field',
  'karta powstała przed aktualizacją panelu': 'the card was made before the panel was updated',
  'zadania.json zmienił się od otwarcia edycji': 'zadania.json changed since you opened the editor',
  'rola spoza listy: {1}': 'role not on the list: {1}',
  'narzędzie spoza listy: {1}': 'tool not on the list: {1}',
  'niepoprawna nazwa modelu: {1}': 'invalid model name: {1}',
  'tytuł z łamaniem wiersza': 'a title with a line break',
  'lista z wartością niebędącą tekstem': 'a list with a value that is not text',
  'ścieżka wychodzi poza projekt': 'a path leaves the project',
  'szkic zamknięty': 'the draft is closed',
  'nie ma zadania {1}': 'there is no task {1}',
  'niepoprawne id zadania: {1}': 'invalid task id: {1}',
  'powtórzone id: {1}': 'repeated id: {1}',
  'niepoprawna nazwa przebiegu: {1}': 'invalid run name: {1}',
  'Fala {1}': 'Wave {1}',
  'zadanie|zadania|zadań': 'task|tasks',
  'fala|fale|fal': 'wave|waves',
  'Załoga, przebieg {1}: skład zatwierdzony w panelu ({2}, {3}) i zapisany w {4}. Zaczynamy według tego pliku.':
    'Crew, run {1}: the line-up was approved in the panel ({2}, {3}) and saved in {4}. Start working from that file.',
  'Załoga {1}': 'Crew {1}',
  'Zapisać skład i zacząć?': 'Save the line-up and start?',

  // The clean-up
  'raport sprzątania nieczytelny': 'the clean-up report cannot be read',
  'chronione': 'protected',
  'nic nie zaznaczono': 'nothing is selected',
  'Skasować': 'Delete',
  'poz.|poz.|poz.': 'item|items',
  'Zostaje': 'Kept',
  'decyzja z karty panelu, potwierdzona przez człowieka: skasować grupy {1} ({2})': 'a decision from the panel card, confirmed by the person: delete the groups {1} ({2})',
  '; zostawić tym razem {1}': '; keep this time {1}',
  '; grupy chronione bez zmian': '; protected groups stay as they are',
  'Sprzątanie artefaktów': 'Clean-up of working files',
  'grupę|grupy|grup': 'group|groups',
  'Skasować {1} ({2})?': 'Delete {1} ({2})?',

  // /relai-update and /relai-models
  'Uruchomić aktualizację? Zmiany wybierzesz w czacie.': 'Run the update? You pick the changes in the chat.',
  'Odświeżyć listę modeli? Komenda zapyta o ruch sieciowy.': 'Refresh the model list? It asks before going online.',
});
