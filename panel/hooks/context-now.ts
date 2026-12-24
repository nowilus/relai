// relai-panel: what takes the room of this conversation, read for "Kontekst" on "Koszty" (USPRAWNIENIA_PANELU E6): only
// while the tab is open, once a turn, and only as `summary`, which the engine estimates here (`full` asks the API).
// No `$` here (P-023 pkt 10).

import { contextUse } from './core/context-use.mjs'
import type { ContextUse } from './core/context-use.mjs'
import type { Host } from './host'
import { canOf } from './since'

/** Null leaves the section out: an engine without the rows' ids, or an answer that failed (asked again after the turn). */
export async function contextNow(h: Host): Promise<ContextUse | null> {
  if (!canOf(h.engine()).contextRows) return null
  try {
    const { breakdown, compactPct } = await h.context()
    return contextUse(breakdown, compactPct)
  } catch {
    return null
  }
}
