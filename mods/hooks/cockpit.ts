// relai-mods: the cockpit's own logic — pure, no $ (P-017). Plan RELAI_MODS, E3: the filters and
// the search, the count of changes waiting for a reload, the queue of CLI calls, the locks, and what
// a switch runs and changes. register.tsx draws it; inventory.ts reads the disk.

import { enabledOf, joinPath, toggleArgv } from './inventory'
import type { CliResult, Install, Item, PluginItem, PluginState } from './inventory'

export type Filter = 'all' | 'mod' | 'plugin' | 'hook' | 'off'

/** The filters in the order the pane draws them, with their words (mockup C). */
export const FILTERS: ReadonlyArray<readonly [Filter, string]> = [
  ['all', 'Wszystko'], ['mod', 'Mody'], ['plugin', 'Pluginy'], ['hook', 'Hooki'], ['off', 'Wyłączone'],
]

export const isFilter = (v: string): v is Filter => FILTERS.some(([f]) => f === v)

/**
 * One row's address in the tree and in $.state: unique across the list. A plugin's is its install
 * (id, scope, project), never its kind, which comes from files that may change between a draw and a
 * press; a hook's carries its matcher, as one script may run under two.
 */
export function itemKey(i: Item): string {
  return i.kind === 'hook' ? `hook-${i.event}-${i.matcher}-${i.script}-${i.command}` : `plugin-${i.id}-${i.scope}-${i.projectPath}`
}

/** A plugin reads as on only with true in its scope's file; no key reads as off (E1, P-052). */
export const isOn = (p: Pick<PluginItem, 'state'>): boolean => p.state === 'on'

const nameOf = (id: string) => id.split('@')[0] ?? id

// Every text a person may look for: id, name, description, events; a hook's event, script, command
function haystack(i: Item): string {
  const parts = i.kind === 'hook'
    ? [i.event, i.script, i.command, i.matcher]
    : [i.id, nameOf(i.id), i.description, ...i.events]
  return parts.join(' ').toLowerCase()
}

/** Whether a row stands under the filter and matches the search (case-insensitive, trimmed). */
export function matches(i: Item, filter: Filter, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (q && !haystack(i).includes(q)) return false
  if (filter === 'all') return true
  if (filter === 'off') return i.kind !== 'hook' && !isOn(i)
  return i.kind === filter
}

export function visible(items: Item[], filter: Filter, query: string): Item[] {
  return items.filter((i) => matches(i, filter, query))
}

// ---------- changes waiting for a reload ----------

/** What this chat loaded: plugin row key → on. */
export type Loaded = Record<string, boolean>

/**
 * The loaded state: the disk as it stood when this chat loaded its plugins — at session.start, and at
 * the plugin.register a /reload-plugins raises for the other mods (register.tsx). Not the engine's merge
 * of $.settings.read(): it follows a CLI write within seconds, no reload needed (live, E3). A plugin
 * of another project never loads in this chat: it has no loaded state and adds nothing to N. Nor
 * does a locked row: no press of the cockpit changes it.
 */
export function snapshotOf(items: Item[], cwd: string): Loaded {
  const out: Loaded = {}
  for (const i of items) {
    if (i.kind === 'hook' || lockOf(i) || (isProjectScope(i) && !isInside(cwd, i.projectPath))) continue
    out[itemKey(i)] = isOn(i)
  }
  return out
}

/**
 * N of the bar: the plugins whose state on disk differs from what this chat loaded — not the
 * presses (plan, section 8). A plugin installed after the snapshot is not counted: there is no
 * loaded state to differ from.
 */
export function pendingCount(items: Item[], loaded: Loaded, scope: ScopeRow | null = null): number {
  const ids = new Set(items.filter((i) => i.kind !== 'hook' && itemKey(i) in loaded && loaded[itemKey(i)] !== isOn(i)).map((i) => (i as PluginItem).id))
  // The row "RelAI w tym projekcie" (ZASIEG_PLUGINU E3): a plugin of the set counts once, whichever side saw it
  for (const p of scope?.plugins ?? []) if (scopeKey(p.id) in loaded && loaded[scopeKey(p.id)] !== p.isOn) ids.add(p.id)
  return ids.size
}

export function pendingText(n: number): string {
  if (n === 1) return '1 zmiana czeka na przeładowanie'
  const d = n % 10
  const t = n % 100
  return `${n} ${d >= 2 && d <= 4 && (t < 12 || t > 14) ? 'zmiany czekają' : 'zmian czeka'} na przeładowanie`
}

// ---------- locks ----------

export const LOCK_WORD = {
  hook: 'tylko podgląd',
  self: 'ten kokpit',
  policy: 'zarządzane przez politykę',
} as const

