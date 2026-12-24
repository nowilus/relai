// relai-panel: the figures of "Teraz" (USPRAWNIENIA_PANELU E5): what the stage cost in this session, how many documents
// differ from the last commit, the plan limit nearest its end. Only this session's records and git are read, never the
// other sessions' files or the whole shelf: the first tab has to open at once. No `$` here (P-023 pkt 10).

import { digestOf } from './core/digest.mjs'
import { MAX_DEPTH, NUMSTAT_ARGV, UNTRACKED_ARGV, kindOf, parseNumstat, parseUntracked } from './core/documents.mjs'
import { stageCostsOf } from './core/attribution.mjs'
import { pricer } from './core/pricing.mjs'
import { currentLedger } from './collector'
import type { LimitNow } from './cost-limits'
import type { Host } from './host'
import { limitsUsed } from './limits'
import type { Session } from './pane-io'
import { loadPrices, readMerges } from './tab-data'
import { language, translator } from './core/lang.mjs'
import { EN } from './core/words-now.mjs'

const tr = translator(EN)

/** `stageUsd` null: nothing measured on the stage, or no price; `changed` null: git told nothing, `gitError` says why. */
export type Figures = { stageUsd: number | null, changed: number | null, gitError: string }

// A deleted document differs too, but there is nothing to open: the shelf has no such book either
const LIVE_ARGV = NUMSTAT_ARGV.flatMap((a) => (a === '--numstat' ? [a, '--diff-filter=d'] : [a]))
const isOnShelf = (path: string) => kindOf(path) !== null && path.split('/').length - 1 <= MAX_DEPTH

async function stageUsd(h: Host): Promise<number | null> {
  const { tag } = h.session().work
  if (!tag) return null
  const [prices, ledger, merges] = await Promise.all([loadPrices(h), currentLedger(h), readMerges(h)])
  const { rows } = stageCostsOf([digestOf(ledger.records, pricer(prices.lists))], merges)
  return rows.find((r) => r.tag === tag)?.group.usd ?? null
}

async function changedDocs(h: Host): Promise<Pick<Figures, 'changed' | 'gitError'>> {
  const [counts, untracked] = await Promise.all([h.git(LIVE_ARGV), h.git(UNTRACKED_ARGV)])
  const gitError = counts.error || untracked.error
  if (gitError) return { changed: null, gitError }
  const paths = new Set([...parseNumstat(counts.text).keys(), ...parseUntracked(untracked.text)])
  return { changed: [...paths].filter(isOnShelf).length, gitError: '' }
}

/** A cost that cannot be read leaves its line out; the pane's Koszty say what is wrong with the file. */
export async function nowFigures(h: Host): Promise<Figures> {
  const [usd, docs] = await Promise.all([stageUsd(h).catch(() => null), changedDocs(h)])
  return { stageUsd: usd, ...docs }
}

export type NearLimit = { name: string, left: number, resetsAt: number | null }

/**
 * The window with the least left; null when the engine reported none (no subscription, or no answer yet). A window whose
 * hour has passed started anew, and its new use is known with the next answer: until then it is left out.
 */
export function nearestLimit(limits: Session['rateLimits'], now: number): NearLimit | null {
  const used = limitsUsed(limits)
  const at = (kind: string) => {
    const t = Date.parse(limits.find((l) => l.kind === kind)?.resetsAt ?? '')
    return Number.isFinite(t) ? t : null
  }
  const all = [
    ...(used.five === null ? [] : [{ name: tr`Limit 5 godzin`, left: Math.max(0, 100 - used.five), resetsAt: at('five_hour') }]),
    ...(used.week === null ? [] : [{ name: tr`Limit tygodnia`, left: Math.max(0, 100 - used.week), resetsAt: at('seven_day') }]),
  ]
  return all.filter((x) => x.resetsAt === null || x.resetsAt > now).reduce<NearLimit | null>((least, x) => (least === null || x.left < least.left ? x : least), null)
}

/** Both windows for "Koszty": the use and when it starts anew; the use of a window whose hour has passed is not known. */
export function limitsNow(limits: Session['rateLimits'], now: number): LimitNow {
  const used = limitsUsed(limits)
  const one = (kind: string, percent: number | null) => {
    const at = Date.parse(limits.find((l) => l.kind === kind)?.resetsAt ?? '')
    return Number.isFinite(at) && at <= now ? { used: null, resets: '' } : { used: percent, resets: resetWords(Number.isFinite(at) ? at : null, now) }
  }
  return { five: one('five_hour', used.five), week: one('seven_day', used.week) }
}

const two = (n: number) => String(n).padStart(2, '0')

/** When a limit starts anew: the hour today, the day and the hour later on (an English project has its dates as the
 *  documents write them); '' when it is not known or has passed. */
export function resetWords(at: number | null, now: number): string {
  if (at === null || at <= now) return ''
  const [d, today] = [new Date(at), new Date(now)]
  const hour = `${two(d.getHours())}:${two(d.getMinutes())}`
  const day = language() === 'en' ? `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}` : `${two(d.getDate())}.${two(d.getMonth() + 1)}`
  return d.toDateString() === today.toDateString() ? tr`odnowi się o ${hour}` : tr`odnowi się ${day} o ${hour}`
}
