// relai-panel: when the costs tab reads again, moved out of register.tsx (USPRAWNIENIA_PANELU E4) without a
// change of behavior. No `$` here (P-023 pkt 10).

import type { PanelView } from '../types'
import { filesOf } from './core/doc-names.mjs'
import { isFileOf } from './core/measure.mjs'
import { MERGE_FILE } from './core/flow.mjs'
import { MUTED_FILE, PRICE_FILE } from './core/pricing.mjs'
import { currentLedger, flush, measuredMark, projectRecords } from './collector'
import { onDisk } from './files'
import { join } from './fmt'
import type { Host } from './host'
import { bump } from './memo'
import { MEASURE_DIR, localDay } from './pane-io'
import { fileKey } from './records-memo'
import { costData } from './tab-data'

// What the costs are made of, as a stamp: this session's records, the other sessions' files, the
// price list, the merges, the muted reminders and the day ("dziś"). While it stands, coming back to
// the tab or a turn that measured nothing reckons nothing. This session's own file is left out: the
// tab writes it when it opens. null: something could not be asked, so it counts as moved.
async function costsStamp(h: Host): Promise<string | null> {
  const dir = join(h.session().cwd, MEASURE_DIR)
  try {
    const id = await h.sessionId()
    const listed = (await h.exists(dir)) ? await h.list(dir) : []
    const files = await h.stamp([PRICE_FILE, MERGE_FILE, MUTED_FILE, ...filesOf('settings')].map((rel) => join(h.session().cwd, rel)))
    if (files === null) return null
    const others = listed.filter((x) => x.kind === 'file' && !isFileOf(x.name, id)).map(fileKey)
    return [id, ...measuredMark(id), localDay(await h.now()), files, ...others].join('|')
  } catch {
    return null
  }
}

let costsSeen: string | null = null // the stamp the costs in memory were read at
// Something happened that may have moved them: looked into when the costs are next drawn, so a turn
// that ends with the tab closed asks for nothing
let areCostsDoubted = false
export const doubtCosts = () => { areCostsDoubted = true }

export async function readCosts(h: Host) {
  // Asked before the read: what moves meanwhile makes the next look read again. This session's
  // records come in first, or their arrival would read as a move
  await flush(h)
  await currentLedger(h)
  const stamp = await costsStamp(h)
  // A file that is there and would not open leaves the sums short, and its time does not tell: with
  // no stamp the next look reads again
  let isShort = false
  const onUnread = () => { isShort = true }
  const data = await costData({
    ...h,
    read: async (path) => {
      const file = await onDisk(h, path)
      if (file.kind === 'unreadable') onUnread()
      return file.kind === 'text' ? file.text : null
    },
    records: (prices) => projectRecords(h, prices, onUnread),
  })
  costsSeen = isShort ? null : stamp
  return data
}

// The costs read again only if what they are made of moved. One look at a time: a second drawing
// waits for the first one's answer, never goes on with the old costs meanwhile
let settled: Promise<void> = Promise.resolve()

export function settleCosts(h: Host): Promise<void> {
  if (areCostsDoubted) {
    areCostsDoubted = false
    settled = settled.then(async () => {
      const now = await costsStamp(h)
      if (now === null || now !== costsSeen) bump('costs')
    })
  }
  return settled
}

// A tab the person opens shows the project as it is now; the costs, the dearest to reckon, are
// asked first whether anything moved
export function freshen(tab: PanelView) {
  if (tab === 'help') return bump('craft')
  if (tab === 'costs') {
    doubtCosts()
    return bump('limits', 'savings')
  }
  if (tab === 'now') return bump('now', 'figures')
  if (tab === 'commands') return bump('now', 'limits')
  bump(tab)
}
