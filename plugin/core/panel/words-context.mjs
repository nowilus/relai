// RelAI core / panel: words-context — the English words of what fills the conversation: context-use.mjs and pane-context.tsx (lang.mjs says how a pair works).

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  // The rows of the breakdown
  'Rozmowa': 'Conversation',
  'Instrukcje Claude Code': 'Claude Code instructions',
  'Opisy narzędzi': 'Tool descriptions',
  'Narzędzia z dołączonych usług': 'Tools from connected services',
  'Instrukcje dołączonych usług': 'Instructions from connected services',
  'Opisy agentów': 'Agent descriptions',
  'Pliki z zasadami': 'Rules files',
  'Opisy umiejętności': 'Skill descriptions',
  'Pozostałe': 'Other',
  'Twoje wiadomości': 'Your messages',
  'Odpowiedzi Claude': 'Claude’s answers',

  // What a single heavy thing is
  'plik z zasadami': 'rules file',
  'narzędzie: wywołania i wyniki': 'tool: calls and results',
  'narzędzie z dołączonej usługi': 'tool from a connected service',
  'opis agenta': 'agent description',
  'opis umiejętności': 'skill description',
  'w tej rozmowie': 'in this conversation',

  // The section
  'Samo skracanie rozmowy jest wyłączone.': 'Automatic compacting is off.',
  'Claude skróci rozmowę przy najbliższej okazji.': 'Claude will compact the conversation at the next opportunity.',
  'Claude sam skróci rozmowę przy około {1} ({2}).': 'Claude will compact the conversation on its own at about {1} ({2}).',
  'Zajęte około {1} z {2} tokenów.': 'About {1} of {2} tokens used.',
  'około {1} tokenów': 'about {1} tokens',
  '{1} · około {2}': '{1} · about {2}',
  'Najcięższe pozycje w środku': 'Largest items inside',
});