/** Why a row has a lock instead of a switch; '' when it has a switch. No CLI call behind a lock. */
export function lockOf(i: Item): string {
  if (i.kind === 'hook') return LOCK_WORD.hook
  if (i.isSelf) return LOCK_WORD.self
  if (i.isPolicy) return LOCK_WORD.policy
  if (i.overriddenBy) return `nadpisane w ${i.overriddenBy}`
  return ''
}

/** The lock's word in a row, short; the details give the whole reason of lockOf. */
export function rowLockWord(i: Item): string {
  if (i.kind === 'hook') return LOCK_WORD.hook
  if (i.isSelf) return LOCK_WORD.self
  if (i.isPolicy) return 'polityka'
  return i.overriddenBy ? 'nadpisane' : ''
}

/** The command the person runs to turn the cockpit off; it never turns itself off (section 8). */
export const selfCommand = (id: string): string => `claude plugin disable ${id}`

// ---------- the switch ----------

// Windows paths: `\` or `/`, any case. The session may run in a subfolder of the project (L-0146)
const norm = (p: string) => joinPath(p).toLowerCase()
const isInside = (cwd: string, project: string) => norm(cwd) === norm(project) || norm(cwd).startsWith(`${norm(project)}/`)
const folderName = (path: string) => joinPath(path).split('/').pop() ?? path

const isProjectScope = (p: Pick<PluginItem, 'scope' | 'projectPath'>) =>
  (p.scope === 'project' || p.scope === 'local') && Boolean(p.projectPath)

/** The CLI call of a switch: a project's plugin runs from its own folder (Annex A pt 2). */
export function flipCall(cli: string, p: PluginItem): { argv: string[], cwd?: string } {
  const argv = toggleArgv(cli, p)
  return isProjectScope(p) ? { argv, cwd: joinPath(p.projectPath) } : { argv }
}

/** The row's project label: "projekt" for this folder, "projekt <folder>" for another, '' for none. */
export function projectLabel(p: Pick<PluginItem, 'scope' | 'projectPath'>, cwd: string): string {
  if (!isProjectScope(p)) return ''
  return isInside(cwd, p.projectPath) ? 'projekt' : `projekt ${folderName(p.projectPath)}`
}

/** What a switch changes, for the details: the file, and a warning for a file tracked in this repo (R9). */
export function changeText(p: PluginItem, cwd: string): string[] {
  if (!isProjectScope(p)) return [`Zmieni się ${p.stateFile}.`]
  if (!isInside(cwd, p.projectPath)) return [`Zmieni się plik w projekcie ${folderName(p.projectPath)}: ${p.stateFile}.`]
  return p.scope === 'project'
    ? [`Zmieni się ${p.stateFile}.`, 'To plik śledzony w repo tego projektu.']
    : [`Zmieni się ${p.stateFile}.`]
}

export const switchWord = (state: PluginState): string => (state === 'on' ? 'Wyłącz' : 'Włącz')

/**
 * Whether the disk already holds what a press asked for (E4). A press carries the state the person
 * saw switched (on for "Włącz"), so a change made in another chat between the draw and the press is
 * not undone: the row is skipped, no CLI call.
 */
export const isSettled = (p: Pick<PluginItem, 'state'>, want: boolean): boolean => isOn(p) === want

// ---------- the row "RelAI w tym projekcie" (plan ZASIEG_PLUGINU, E3) ----------

/**
 * The plugins the row switches, as core/process/plugin-scope.js (ZESTAW): only those installed
 * for the user. relai-mods is never among them — it stays on everywhere, as it is what turns
 * RelAI on in a new folder (plan ZASIEG_PLUGINU, section 5).
 */
export const RELAI_SET = ['relai@relai', 'relai-panel@relai', 'relai-progress@relai', 'relai-cache-keeper@relai', 'relai-browser@relai', 'relai-input-router@relai', 'relai-model-router@relai', 'relai-effort@relai', 'relai-research@relai'] as const

/** The line a worktree needs to copy the ignored local settings (P-058 pt 2). */
export const WORKTREE_LINE = '.claude/settings.local.json'

/** The row's key in the queue, the errors and the wants of $.state. */
export const SCOPE_KEY = 'scope-row'

/** A set plugin's key in the loaded snapshot: its effective value in this folder. */
export const scopeKey = (id: string): string => `scope-${id}`

export type ScopeInput = {
  home: string
  /** The session's folder: local settings are read from it, never from a root above (plan, section 8). */
  cwd: string
  installs: Install[]
  userText: string | null
  localText: string | null
  /** What `.git` in the folder is: a folder in a main repo, a file in a worktree, null without git. */
  gitKind: 'dir' | 'file' | 'other' | null
  worktreeText: string | null
}

