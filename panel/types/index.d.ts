// relai-panel: the values its pane draws from, held by the host in $.state for the session.

// Shapes of core/panel/decisions.mjs, written out: the contract must be self-contained (no import)
export type PanelFact = { label: string, value: string, tone?: 'ok' | 'warn' }
export type PanelAction = { kind: 'clear' } | { kind: 'command', command: string, args: string } | { kind: 'submit', text: string }
  | { kind: 'write', path: string, text: string, expected?: string }
/** The stage a card starts, as it stood when the card was made (USPRAWNIENIA_PANELU E1). */
export type PanelStageRef = { topic: string, stage: string, statusPath: string, status: string, isActive: boolean }
/** What the strip under the tabs says (USPRAWNIENIA_PANELU E4): its kind decides the sign, never its
 * words. 'work' stands until the result takes its place. next: what to do now; session: the app's
 * session "Otwórz obok" brings beside this one. */
export type PanelSaid = { text: string, kind: 'work' | 'ok' | 'info' | 'error', next?: string, session?: string }
export type PanelCard = { id: string, title: string, facts: PanelFact[], question: string,
  second: { question: string, facts: PanelFact[] } | null, actions: PanelAction[], state: 'open' | 'second' | 'confirmed' | 'cancelled',
  /** E6: the page the first "Tak" reads to build the second step (only the Anthropic pricing page); null for any other card. */
  fetch: string | null, start?: PanelStageRef,
  /** The models without a price the price-list card named and that list's date: what its "Nie" mutes. */
  asks?: { models: string[], date: string } }
export type PanelCleanChoices = { groups: { id: string, name: string, bytes: number, count: number, question: string, isPicked: boolean }[],
  kept: { path: string, reason: string }[], error: string }
export type PanelCrewDraft = { run: string, tasks: { id: string, title: string, files: string[], dependsOn: string[], role: string, runtime: string, model: string, raw?: Record<string, unknown> }[],
  isEditable: boolean, reason: string,
  /** The text of zadania.json the draft was made from: the write goes only over that very text. */
  source: string }

/** Which tab of the pane shows (brief v2, AUDYT_MODOW Z2): "Teraz", the first since USPRAWNIENIA_PANELU
 * E5, the command forms, the costs,
 * the documents, the map, and "Pomoc" — the cheat sheet and the session phrases in one tab. A value
 * kept from before Z2 ('sheet', 'phrases') is read as 'help'; 'savings', a tab of its own until
 * USPRAWNIENIA_PANELU E6, opens 'costs' with the savings first. */
export type PanelView = 'now' | 'commands' | 'costs' | 'docs' | 'map' | 'help'

declare module 'claude-code' {
  interface PluginState {
    'relai-panel': {
      view: PanelView
      /** The command whose form is open, without slash or plugin prefix; '' for none. */
      selected: string
      /** Form values keyed "<command>:<field>". */
      values: Record<string, string>
      /** The cheat sheet's search text. */
      query: string
      /** What the person typed into a phrase template, keyed by the phrase. */
      fills: Record<string, string>
      /** The last thing the panel said, in the strip under the tabs, until "Schowaj" or the next action.
       * A line kept by an older panel carries another tag, or none, and reads as nothing said. */
      sent: Shaped<PanelSaid>

      /** The control pressed in the last moment (FLASH_MS): its card flashes; '' for none. */
      pressed: string
      /** Each subagent's crew task, "run/task", keyed by agent id (E4: the collector's tag). */
      agentTasks: Record<string, string>
      /** What the map shows unfolded: "plan:<name>" and "stage:<plan>/<EN>"; a plan absent from it
       * takes its default (the active plan open, the rest folded). Also the documents' groups and
       * the costs' sections, "costs:<section>", folded by default (brief v2 §7). */
      unfolded: Record<string, boolean>
      /** The crew tasks picked on the map to merge or to give a stage, "<run>/<task or group>". */
      picks: string[]
      /** The confirmation card waiting for "Tak" / "Nie" (E5, R4); null when none. */
      confirm: PanelCard | null
      /** The chat a stage starts in from the pane (NOWA_SESJA): 'new' a new desktop session, 'fresh'
       * /clear after "Tak", 'current' this conversation; '' until picked, the surface's default. */
      chat: '' | 'new' | 'fresh' | 'current'
      /** /relai-clean's groups read from the clean report, with what the person picked; null until loaded. */
      cleanList: PanelCleanChoices | null
      /** Crew drafts being edited before the start, keyed by run. A draft of 0.25.0 (no `raw`, no
       * `source`) carries no tag and reads as absent: it would lose the fields it never kept. */
      drafts: Shaped<Record<string, PanelCrewDraft>>
      /** E6, Aneks D: models whose "bez ceny" reminder the person turned down, keyed by model, with
       * the date of the price list it was turned down under; a new list date shows it again. */
      /** E6, Aneks E: the open document, "<mode chosen for it>@<list it was opened from>|<path>"; up to 0.26.1 the first part was
       * the group it was opened from. '' for none. */
      docPick: string
      /** "Zmiany" or "Podgląd" as last chosen by hand; a document without changes opens on its content. */
      docMode: 'diff' | 'preview'
      /** "changed": the edited documents alone; "all": every group; "auto", until the person chooses: the
       * edited ones when there are any. */
      docFilter: 'auto' | 'changed' | 'all'
      /** Either list as tiles and rows ("tiles"), or as a tree of folders. */
      docLayout: 'tiles' | 'tree'
      /** MODY_OSZCZEDZANIA E2: the filter of "Zaoszczędzone" on "Koszty" — this chat, today, or the whole ledger. */
      savingsFilter: 'chat' | 'today' | 'all'
      /** USPRAWNIENIA_PANELU E6: the list of documents turned to another page, and that page from 0. */
      docList: { key: string, page: number }
      /** AUDYT_MODOW Z3: the page of the open document and of which side of it (a number: the first); back to 0 when another document
       * or the other side of it opens. */
      diffPage: number | { of: 'diff' | 'preview', page: number }
      /** AUDYT_MODOW Z4: the paths the writing tools of the main turn named (subagents' too), with
       * the turn they belong to; only the documents tab reads it. */
      turnChanged: { turn: string, paths: string[] }
      /** USPRAWNIENIA_PANELU E5: who works in the session now, for the scene of "Teraz". */
      live: { isWorking: boolean, agents: { id: string, role: string, hue: number, at: number }[] }
      /** USPRAWNIENIA_PANELU E8: the /relai-stage this session ran last; isSent: its card is answered; ''
       * for a topic or a stage it did not name. */
      stageAsk: { session: string, topic: string, stage: string, isSent: boolean } | null
      /** E8: the files outside git when the session began: only newer ones count as unsaved. */
      repoBase: { session: string, untracked: string[] } | null
      /** E8: the stage pressed on the plan bar, and the stage the session stood at then; '' for none. */
      barStage: { at: string, id: string }
    }
  }
}
