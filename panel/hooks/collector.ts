// relai-panel: the collector of the measurements, moved out of register.tsx (USPRAWNIENIA_PANELU E4) without a
// change of behavior. No `$` here (P-023 pkt 10): it reads and writes through the closures of Host (./host.ts).

import { fileName, isFileOf, mergeRecords, parseRecords, serializeRecords } from './core/measure.mjs'
import type { MeasureRecord } from './core/measure.mjs'
import { pricer } from './core/pricing.mjs'
import { digestOf } from './core/digest.mjs'
import { translator } from './core/lang.mjs'
import { EN } from './core/words-pane-acts.mjs'
import type { Digest } from './core/digest.mjs'
import type { Prices } from './data'
import { UNREADABLE, onDisk } from './files'
import type { OnDisk } from './files'
import { join } from './fmt'
import type { Host } from './host'
import { MEASURE_DIR } from './pane-io'
import type { Ledger } from './pane-io'
import { othersFrom } from './records-memo'

const tr = translator(EN)

// ---------- the collector ----------
// Every model request of a RelAI session, main loop and subagents (turn.step) and each
// compaction's own request (session.compact, which no step carries: relai-probe-e3, 2026-10-08),
// goes to .claude/relai/pomiary/<date>-<session>.jsonl, a file per session (plan, section 8).
// $.fs has no append: the session's records are held here and the file is written whole, by
// one writer, in order. The session id is asked at each write: /clear changes it within the
// process and raises no session.start (probe). A reload or a resume reads the file back first.

let ledger: Ledger | null = null // replaced, never mutated in place
let writes: Promise<void> = Promise.resolve()

// The session's file: the one it has, else a name of today; null when the folder cannot be listed
async function ledgerName(h: Host, session: string): Promise<string | null> {
  const dir = join(h.session().cwd, MEASURE_DIR)
  try {
    const entries = (await h.exists(dir)) ? await h.list(dir) : []
    return entries.find((x) => x.kind === 'file' && isFileOf(x.name, session))?.name ?? fileName(new Date(await h.now()), session)
  } catch {
    return null
  }
}

async function ledgerFor(h: Host, session: string): Promise<Ledger> {
  if (ledger && ledger.session === session) return ledger
  const found = await ledgerName(h, session)
  const name = found ?? fileName(new Date(await h.now()), session)
  const path = join(join(h.session().cwd, MEASURE_DIR), name)
  const file: OnDisk = found === null ? { kind: 'unreadable' } : await onDisk(h, path)
  const read = parseRecords(file.kind === 'text' ? file.text : null)
  const isUnread = file.kind === 'unreadable'
  if (isUnread) writeError = `${name}: ${tr(UNREADABLE)}`
  ledger = { session, path, name, records: read.records, bad: read.bad, isUnread }
  return ledger
}

// Z4: the records are kept here and the file written at the end of a turn, after a compaction and
// FLUSH_MS after a record nothing wrote yet — never at each request. A reload mid-turn loses at most
// those last seconds. A write that fails is said in the costs tab and tried again at the next flush.
const FLUSH_MS = 5_000
let isDirty = false
let isFlushQueued = false
let writeError = ''
/** Why the file could not be read or written, for the costs tab; '' when it was. */
export const writeErrorNow = (): string => writeError

// A session left by /clear whose file could not be written yet: kept until a write succeeds
let unwritten: Ledger[] = []

// The file as it stands with this window's records added: the same session open in another window
// writes to the same file, so what it added since is taken in, never written over (C1-5). A record
// both hold is the file's: its stage is set once, when it is made, and one that differs there was
// corrected by hand (AUDYT_MODOW Z12c: a session's history moved to the work it really was).
// A file that is there and will not open stops the write: the next flush tries again.
async function mergedWithDisk(h: Host, given: Ledger): Promise<Ledger> {
  const name = given.isUnread ? await ledgerName(h, given.session) : given.name
  if (name === null) throw new Error(tr(UNREADABLE))
  const path = given.isUnread ? join(join(h.session().cwd, MEASURE_DIR), name) : given.path
  const file = await onDisk(h, path)
  if (file.kind === 'unreadable') throw new Error(tr(UNREADABLE))
  if (file.kind === 'absent') return { ...given, name, path, isUnread: false }
  const disk = parseRecords(file.text)
  return {
    ...given, name, path, isUnread: false,
    records: mergeRecords(disk.records, given.records), bad: [...disk.bad, ...given.bad.filter((x) => !disk.bad.includes(x))],
  }
}