export type ScopePlugin = {
  id: string
  /** The value in the folder's .claude/settings.local.json; undefined for no key. */
  local: boolean | undefined
  /** Local, without it the user's; no key anywhere reads as off (P-052). */
  isOn: boolean
}

export type ScopeRow = {
  folder: string
  /** The file the CLI writes: <folder>/.claude/settings.local.json. */
  file: string
  plugins: ScopePlugin[]
  /** Every installed plugin of the set holds true here as its own local key. */
  isLocalOn: boolean
  /** On "Włącz" the line goes to .worktreeinclude: a main repo (`.git` a folder) without it. */
  needsWorktreeLine: boolean
}

const hasWorktreeLine = (text: string | null) => (text ?? '').split(/\r?\n/).some((l) => l.trim() === WORKTREE_LINE)

/**
 * The row, or null where it does not stand: the home folder, whose .claude/settings.json is the
 * user's own (plan, section 8), and a machine with no plugin of the set installed.
 */
export function scopeRowOf(s: ScopeInput): ScopeRow | null {
  if (!s.cwd || norm(s.cwd) === norm(s.home)) return null
  const installed = RELAI_SET.filter((id) => s.installs.some((i) => i.id === id && i.scope === 'user'))
  if (!installed.length) return null
  const local = enabledOf(s.localText)
  const user = enabledOf(s.userText)
  const plugins = installed.map((id) => ({ id, local: local[id], isOn: (local[id] ?? user[id]) === true }))
  return {
    folder: joinPath(s.cwd),
    file: joinPath(s.cwd, WORKTREE_LINE),
    plugins,
    isLocalOn: plugins.every((p) => p.local === true),
    needsWorktreeLine: s.gitKind === 'dir' && !hasWorktreeLine(s.worktreeText),
  }
}

/** What a press of the row asks for: on unless every plugin already holds its own local true. */
export const scopeWant = (row: Pick<ScopeRow, 'isLocalOn'>): boolean => !row.isLocalOn

export type ScopeCall = { id: string, argv: string[], cwd: string, want: boolean }

/**
 * The calls of a press, one per plugin not yet holding the wanted value locally, run from the
 * folder (`--scope local` writes the folder it is called from, P-058), then the line for worktrees.
 */
export function scopePlan(cli: string, row: ScopeRow, want: boolean): { calls: ScopeCall[], isWorktreeLine: boolean } {
  const calls = row.plugins
    .filter((p) => p.local !== want)
    .map((p) => ({ id: p.id, argv: [cli, 'plugin', want ? 'enable' : 'disable', p.id, '--scope', 'local'], cwd: row.folder, want }))
  return { calls, isWorktreeLine: want && row.needsWorktreeLine }
}

const ALREADY = /is already (enabled|disabled) at/i

/**
 * A call's outcome. The CLI refuses ("is already enabled at local scope", exit 1) when the value
 * comes from another scope and the folder has no key (P-058 pt 5, Annex A): with the wanted value
 * already in the file that is done, without it the pair — the opposite call, then the wanted one.
 */
export function outcomeOf(r: CliResult, fileValue: boolean | undefined, want: boolean): 'ok' | 'pair' | 'error' {
  if (r.exitCode === 0) return 'ok'
  if (!ALREADY.test(`${r.stderr}${r.stdout}`)) return 'error'
  return fileValue === want ? 'ok' : 'pair'
}

/** The first call of the pair: the opposite of the wanted one, same plugin, same scope. */
export function oppositeArgv(c: ScopeCall): string[] {
  return [...c.argv.slice(0, 2), c.want ? 'disable' : 'enable', ...c.argv.slice(3)]
}

/** The text of .worktreeinclude with the line, its line ends kept; the same text when it has the line. */
export function withWorktreeLine(text: string | null): string {
  if (!text) return `${WORKTREE_LINE}\n`
  if (hasWorktreeLine(text)) return text
  const nl = text.includes('\r\n') ? '\r\n' : '\n'
  return `${text}${text.endsWith('\n') ? '' : nl}${WORKTREE_LINE}${nl}`
}

/** The row's state in a word and a sign (DESIGN.md §5), x/y only toward the whole set. */
export function scopeStateWord(row: ScopeRow): string {
  const on = row.plugins.filter((p) => p.isOn).length
  if (row.isLocalOn) return '✓ włączony w tym projekcie'
  if (on === row.plugins.length) return '● włączony z ustawień globalnych'
  return on === 0 ? '○ wyłączony' : `◐ częściowo: ${on}/${row.plugins.length} włączone`
}

const shortName = (id: string) => id.split('@')[0] ?? id

