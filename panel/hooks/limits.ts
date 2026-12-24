// relai-panel: the plan-limit thresholds and the savings ledger, moved out of register.tsx
// (USPRAWNIENIA_PANELU E4) without a change of behavior. No `$` here (P-023 pkt 10).

import { translator } from './core/lang.mjs'
import { globalPaths, projectPaths, sessionPath, thresholdsOf } from './core/limit-threshold.mjs'
import { LEDGER_DIR, parse as parseSavings } from './core/savings-ledger.mjs'
import { EN } from './core/words-limits.mjs'
import { join } from './fmt'
import type { Host } from './host'
import { bump } from './memo'
import type { LimitRows, LimitWindow } from './cost-limits'
import { localDay } from './pane-io'
import type { Session } from './pane-io'
import { failure } from './pane-parts'
import type { SavingsData } from './pane-savings'
import { loadPrices } from './tab-data'

const tr = translator(EN)

// ---------- the plan-limit thresholds (LIMIT_CHECKPOINT E4, Aneks B) ----------
// The Koszty tab shows both thresholds as relai-cache-keeper reads them (the same core reader) and
// changes them through the keeper's own command: its cards ask the number and the scope, and the
// keeper writes the files. A command another plugin registered runs through its hook (P-022 pkt 1).

const LIMIT_ARGS: Readonly<Record<LimitWindow, string>> = { five: 'limit-warn', week: 'limit-warn-week' }
const LIMIT_WATCH_MS = 2000 // after "Zmień", how often the tab looks whether a threshold file moved
const LIMIT_WATCH_FOR_MS = 3 * 60_000 // and for how long: the person answers two cards

async function limitFiles(h: Host): Promise<string[]> {
  const sessionFile = sessionPath(h.session().cwd, await h.sessionId().catch(() => ''))
  return [...(sessionFile ? [sessionFile] : []), ...projectPaths(h.session().cwd), ...globalPaths(await h.home())]
}

// Read when the tab opens (Z3: a redraw reads no file); after "Zmień" the watch below moves the
// memory on. A failed read rejects, so the memory keeps no failure and the next opening reads again.
export async function limitRows(h: Host): Promise<LimitRows> {
  const where = { root: h.session().cwd, home: await h.home(), sessionId: await h.sessionId().catch(() => '') }
  return thresholdsOf({ read: (path: string) => h.read(path) }, where)
}

// What each window has used, as the engine last reported (Aneks E's ruler); null: no figure
const LIMIT_KIND: Readonly<Record<LimitWindow, string>> = { five: 'five_hour', week: 'seven_day' }
export function limitsUsed(limits: Session['rateLimits']): Record<LimitWindow, number | null> {
  const used = (w: LimitWindow) => {
    const p = limits.find((l) => l.kind === LIMIT_KIND[w])?.percentUsed
    return typeof p === 'number' && Number.isFinite(p) ? Math.max(0, Math.round(p)) : null
  }
  return { five: used('five'), week: used('week') }
}

let limitWatch = 0 // the watch after the latest "Zmień"; an older one stops

// The name the keeper's command goes by in this session: its own, else an old alias — and an alias
// only when the list says the keeper registered it, since /cache may be another plugin's (C1-9).
// An empty list tells nothing: then its own name is tried, never an alias.
const KEEPER = 'relai-cache-keeper'
async function keeperCommand(h: Host): Promise<string | null> {
  const list = await h.commands().catch(() => [])
  if (list.length === 0) return KEEPER
  const isKeepers = (c: { plugin?: string }) => c.plugin === KEEPER || c.plugin?.startsWith(KEEPER + '@') === true
  if (list.some((c) => c.name === KEEPER && (c.plugin === undefined || isKeepers(c)))) return KEEPER
  return ['cache', 'ckp-cache'].find((name) => list.some((c) => c.name === name && isKeepers(c))) ?? null
}

// A value button (Aneks E) passes its number: the keeper skips its value card and asks the scope
export async function changeLimit(h: Host, window: LimitWindow, value?: number) {
  const before = await h.stamp(await limitFiles(h))
  const args = value === undefined ? LIMIT_ARGS[window] : `${LIMIT_ARGS[window]} ${value}`
  const command = await keeperCommand(h)
  if (command === null) {
    await h.say(tr`Próg limitu zmienia plugin relai-cache-keeper, a w tej sesji go nie ma. Zainstaluj go albo włącz i otwórz panel ponownie.`, 'error')
    return
  }
  try {
    await h.command({ command, args })
  } catch (err) {
    await h.say(failure(tr`Spróbuj ponownie albo wpisz /${command} ${args} w czacie.`, tr`Nie zmieniono progu limitu`, err), 'error')
    return
  }
  // The cards answer later: redraw the tab once a threshold file has moved
  const started = await h.now()
  const watch = ++limitWatch
  const look = async () => {
    if (watch !== limitWatch) return
    if ((await h.stamp(await limitFiles(h))) !== before) {
      bump('limits') // the tab's memory (Z3) moves on, so the next draw reads the thresholds again
      return h.redraw()
    }
    if ((await h.now()) - started < LIMIT_WATCH_FOR_MS) h.after(LIMIT_WATCH_MS, () => { void look() })
  }
  h.after(LIMIT_WATCH_MS, () => { void look() })
}

// ---------- savings (MODY_OSZCZEDZANIA E2) ----------
// The ledger of the token-saving mods: one file per session and day under ~/.claude (E1). Every
// file is read and parsed together, so a duplicate across files counts once; the BenAI ledger
// (~/.claude/mods-logs/) is never read.
export async function savingsData(h: Host): Promise<SavingsData> {
  const home = await h.home()
  const dir = home ? join(home, `.claude/${LEDGER_DIR}`) : ''
  const names = dir && (await h.exists(dir).catch(() => false))
    ? (await h.list(dir).catch(() => [])).filter((x) => x.kind === 'file' && x.name.endsWith('.jsonl')).map((x) => x.name)
    : []
  const texts = await Promise.all(names.map((n) => h.read(join(dir, n))))
  const { records, bad } = parseSavings(texts.filter((t): t is string => t !== null))
  const prices = await loadPrices(h)
  const today = localDay(await h.now())
  return {
    records, bad, files: names.length, error: home ? prices.error : tr`Nie znam katalogu domowego — rejestru nie da się odczytać.`,
    session: await h.sessionId().catch(() => ''), mainModel: await h.model().catch(() => null),
    lists: prices.lists, isToday: (ts: string) => localDay(Date.parse(ts)) === today,
  }
}
