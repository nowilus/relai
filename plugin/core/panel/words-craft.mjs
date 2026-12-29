// RelAI core / panel: words-craft — the English words of the craft vocabulary in "Pomoc" ("Help"): craft.mjs, its section
// in pane-help.tsx and its press in card-answer.ts (lang.mjs says how a pair works).

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  'Słownik rzemiosła': 'Craft vocabulary',
  'Skill z fachowymi zwrotami i kontrolami do grafik, filmów i ekranów aplikacji. Claude sięga po niego, gdy prosisz o coś do oglądania.':
    'A skill with professional terms and checks for graphics, films and app screens. Claude reaches for it when you ask for something to look at.',

  // The state
  'Ten projekt nie ma jeszcze narzędzia słownika. Zaktualizuj plugin RelAI i otwórz nową sesję, a potem wróć tutaj.':
    'This project does not have the vocabulary tool yet. Update the RelAI plugin, open a new session and come back here.',
  'Nie odczytano stanu słownika: {1}': 'The state of the vocabulary could not be read: {1}',
  'kod wyjścia {1}': 'exit code {1}',
  '✓ Włączony w ustawieniach globalnych, więc działa też w tym projekcie.': '✓ On in your global settings, so it works in this project too.',
  '✓ Włączony w tym projekcie.': '✓ On in this project.',
  '○ Wyłączony w ustawieniach globalnych.': '○ Off in your global settings.',
  '○ Wyłączony w tym projekcie.': '○ Off in this project.',
  '○ Jeszcze nie wybrano. W tym projekcie słownika nie ma.': '○ Not chosen yet. This project does not have the vocabulary.',
  'Wiersz słownika w ustawieniach ma nieznaną wartość, więc RelAI niczego nie zmienia. Przycisk zapisze poprawną.':
    'The vocabulary row in the settings has an unknown value, so RelAI changes nothing. The button writes a valid one.',

  // The button and the card
  'Włącz…': 'Turn on…',
  'Wyłącz…': 'Turn off…',
  'Włącz słownik rzemiosła': 'Turn on the craft vocabulary',
  'Wyłącz słownik rzemiosła': 'Turn off the craft vocabulary',
  'Ustawienie': 'Setting',
  'docs/USTAWIENIA.md: Słownik rzemiosła = włączony': 'docs/SETTINGS.md: Craft vocabulary = on',
  'docs/USTAWIENIA.md: Słownik rzemiosła = wyłączony': 'docs/SETTINGS.md: Craft vocabulary = off',
  'Skill': 'Skill',
  'kopia craft-anchors w .claude/skills, poza gitem': 'a copy of craft-anchors in .claude/skills, outside git',
  'kopie craft-anchors zrobione przez RelAI znikają z projektu': 'the craft-anchors copies made by RelAI leave the project',
  'Bez zmian': 'Unchanged',
  'Twój własny skill o tej nazwie, jeśli go masz': 'your own skill of that name, if you have one',
  'Włączyć słownik?': 'Turn the vocabulary on?',
  'Wyłączyć słownik?': 'Turn the vocabulary off?',

  // What it did
  'Przełączam słownik rzemiosła…': 'Switching the craft vocabulary…',
  'nic nie zmieniono': 'nothing was changed',
  'Słownik rzemiosła włączony.': 'Craft vocabulary is on.',
  'Skill będzie widoczny po wpisaniu /reload-skills albo w nowej sesji.': 'The skill appears after you type /reload-skills, or in a new session.',
  'Claude zobaczy skill od następnej wiadomości.': 'Claude sees the skill from your next message on.',
  'Zapisano „włączony”, ale {1} to Twój własny skill i RelAI go nie rusza.': 'Saved as “on”, but {1} is your own skill and RelAI leaves it alone.',
  'Słownik rzemiosła wyłączony. Usunięto: {1}': 'Craft vocabulary is off. Removed: {1}',
  'Słownik rzemiosła wyłączony. Kopii RelAI w projekcie nie było.': 'Craft vocabulary is off. There was no RelAI copy in the project.',
  'W tej sesji skill może jeszcze być na liście. W nowej już go nie będzie.': 'In this session the skill may still be listed. A new one will not have it.',
  'Doszła jedna linia w .worktreeinclude, dla nowych worktree. Czeka na Twój commit.': 'One line was added to .worktreeinclude, for new worktrees. It waits for your commit.',
  'Zniknęła jedna linia z .worktreeinclude. Ta zmiana czeka na Twój commit.': 'One line was removed from .worktreeinclude. The change waits for your commit.',
  'Pliku .worktreeinclude nie udało się zmienić: {1}': 'The file .worktreeinclude could not be changed: {1}',
  'Nie włączono słownika rzemiosła: {1}': 'The craft vocabulary was not turned on: {1}',
  'Nie wyłączono słownika rzemiosła: {1}': 'The craft vocabulary was not turned off: {1}',
});