/** The card's rows: what a "Tak" changes — the file, the plugins, the line — and the question. */
export function scopeFacts(row: ScopeRow, want: boolean): { facts: Array<[string, string]>, question: string } {
  const plan = scopePlan('claude', row, want)
  const facts: Array<[string, string]> = [
    ['Plik', row.file],
    ['Pluginy', plan.calls.length ? plan.calls.map((c) => `${shortName(c.id)} → ${want ? 'true' : 'false'}`).join(', ') : 'bez zmian'],
  ]
  if (plan.isWorktreeLine) facts.push(['Worktree', `dopisze ${WORKTREE_LINE} do .worktreeinclude`])
  facts.push(['Potem', 'przeładowanie pluginów (/reload-plugins) albo nowa sesja'])
  return { facts, question: want ? 'Włączyć RelAI w tym projekcie?' : 'Wyłączyć RelAI w tym projekcie?' }
}

// ---------- the pane's width and its refresh ----------

/**
 * The pane width (bodyColumns) below which a row's tail, switch and arrow go under its name: one
 * decision for the whole pane, as STACK_BELOW in panel/hooks/pane-parts.tsx. Set by narrow.test.ts:
 * the narrowest width at which every row of the machine's data (a hook's "UserPromptSubmit", its lock
 * and the arrow the widest) still gives its name 12 cells — 12.8 at 49, 11.8 at 48 (a cell of 7.5 px).
 */
export const STACK_BELOW = 49

/** How often an open pane reads the disk again, so another chat's switch shows here (plan, section 8; SZACUNEK). */
export const REFRESH_MS = 5_000

// ---------- the queue of CLI calls ----------

/** One CLI call at a time: the running row, then the rows waiting in press order. */
export type Queue = { running: string, waiting: string[] }

export const EMPTY_QUEUE: Queue = { running: '', waiting: [] }

/** A press joins the queue; a press on a row already running or waiting is ignored. */
export function enqueue(q: Queue, key: string): Queue {
  if (q.running === key || q.waiting.includes(key)) return q
  return { running: q.running, waiting: [...q.waiting, key] }
}

/** The next call: the first waiting row runs when none is running. */
export function startNext(q: Queue): { queue: Queue, key: string } {
  if (q.running || !q.waiting.length) return { queue: q, key: '' }
  const [key, ...rest] = q.waiting
  return { queue: { running: key ?? '', waiting: rest }, key: key ?? '' }
}

export function finish(q: Queue, key: string): Queue {
  return q.running === key ? { running: '', waiting: q.waiting } : q
}

export const isQueued = (q: Queue, key: string): boolean => q.running === key || q.waiting.includes(key)

// ---------- the budget of the tree (P-023 pkt 7) ----------

// The same weight as panel/hooks/pane-parts.tsx (the mod cannot import it, P-017): every element 1,
// a drawing with markup 4 more; past DRAW_LIMIT the desktop draws nothing (probe 2026-10-15)
export const DRAW_LIMIT = 1_200
const SVG_WEIGHT = 4
const HOLLOW_MOST = 200

export function treeWeight(node: unknown): number {
  if (Array.isArray(node)) return node.reduce((sum: number, n) => sum + treeWeight(n), 0)
  if (!node || typeof node !== 'object' || !('type' in node)) return 0
  const n = node as { type: string, props?: { source?: unknown }, children?: unknown[] }
  const own = n.type === 'Svg' && String(n.props?.source ?? '').length > HOLLOW_MOST ? 1 + SVG_WEIGHT : 1
  return own + treeWeight(n.children ?? [])
}

/**
 * Rows the drawn cockpit holds at once (NOWY_WYGLAD E4): a drawn row takes about 4 000 characters of the 280 000. This
 * machine had 132 rows on 2026-12-24, as every project with RelAI switched on adds its own; a longer list turns pages.
 */
export const ROWS_DRAWN = 30
export type Page = { from: number, to: number, page: number, last: number }

/** The rows of one group that stand now: all of a short list, else a share of ROWS_DRAWN; a page past the end is the last one. */
export function pageOf(count: number, total: number, groups: number, page: number): Page {
  const size = total <= ROWS_DRAWN ? Math.max(1, count) : Math.floor(ROWS_DRAWN / Math.max(1, groups))
  const last = Math.max(0, Math.ceil(count / size) - 1)
  const at = Math.min(Math.max(0, page), last)
  return { from: at * size, to: Math.min(count, (at + 1) * size), page: at, last }
}

/** The tree's second budget: characters of all of it (DESIGN.md 9), counted on what the engine gets. */
export const TREE_CHARS = 280_000
export const isLight = (tree: unknown): boolean => treeWeight(tree) <= DRAW_LIMIT && JSON.stringify(tree).length <= TREE_CHARS

/** The terminal's switch glyph; on the desktop it stands in a row past the budget (R7). */
export const glyphOf = (state: PluginState): string => (state === 'on' ? '●━━' : '━━○')