async function writeOne(h: Host, given: Ledger): Promise<boolean> {
  try {
    const l = await mergedWithDisk(h, given)
    if (ledger === given) ledger = l
    await h.write(l.path, serializeRecords(l.records, l.bad))
    return true
  } catch (err) {
    writeError = `${given.name}: ${err instanceof Error ? err.message : String(err)}`
    return false
  }
}

async function writeLedger(h: Host) {
  const left: Ledger[] = []
  for (const l of unwritten) if (!(await writeOne(h, l))) left.push(l)
  unwritten = left
  // A history not read yet is asked for again even with nothing new to write
  if (ledger && (isDirty || ledger.isUnread) && (await writeOne(h, ledger))) isDirty = false
  if (!unwritten.length && !isDirty && !ledger?.isUnread) writeError = ''
}

export function flush(h: Host): Promise<void> {
  writes = writes.then(() => writeLedger(h)).catch(() => undefined)
  return writes
}

// The open session's ledger, the one place where it changes hands, and only within `writes`: /clear
// changed the session, so the old one's records go to their own file first, or wait in `unwritten`;
// a session come back to takes its waiting records along.
async function switchTo(h: Host, session: string): Promise<Ledger> {
  if (ledger && ledger.session !== session) {
    await writeLedger(h)
    if (isDirty) unwritten = [...unwritten, ledger]
    isDirty = false
    const waiting = unwritten.find((l) => l.session === session)
    if (waiting) {
      unwritten = unwritten.filter((l) => l !== waiting)
      ledger = waiting
      isDirty = true
    }
  }
  return ledgerFor(h, session)
}

// The same for a tab that only reads: after what is being written, never beside it
export function currentLedger(h: Host): Promise<Ledger> {
  const asked = writes.then(async () => switchTo(h, await h.sessionId().catch(() => h.session().id)))
  writes = asked.then(() => undefined, () => undefined)
  return asked
}

let collected = 0 // the requests handed to the collector, counted before they reach the ledger

/** What a session has measured so far, for the costs' stamp. */
export const measuredMark = (id: string): (number | string)[] => [collected, ledger?.session === id ? ledger.records.length : 0, writeError]

export function collect(h: Host, make: (session: string) => MeasureRecord): Promise<void> {
  collected += 1
  writes = writes.then(async () => {
    const session = await h.sessionId()
    const current = await switchTo(h, session)
    const records = mergeRecords(current.records, [make(session)])
    if (records.length === current.records.length) return
    ledger = { ...current, records }
    isDirty = true
  }).catch(() => undefined)
  if (!isFlushQueued) {
    h.after(FLUSH_MS, () => { isFlushQueued = false; void flush(h) })
    isFlushQueued = true
  }
  return writes
}

// This session's records from the collector's memory, every other session's read back from its file
// A tab that reads the measurements opened: the session's file is written first, so the file holds
// what the tab shows
export async function projectRecords(h: Host, prices: Prices, onUnread: () => void = () => {}): Promise<{ current: Ledger, others: Digest[] }> {
  await flush(h)
  const current = await currentLedger(h)
  if (current.isUnread) onUnread()
  const dir = join(h.session().cwd, MEASURE_DIR)
  const entries = (await h.exists(dir).catch(() => false)) ? await h.list(dir).catch(() => []) : []
  const others = entries.filter((x) => x.kind === 'file' && x.name.endsWith('.jsonl') && x.name !== current.name)
  // A closed session's sums from memory while its file's name, size and time stand (audit F2)
  const price = pricer(prices.lists)
  return { current, others: await othersFrom(others, prices.key, async (name) => {
    const text = await h.read(join(dir, name))
    if (text === null) onUnread()
    return text === null ? null : digestOf(parseRecords(text).records, price)
  }) }
}
