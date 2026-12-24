// relai-panel: what the cache keeper's settings are now, for its form (USPRAWNIENIA_PANELU E5, U22: "ustawienie w
// ciemno"). The keeper keeps them as the plugin's options in Claude Code's own config, and the limit thresholds in
// USTAWIENIA.md; both are read, never written here. A value that cannot be read is left out, never guessed.

import { translator } from './core/lang.mjs'
import { SOURCE_WORDS } from './core/limit-threshold.mjs'
import { EN } from './core/words-limits.mjs'
import { tokens } from './fmt'
import type { LimitRows } from './cost-limits'

export const KEEPER = 'relai-cache-keeper'
const tr = translator(EN)

/** A row of the engine's config list. */
export type ConfigRow = { key: string, value: unknown }

/** The keeper's own options by name; another plugin's row, whatever it holds, goes no further than here. */
export function keeperOptions(rows: readonly ConfigRow[]): Readonly<Record<string, unknown>> {
  const own = rows.filter((r) => r.key.startsWith(`${KEEPER}.`) || r.key.startsWith(`${KEEPER}@`))
  return Object.fromEntries(own.map((r) => [r.key.slice(r.key.lastIndexOf('.') + 1), r.value]))
}

const onOff = (v: unknown) => (typeof v === 'boolean' ? (v ? tr`włączone` : tr`wyłączone`) : '')
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0

/** The setting chosen in the form, as it stands now; '' when it is not known. */
export function keeperNow(setting: string, o: Readonly<Record<string, unknown>>, limits: LimitRows | null): string {
  const limit = (w: 'five' | 'week') => (limits ? tr`${limits[w].value} % (${tr(SOURCE_WORDS[limits[w].source] ?? limits[w].source)})` : '')
  switch (setting) {
    case 'ttl': return o.ttlMin === 0 ? tr`mod mierzy sam` : isCount(o.ttlMin) ? tr`${o.ttlMin} minut` : ''
    case 'straznik': return onOff(o.guard)
    case 'prog': return isCount(o.bigTokens) ? tr`${tokens(o.bigTokens)} tokenów` : ''
    case 'alerty': return onOff(o.alerts)
    case 'progi': return typeof o.warnMin === 'string' ? `${o.warnMin.split(',').join(tr` i `)} min` : ''
    case 'limit-warn': return limit('five')
    case 'limit-warn-week': return limit('week')
    case 'zwrot': return isCount(o.paybackTurns) ? String(o.paybackTurns) : ''
    default: return ''
  }
}
