// relai-panel: everything the panel's modules may ask of the engine, as closures over `$` that
// register.tsx makes for each hook (hostOf). The engine follows `$` only into functions declared in
// register.tsx and refuses the module otherwise (P-023 pkt 10), so a module that reads, writes or
// sends takes a Host. Types alone: nothing runs here. Split of USPRAWNIENIA_PANELU E4 (R9).

import type { EngineInterface } from 'claude-code'
import type { StageAsk } from './bar-acts'
import type { Card, CardResult, CleanChoices, CrewDraft } from './core/decisions.mjs'
import type { PaneData } from './data'
import type { PaneIo, Session } from './pane-io'
import type { Said } from './pane-parts'

// One value of $.state: read, and changed from the value kept there now
export type Cell<T> = { read: () => Promise<T>, update: (change: (kept: T) => T) => Promise<unknown> }

// Beside the words of a result: what to do next, the session "Otwórz obok" shows
export type SaidMore = Pick<Said, 'next' | 'session'>

export type Host = PaneIo & {
  set: (patch: Partial<Session>) => void // the module's session, replaced and never mutated
  engine: () => string | null // the engine's version, read at session.start
  // the session as the engine has it now: the module's own lags after /clear (P-026)
  sessionId: () => Promise<string>
  model: EngineInterface['session']['model']
  cwd: EngineInterface['session']['cwd']
  repo: EngineInterface['session']['repo']
  // what fills the conversation, as the engine estimates it here, and the person's own point of compaction (context-now.ts)
  context: () => Promise<{ breakdown: unknown, compactPct: string | undefined }>
  // files
  exists: EngineInterface['fs']['exists']
  list: EngineInterface['fs']['list']
  stat: EngineInterface['fs']['stat']
  write: (path: string, text: string) => Promise<unknown>
  writeIf: (path: string, text: string, version: number) => Promise<unknown> // only over that version of the file
  // time and drawing
  after: (ms: number, run: () => void) => void
  redraw: () => void
  // commands, tools, processes
  commands: EngineInterface['command']['list']
  command: EngineInterface['command']['run']
  submit: EngineInterface['prompt']['submit']
  tools: EngineInterface['tool']['list']
  call: EngineInterface['mcp']['call']
  run: (argv: string[], options: { cwd?: string, timeoutMs: number }) => ReturnType<EngineInterface['process']['run']>
  os: () => Promise<string | undefined>
  home: () => Promise<string>
  // the pane
  say: (text: string, kind: Said['kind'], more?: SaidMore) => Promise<void>
  work: (text: string) => Promise<void> // "Pracuję nad tym" in the strip, until something is said
  unsay: () => Promise<unknown>
  cardId: () => Promise<string>
  offer: (r: CardResult) => Promise<unknown>
  paneData: () => Promise<PaneData> // the commands and the cheat sheet, read once
  sent: Cell<Said>
  confirm: Cell<Card | null>
  cleanList: Cell<CleanChoices | null>
  drafts: Cell<Record<string, CrewDraft>>
  stageAsk: Cell<StageAsk | null>
  repoBase: Cell<{ session: string, untracked: string[] } | null>
}
