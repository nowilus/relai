// RelAI core / panel: words-documents — the English words of the shelf of documents: documents.mjs and scene-docs.mjs (lang.mjs says how a pair works).

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  // The groups
  'Rdzeń': 'Core',
  'Wiedza projektu': 'Project knowledge',
  'Plan aktywny': 'Active plan',
  'Pozostałe': 'Other',
  'Inne plany': 'Other plans',
  'Zasoby': 'Resources',
  'Archiwum': 'Archive',

  // The same groups under the shelf, where the room is small
  'Wiedza': 'Knowledge',
  'Plan': 'Plan',
  'Plany': 'Plans',
  'Inne': 'Other',

  'dziś {1}': 'today {1}',
  'wczoraj {1}': 'yesterday {1}',
});
