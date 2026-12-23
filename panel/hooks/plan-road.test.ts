import { describe, expect, test } from 'claude-code/testing'
import type { StageState } from './core/stageart.mjs'
import { placeBar, roadTiles, type BarSize } from './plan-road'

// The road of the plan bar at any length and any width (USPRAWNIENIA_PANELU E8, Aneks C)
const plan = (n: number, now: number) => Array.from({ length: n }, (_, i) => ({ id: `E${i + 1}`, state: (i < now ? 'done' : i === now ? 'now' : 'wait') as StageState }))

describe('which stages the road shows', () => {
  test('every length, width and place: one row, the chosen one in sight, nobody lost, the road unbroken', () => {
    const bad: string[] = []
    const check = (is: boolean, what: string) => { if (!is) bad.push(what) }
    for (let n = 1; n <= 64; n += 1) for (const now of new Set([0, 1, Math.floor(n / 2), n - 2, n - 1])) {
      if (now < 0 || now >= n) continue
      for (const room of [4, 5, 7, 8, 12, 16, 30]) for (const looked of new Set([now, 0, Math.floor(n / 3), n - 1])) {
        const at = `${n} stages, at E${now + 1}, looking at E${looked + 1}, room for ${room}`
        const tiles = roadTiles(plan(n, now), `E${looked + 1}`, `E${now + 1}`, room)
        check(tiles.length <= room, `${at}: ${tiles.length} tiles`)
        check(tiles.filter((t) => t.isChosen).map((t) => t.id).join() === `E${looked + 1}`, `${at}: the chosen one out of sight`)
        check(tiles.reduce((sum, t) => sum + (t.count ?? 1), 0) === n, `${at}: a stage lost`)
        check(!tiles.some((t) => t.count === 1), `${at}: a count of one`)
        check(new Set(tiles.map((t) => t.key)).size === tiles.length, `${at}: a key twice`)
        check(tiles[0]!.way.in === 'none' && tiles.at(-1)!.way.out === 'none', `${at}: a road past its end`)
        for (let i = 1; i < tiles.length; i += 1) {
          const [a, b] = [tiles[i - 1]!, tiles[i]!]
          check(a.way.out === b.way.in && a.way.out !== 'none', `${at}: ${a.key} ${a.way.out} | ${b.key} ${b.way.in}`)
          check(b.at === a.at + 1, `${at}: ${a.at} then ${b.at}`) // the drawing joins by the number
        }
      }
    }
    expect(bad.slice(0, 5)).toEqual([])
  })

  test('walked up to the stage in progress, bare from it on; a skipped stage counts as passed', () => {
    const list = [...plan(6, 3)]
    list[1] = { id: 'E2', state: 'skipped' }
    expect(roadTiles(list, 'E4', 'E4', 6).map((t) => t.way.out)).toEqual(['walked', 'walked', 'walked', 'bare', 'bare', 'none'])
  })

  test('a long plan: the ends out of sight are counted, a press on them goes to the nearest hidden stage', () => {
    const tiles = roadTiles(plan(30, 17), 'E18', 'E18', 12)
    const [first, last] = [tiles[0]!, tiles.at(-1)!]
    expect([first.key, first.state, last.key, last.state]).toEqual(['before', 'done', 'after', 'wait'])
    expect(first.picks).toBe(`E${first.count}`)
    expect(last.picks).toBe(`E${30 - (last.count ?? 0) + 1}`)
  })

  test('a press on a stage in sight moves nothing; one on a counted end brings its stage into sight', () => {
    const keys = (looked: string) => roadTiles(plan(30, 17), looked, 'E18', 9).map((t) => t.key)
    const home = keys('E18')
    for (const id of home.filter((k) => k.startsWith('E'))) expect(keys(id)).toEqual(home)
    const before = roadTiles(plan(30, 17), 'E18', 'E18', 9)[0]!
    expect(home).not.toContain(before.picks)
    expect(keys(before.picks)).toContain(before.picks)
    // The page a counted end leads to stands still as well
    const page = keys(before.picks)
    for (const id of page.filter((k) => k.startsWith('E'))) expect(keys(id)).toEqual(page)
  })

  test('no stage of the session: the road stands at the first one still to do, or at the end of a closed plan', () => {
    const waiting = plan(30, 20).map((s) => ({ ...s, state: s.state === 'now' ? 'wait' as const : s.state }))
    expect(roadTiles(waiting, '', '', 9).map((t) => t.key)).toContain('E21')
    expect(roadTiles(plan(30, 30), '', '', 9).at(-1)?.key).toBe('E30')
  })

  test('a chosen stage that is not on the list leaves the road whole', () => {
    expect(roadTiles(plan(3, 1), 'E9', 'E2', 5).length).toBe(3)
    expect(roadTiles([], '', '', 5)).toEqual([])
  })
})

// Łukasz, 2026-12-23: „fajnie jak będzie właśnie taki niski i na pełną szerokość będziemy wykorzystywać przestrzeń”
describe('where the road and the words stand', () => {
  const SIZE: BarSize = { tile: 5.44, gap: 2, few: 5, stage: { least: 34, most: 60 }, step: { least: 46, most: 72 }, both: 42 }
  const RANK = { apart: 2, beside: 1, under: 0 }

  test('every length and width: nothing wider than the window, one row, and a narrower window only takes', () => {
    const bad: string[] = []
    for (let n = 1; n <= 64; n += 1) for (let whole = 420; whole > 38; whole -= 1) {
      const [wide, narrow] = [placeBar(n, whole, SIZE), placeBar(n, whole - 1, SIZE)]
      const at = `${n} stages, ${whole} → ${whole - 1}`
      const used = narrow.kind === 'apart' ? narrow.road + narrow.stage + narrow.step + 2 * SIZE.gap : narrow.kind === 'beside' ? narrow.road + SIZE.gap + narrow.stage : narrow.stage
      if (used > whole - 1) bad.push(`${at}: ${used} cells used`)
      if (narrow.tiles * SIZE.tile > whole - 1) bad.push(`${at}: a road of ${narrow.tiles} tiles`)
      if (narrow.kind === 'under' && narrow.tiles < n && (narrow.tiles + 1) * SIZE.tile <= whole - 1) bad.push(`${at}: room left on the road`)
      if (RANK[narrow.kind] > RANK[wide.kind]) bad.push(`${at}: ${wide.kind} → ${narrow.kind}`)
      if (narrow.kind === wide.kind && narrow.tiles > wide.tiles) bad.push(`${at}: a longer road`)
    }
    expect(bad.slice(0, 5)).toEqual([])
  })

  // Half of the screen stood empty beside a folded road (his shots at 1175, 1226 and 715 px)
  test('fourteen stages, as on the shots: the words stand beside the road down to a narrow window', () => {
    const of = (whole: number) => { const p = placeBar(14, whole, SIZE); return [p.kind, p.tiles] }
    expect([of(170), of(161), of(154), of(100), of(80), of(68)]).toEqual([['apart', 14], ['apart', 14], ['beside', 14], ['beside', 10], ['beside', 6], ['under', 12]])
  })
})
