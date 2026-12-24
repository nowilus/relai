// RelAI core / panel: words-bar — the English words of the plan bar above the prompt: plan-bar.tsx, band.tsx,
// next-step.ts, bar-acts.ts and repo-state.ts (lang.mjs says how a pair works). What goes to the chat is the project's too.

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  // The stage on the road
  'zamknięty': 'done',
  'pominięty': 'skipped',
  'w toku': 'in progress',
  'gotowy do startu': 'ready to start',
  'czeka': 'waiting',
  'etapów poza widokiem: {1}': 'stages out of view: {1}',
  'status nieznany': 'status unknown',
  'zaakceptowany': 'accepted',
  'do akceptacji': 'awaiting approval',
  'częściowo zrealizowany': 'partially done',
  'wstrzymany': 'on hold',
  'zrealizowany': 'done',
  '{1} z {2}': '{1} of {2}',
  '{1} z {2} punktów': '{1} of {2} checks',
  '{1} · odnoga': '{1} · branch',
  'odnoga': 'branch',
  'potem': 'then',
  'Otwórz panel RelAI': 'Open the RelAI panel',

  // No plan to draw
  'ta sesja: poza planem': 'this session: outside the plan',
  'brak aktywnego planu': 'no active plan',
  'plan nieznany: {1}': 'plan unknown: {1}',

  // A card that waits
  'Zobacz': 'See',
  'Tak': 'Yes',
  'Nie': 'No',
  'Karta czeka: {1}': 'A card is waiting: {1}',
  'Karta czeka z ostrzeżeniem: {1}': 'A card with a warning is waiting: {1}',
  'karta ma ostrzeżenie — „Tak” jest w panelu': 'the card has a warning — “Yes” is in the panel',
  'drugi krok — nic nie idzie dalej bez „Tak”': 'second step — nothing goes on without “Yes”',
  'nic nie idzie do czatu bez „Tak”': 'nothing goes to the chat without “Yes”',

  // The next step
  'ta sesja: praca nie wybrana': 'this session: no work chosen',
  'Wybierz pracę…': 'Choose work…',
  'Pokaż': 'Show',
  'Otwórz {1} obok': 'Open {1} beside',
  'Otwórz {1} w nowej sesji': 'Open {1} in a new session',
  '{1} jest już otwarty': '{1} is already open',
  'Następny w {1}: {2}': 'Next in {1}: {2}',
  'Następny: {1}': 'Next: {1}',
  '{1} czeka na Twoją zgodę': '{1} is waiting for your consent',
  'Zaczynamy': 'Let’s start',
  'Inna sesja czeka na Ciebie: „{1}”': 'Another session is waiting for you: “{1}”',
  'Otwórz obok': 'Open beside',

  // What the folder holds
  'niezapisany plik|niezapisane pliki|niezapisanych plików': 'unsaved file|unsaved files',
  'niewysłany commit|niewysłane commity|niewysłanych commitów': 'unpushed commit|unpushed commits',
  '{1} w folderze': '{1} in the folder',
  'Commit i push': 'Commit and push',
  'Commit': 'Commit',
  'Zrób commit i push.': 'Commit and push.',
  'Zrób commit.': 'Commit.',
  'Najpierw sprawdź zakres: git status i git diff.': 'First check the scope: git status and git diff.',
  'W folderze mogą być zmiany z innych sesji: do commita wchodzą tylko pliki tej pracy, a resztę wymień i zapytaj, co z nią zrobić.':
    'The folder may hold changes from other sessions: commit only the files of this work, list the rest and ask what to do with it.',
  'Wiadomość commita według reguł projektu.': 'Write the commit message by the rules of the project.',
  'Na końcu wyślij commity do zdalnego repozytorium i podaj wynik.': 'At the end push the commits to the remote repository and report the result.',

  // What a press came to
  'Ten etap już nie czeka na zgodę, nic nie wysłano': 'That stage no longer waits for consent; nothing was sent',
  'Naciśnięto „Zaczynamy” na pasku RelAI: start etapu {1}': 'Pressed “Let’s start” on the RelAI bar: start stage {1}',
  'Napisz „Zaczynamy” w czacie.': 'Type “Let’s start” in the chat.',
  'Nie wysłano zgody': 'The consent was not sent',
  'Żaden etap nie czeka teraz na start, nic nie otwarto': 'No stage is ready to start now; nothing was opened',
  'Otwieram {1}…': 'Opening {1}…',
  'Spróbuj ponownie albo otwórz nową sesję i wpisz w niej /relai-stage.': 'Try again, or open a new session and type /relai-stage in it.',
  'Nie otwarto {1}': '{1} was not opened',
  'aplikacja nie oddała listy sesji': 'the app returned no list of sessions',
  'Znajdziesz ją na liście sesji po lewej.': 'You will find it in the list of sessions on the left.',
  'aplikacja odmówiła': 'the app refused',
  'Nie otwarto sesji obok': 'The session was not opened beside',
  'Nie ma już czego zapisać, nic nie wysłano': 'Nothing is left to save; nothing was sent',
  'Naciśnięto „{1}” na pasku RelAI': 'Pressed “{1}” on the RelAI bar',
  'Napisz polecenie w czacie.': 'Type the request in the chat.',
  'Nie wysłano „{1}”': '“{1}” was not sent',
  'Spróbuj ponownie.': 'Try again.',
  'Nie wykonano kliknięcia': 'The press did not work',
});
