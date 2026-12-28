// relai-panel: the tabs' data in memory (AUDYT_MODOW Z3), moved out of register.tsx in Z6 without
// a change of behavior. No `$` here (P-023 pkt 10): register.tsx passes the loads as closures.
//
// A tab's data is read when the tab opens, after a turn and after the pane writes a file, and kept
// here; drawing reads the memory. A slot answers while its key (the session's id, the slot's epoch,
// what it depends on) is the same, so a press that only redraws — a filter, a fold, the end of a
// flash — reads no file and starts no process.
// Each slot has an epoch of its own (USPRAWNIENIA_PANELU E2): what moved one tab's data leaves the
// others' as they are, so a press on "Dokumenty" never reckons the costs again.
// Module memory: a reload starts it over and the first drawing reads again.

export type TabSlot = 'now' | 'figures' | 'costs' | 'map' | 'savings' | 'context' | 'docs' | 'limits' | 'craft'
const START: Readonly<Record<TabSlot, number>> = { now: 0, figures: 0, costs: 0, map: 0, savings: 0, context: 0, docs: 0, limits: 0, craft: 0 }
let epochs = START // replaced, never mutated in place

// The named slots read again at their next drawing; none named: every one
export function bump(...slots: TabSlot[]): void {
  const moved = slots.length ? slots : (Object.keys(START) as TabSlot[])
  epochs = { ...epochs, ...Object.fromEntries(moved.map((s) => [s, epochs[s] + 1])) }
}
export const epochOf = (slot: TabSlot): number => epochs[slot]

type Slot = { key: string, value: Promise<unknown> }
let memo: Record<string, Slot> = {} // replaced, never mutated in place

// A new session reads everything again
export function forget() { memo = {} }

export function remember<T>(slot: string, key: string, load: () => Promise<T>): Promise<T> {
  const hit = memo[slot]
  if (hit && hit.key === key) return hit.value as Promise<T>
  const value = load()
  memo = { ...memo, [slot]: { key, value } }
  // A failed read is not kept: the next drawing tries again
  value.catch(() => { if (memo[slot]?.value === value) memo = Object.fromEntries(Object.entries(memo).filter(([k]) => k !== slot)) })
  return value
}
