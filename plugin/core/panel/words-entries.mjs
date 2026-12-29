// RelAI core / panel: words-entries — the English words of the cockpit's section "Wpisy instalacji" ("Install entries"):
// mods/hooks/entries.ts (lang.mjs says how a pair works).

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  'Wpisy instalacji': 'Install entries',
  '{1} bez istniejącego folderu': '{1} without an existing folder',
  'wpis|wpisy|wpisów': 'entry|entries',
  'Posprzątaj': 'Clean up',
  'Tak': 'Yes',
  'Nie': 'No',

  // The card
  'Foldery': 'Folders',
  'i {1} więcej': 'and {1} more',
  'Wersje': 'Versions',
  '{1} — nikt inny ich nie trzyma, Claude Code sam je skasuje': '{1}: nothing else holds them, Claude Code will delete them itself',
  'Plik': 'File',
  '{1}, przed zmianą powstanie kopia': '{1}, copied before the change',
  'Bez zmian': 'Unchanged',
  'istniejące projekty i foldery na odłączonych dyskach': 'existing projects and folders on disconnected drives',
  'Usunąć {1} instalacji?': 'Remove {1}?',

  // After a press
  '✓ Usunięto: {1}. Kopia pliku: {2}': '✓ Removed: {1}. Copy of the file: {2}',
  'Usunięto: {1}. Reszta została: {2}': 'Removed: {1}. The rest stayed: {2}',
  'stan folderów zmienił się od otwarcia karty, otwórz ją ponownie': 'the folders changed after the card was opened, open it again',
  'Nie znaleziono narzędzia w zainstalowanym pluginie relai.': 'The installed relai plugin does not have the tool.',
  'Narzędzie nie zwróciło wyniku (kod {1}).': 'The tool returned no result (exit code {1}).',
  'Narzędzie nie dokończyło pracy: {1}': 'The tool did not finish: {1}',
});
