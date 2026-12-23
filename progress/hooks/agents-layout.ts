// relai-progress: how the open agents' bar stands at a given width (USPRAWNIENIA_PANELU E8, Aneks C). It is one line of
// figures high at any width (Łukasz, 2026-12-23: low and over the whole width): a narrower window shows fewer figures
// and counts the rest, and only where the words no longer fit beside them they go under. Pure and in cells, so one test
// walks every width.

type Rooms = { running: number, done: number, broken: number }
export type OpenLayout = {
  isUnder: boolean // the words of the chosen agent under the figures; else beside them
  room: Rooms // tiles of a section, the "+N" one included
  words: number // cells of the words
  isCut: boolean // no room for whole titles: a section is as wide as its figures
  gap: number
}

/** Cells of one tile with air: a column drew 7.5 px (live 2026-12-23), and a tile short of room wraps a row too early. */
const TILE = 7.6
const GAP = 2
/** The bar's own padding, and the buttons that stand one under the other. */
export const PADDING = 2
export const CONTROLS = 11
/** The words with the objects in one row: the least they take beside the figures (three or four objects), and the most
 *  they are given (all five). */
const WORDS = { least: 42, most: 78 } as const
/** Tiles at most (a figure weighs ~11 K characters of the tree): of a section, and of the bar. */
const MOST: Readonly<Rooms> = { running: 6, done: 6, broken: 3 }
const ALL = 12
const KEYS = ['running', 'done', 'broken'] as const

export const cellsOf = (tiles: number) => Math.ceil(tiles * TILE)

/** A section: how many agents, and how wide its title is in cells. */
export type SectionSize = { count: number, title: number }
type Sizes = Readonly<Record<keyof Rooms, SectionSize>>

/** The cells of the sections side by side; short of room a title is cut to its figures. */
export function sectionsWidth(room: Rooms, size: Sizes, isCut: boolean): number {
  const shown = KEYS.filter((k) => room[k])
  return shown.reduce((sum, k) => sum + Math.max(cellsOf(room[k]), isCut ? 0 : Math.ceil(size[k].title)), 0) + GAP * Math.max(0, shown.length - 1)
}

/** Every section with the fewest tiles that say something, then more of them, those at work first. */
function roomsIn(cells: number, size: Sizes, isCut: boolean): Rooms | null {
  const least = isCut ? 1 : 2 // two: a figure and the rest counted
  let room: Rooms = { running: Math.min(least, size.running.count), done: Math.min(least, size.done.count), broken: Math.min(least, size.broken.count) }
  if (sectionsWidth(room, size, isCut) > cells) return null
  for (const k of KEYS) {
    while (room[k] < Math.min(MOST[k], size[k].count) && room.running + room.done + room.broken < ALL) {
      const next = { ...room, [k]: room[k] + 1 }
      if (sectionsWidth(next, size, isCut) > cells) break
      room = next
    }
  }
  return room
}

export function openLayout(columns: number, size: Sizes): OpenLayout {
  const whole = columns - PADDING
  const beside = whole - CONTROLS - 2 * GAP
  const room = roomsIn(beside - WORDS.least, size, false)
  if (room) return { gap: GAP, isUnder: false, isCut: false, room, words: Math.min(WORDS.most, beside - sectionsWidth(room, size, false)) }
  const under = roomsIn(whole, size, false)
  return { gap: GAP, isUnder: true, isCut: !under, room: under ?? roomsIn(whole, size, true) ?? { running: 0, done: 0, broken: 0 }, words: whole }
}
