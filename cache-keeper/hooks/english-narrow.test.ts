import { expect, test } from 'claude-code/testing'
import type { RenderNode } from 'claude-code'
import { SCREENS, figuresOf, heardIn, see, world } from './english-fixture'

// The cache bar of an English project in a window of 31 columns, the narrowest the terminal's grid is measured at
// (USPRAWNIENIA_PANELU E7): no word or button is cut that the Polish bar shows whole, and the bar grows no taller.
// The row "start a new session" kept its buttons beside its words at any width and left the window in both languages;
// since the correction after E7 the buttons stand under the words there, so no bar is wider than its window.

const COLUMNS = 31
const COLUMN_PX = 7.5 // CSS px of a column of the app (register.tsx CELL_PX)
const BUTTON_FRAME = 4 // cells the terminal draws around a button's words

const cells = (s: string) => [...s].length
const kidsOf = (n: RenderNode): RenderNode[] => (typeof n === 'string' ? [] : (n as { children?: RenderNode[] }).children ?? [])
const propsOf = (n: RenderNode): Record<string, unknown> => (typeof n === 'string' ? {} : (n as { props?: Record<string, unknown> }).props ?? {})
const textOf = (n: RenderNode): string => (typeof n === 'string' ? n : kidsOf(n).map(textOf).join(''))
const typeOf = (n: RenderNode): string => (typeof n === 'string' ? '' : String((n as { type?: unknown }).type))

/** The fewest cells a tree can be drawn in with every wrap taken; above the window something is cut. */
function narrowest(n: RenderNode, whole = false): number {
  if (typeof n === 'string') return whole ? cells(n) : Math.max(0, ...n.split(/\s+/).map(cells))
  const p = propsOf(n)
  const kids = kidsOf(n).filter((k) => typeof k !== 'string' || k.trim())
  if (typeOf(n) === 'Svg') return typeof p.width === 'number' ? p.width / COLUMN_PX : 0
  if (typeOf(n) === 'Text') return narrowest(textOf(n), whole)
  if (typeOf(n) === 'Button') return kids.length ? Math.max(...kids.map((k) => narrowest(k, true))) : cells(String(p.label ?? '')) + BUTTON_FRAME
  if (typeOf(n) !== 'Box') return 0
  const widths = kids.map((k) => narrowest(k, whole || p.flexShrink === 0))
  const inner = p.flexDirection !== 'column' && p.flexWrap !== 'wrap'
    ? widths.reduce((a, b) => a + b, 0) + Number(p.columnGap ?? 0) * Math.max(0, kids.length - 1)
    : Math.max(0, ...widths)
  return Math.max(inner + 2 * Number(p.paddingX ?? 0), typeof p.width === 'number' ? p.width : 0)
}

function* walk(n: RenderNode): Generator<RenderNode> {
  if (typeof n === 'string') return
  yield n
  for (const k of kidsOf(n)) yield* walk(k)
}
/** Rows of the terminal's grid, or the height of the drawn measures. */
const measuresHeight = (root: RenderNode): number => {
  const measures = [...walk(root)].find((n) => String((n as { key?: unknown }).key ?? propsOf(n).key) === 'cache-measures')
  if (!measures) return 0
  const drawn = [...walk(measures)].filter((n) => typeOf(n) === 'Svg').map((n) => Number(propsOf(n).height))
  return drawn.length ? Math.max(...drawn) : kidsOf(measures).length
}
const cutWords = (root: RenderNode) => heardIn(root).map((h) => h.text).filter((t) => t.includes('…'))

for (const s of SCREENS.filter((x) => !x.noBar)) for (const surface of ['terminal', 'desktop'] as const) {
  test(`${s.name} (${surface}) at ${COLUMNS} columns: nothing cut that the Polish bar shows whole`, async ($, on) => {
    const w = world(on)
    const [english, polish] = [await see($, w, { ...s, columns: COLUMNS }, surface, 'en'), await see($, w, { ...s, columns: COLUMNS }, surface, 'pl')]
      .map((seen) => (JSON.parse(seen.tree) as [RenderNode])[0]) as [RenderNode, RenderNode]
    expect(narrowest(polish)).toBeLessThanOrEqual(COLUMNS)
    expect(narrowest(english)).toBeLessThanOrEqual(COLUMNS)
    expect(measuresHeight(english)).toBeLessThanOrEqual(measuresHeight(polish))
    expect(cutWords(english)).toEqual([])
  })
}

// The words need 140 px and the buttons, with the app's badges of their keys, 270 (register.tsx): 410 px and the padding
for (const surface of ['terminal', 'desktop'] as const) test(`a new session pays off (${surface}): the buttons beside the words where both fit, under them where not`, async ($, on) => {
  const w = world(on)
  const s = SCREENS.find((x) => x.name === 'a new session pays off')!
  const wrong: string[] = []
  for (const lang of ['pl', 'en'] as const) for (const columns of [31, 38, 45, 46, 56, 57, 60, 90]) {
    const root = (JSON.parse((await see($, w, { ...s, columns }, surface, lang)).tree) as [RenderNode])[0]
    const row = [...walk(root)].find((n) => String((n as { key?: unknown }).key ?? propsOf(n).key) === 'cache-event')
    const isUnder = row !== undefined && propsOf(row).flexDirection === 'column'
    if (!row || isUnder !== columns < (surface === 'desktop' ? 57 : 46)) wrong.push(`${lang} ${columns}: ${row ? (isUnder ? 'under' : 'beside') : 'no row'}`)
    if (narrowest(root) > columns) wrong.push(`${lang} ${columns}: ${narrowest(root)} wide`)
  }
  expect(wrong).toEqual([])
})

test('the instrument sees a button and a label too long for the window (positive control)', () => {
  const button = { type: 'Button', props: { label: 'Keep the cache of this session warm' }, children: [] } as unknown as RenderNode
  const row = { type: 'Box', props: { flexDirection: 'row', flexWrap: 'wrap' }, children: [button] } as unknown as RenderNode
  expect(narrowest(row)).toBeGreaterThan(COLUMNS)
  const drawn = { type: 'Button', props: { label: 'x' }, children: [{ type: 'Svg', props: { width: 260 }, children: [] }] } as unknown as RenderNode
  expect(narrowest(drawn)).toBeGreaterThan(COLUMNS)
})

test('figures are compared through a line broken elsewhere, and a changed or lost one is still seen (positive control)', () => {
  const line = (...parts: string[]) => [{ where: 'Svg', text: parts.join(' ') }, ...parts.map((text) => ({ where: 'Svg (letters)', text }))]
  const whole = figuresOf([...line('po', '2', 'z limitu 5 h')])
  expect(whole).toEqual(['2', '5'])
  expect(figuresOf([...line('after', '2'), ...line('of 5 h limit')])).toEqual(whole)
  expect(figuresOf([...line('after', '3'), ...line('of 5 h limit')])).not.toEqual(whole)
  expect(figuresOf([...line('after'), ...line('of 5 h limit')])).not.toEqual(whole)
  expect(figuresOf([{ where: 'Svg', text: 'the last 7 days' }, { where: 'Svg (letters)', text: 'days' }])).toEqual(['7']) // an alt that says more is heard
})
