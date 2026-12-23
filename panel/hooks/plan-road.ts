// relai-panel: which stages the plan bar's road shows and what stands beside it (USPRAWNIENIA_PANELU E8, Aneks C). The
// bar is as low as one row of the road at any width: it spends the window's width, never its height (Łukasz, 2026-12-23:
// „fajnie jak będzie właśnie taki niski i na pełną szerokość będziemy wykorzystywać przestrzeń”). Of a plan too long for
// its place the road shows the stages round the one looked at, its hidden ends counted on a tile each. Pure, so one test
// walks every length and width.

import type { StageState, StageTile } from './core/stageart.mjs'

const isPassed = (s: StageState | undefined) => s === 'done' || s === 'skipped'
const isReached = (s: StageState | undefined) => isPassed(s) || s === 'now' || s === 'ready'

type Room = { least: number, most: number }
/** Cells: one stage of the road; the block about the stage, the one of the next step, and both in one; a gap. `few`: the
 *  tiles a road needs to be worth its place beside the words. */
export type BarSize = { tile: number, gap: number, few: number, stage: Room, step: Room, both: number }
/** `apart`: road, stage and step side by side; `beside`: the road and one block; `under`: the block below the road. */
export type BarPlace = { kind: 'apart' | 'beside' | 'under', tiles: number, road: number, stage: number, step: number }

const tilesWide = (tiles: number, z: BarSize) => Math.ceil(tiles * z.tile)

/** Where the road and the words stand in `whole` cells. */
export function placeBar(stages: number, whole: number, z: BarSize): BarPlace {
  const road = tilesWide(stages, z)
  const extra = whole - road - z.gap - z.stage.least - z.gap - z.step.least
  if (extra >= 0) {
    // The step may take all the slack: the stage has its least, and gets back what the step leaves free (plan-bar.tsx)
    const step = Math.min(z.step.most, z.step.least + extra)
    return { kind: 'apart', tiles: stages, road, stage: Math.min(z.stage.most, whole - road - 2 * z.gap - step), step }
  }
  const tiles = Math.min(stages, Math.floor((whole - z.gap - z.both) / z.tile))
  if (tiles >= Math.min(stages, z.few)) return { kind: 'beside', tiles, road: tilesWide(tiles, z), stage: whole - z.gap - tilesWide(tiles, z), step: 0 }
  return placeUnder(stages, whole, z)
}

/** The words under the road, each with the whole width. */
export const placeUnder = (stages: number, whole: number, z: BarSize): BarPlace =>
  ({ kind: 'under', tiles: Math.min(stages, Math.floor(whole / z.tile)), road: whole, stage: whole, step: 0 })

/** A tile and what a press on it chooses: its stage, or the nearest one out of sight. */
export type RoadTile = StageTile & { key: string, picks: string }

/** `current` is the stage the session is at: the road stands round it, and a chosen stage out of sight is on a page
 *  beside that one, so a press on a stage does not move the others under the pointer. Without a current stage it stands
 *  round the first one still to do, or at the plan's end. */
export function roadTiles(stages: readonly { id: string, state: StageState }[], chosenId: string, currentId: string, tiles: number): RoadTile[] {
  const n = stages.length
  const room = Math.max(4, tiles)
  const indexOf = (id: string) => stages.findIndex((s) => s.id === id)
  // The window: a tile at each cut end tells how many stand behind it, so those two show no stage
  const place = (start: number) => { const from = Math.min(Math.max(0, start), Math.max(0, n - room)); return { from, to: Math.min(n, from + room) } }
  const seen = (w: { from: number, to: number }) => ({ first: w.from > 0 ? w.from + 1 : 0, end: w.to < n ? w.to - 1 : n })
  const chosen = indexOf(chosenId)
  const toDo = stages.findIndex((s) => !isPassed(s.state))
  const middle = indexOf(currentId) >= 0 ? indexOf(currentId) : toDo >= 0 ? toDo : n - 1
  let shownAt = place(middle - Math.floor(room / 2))
  while (chosen >= 0 && chosen < seen(shownAt).first) shownAt = place(shownAt.from + 2 - room)
  while (chosen >= 0 && chosen >= seen(shownAt).end) shownAt = place(shownAt.to - 2)
  const { from, to } = shownAt
  // One hidden stage would cost the tile that counts it: the ends hide two or none
  const before = from > 0 ? from + 1 : 0
  const after = to < n ? n - to + 1 : 0
  const first = before ? from + 1 : from
  const last = after ? to - 1 : to
  const walked = (i: number) => (isPassed(stages[i]?.state) && isReached(stages[i + 1]?.state) ? 'walked' as const : 'bare' as const)

  const shown: RoadTile[] = []
  if (before) {
    const hidden = stages.slice(0, before)
    shown.push({ key: 'before', picks: hidden.at(-1)!.id, id: '', at: before - 1, count: before, isChosen: false, isLast: false,
      state: hidden.every((s) => isPassed(s.state)) ? 'done' : 'wait', way: { in: 'none', out: walked(before - 1) } })
  }
  for (let i = first; i < last; i += 1) {
    const s = stages[i]!
    shown.push({ key: s.id, picks: s.id, id: s.id, at: i, state: s.state, isChosen: s.id === chosenId, isLast: i === n - 1,
      way: { in: i === 0 ? 'none' : walked(i - 1), out: i === n - 1 ? 'none' : walked(i) } })
  }
  if (after) {
    const hidden = stages.slice(last)
    shown.push({ key: 'after', picks: hidden[0]!.id, id: '', at: last, count: after, isChosen: false, isLast: false,
      state: hidden.every((s) => isPassed(s.state)) ? 'done' : 'wait', way: { in: walked(last - 1), out: 'none' } })
  }
  return shown
}
