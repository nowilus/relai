import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On, RenderChildren, RenderElement, RenderNode } from 'claude-code'
import type { PanelIcon } from './core/trail.mjs'
import { heightFor } from './core/scene.mjs'
import { blank } from './core/trailkit.mjs'
import { holdsDrawing } from './bar-draw'
import { wordsOf } from './drawn-fixture'
import { drawnFor } from './since'
import { PX_PER_COLUMN, trailDraw, type TrailCard, type TrailCell, type TrailRow, type TrailTab, type TrailTile } from './trail-draw'

// NOWY_WYGLAD E2: the pieces of the trail look as elements. Two roads: drawings with fields to press on the desktop that
// holds them, words and the surface's own buttons everywhere else. The same data must be readable and pressable on both.

type Engine = Parameters<TestBody>[0]
const CWD = 'C:/proj'
const SHAPE = { width: 24, height: 24, paths: [['#0f84b8', 'M2 2h20v20H2Z']] as const }
const ICON: PanelIcon = { full: SHAPE, small: SHAPE }

function world(on: On, draw: (k: ReturnType<typeof trailDraw>) => RenderChildren[], px: number, version: string | null = '2.1.355') {
  mock.clock(on, { now: 1_000_000 })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: 'session-1' }))
  on('ui.render', { component: 'Pane', requestId: 'trail' }, ($, e) => {
    const el = $.ui.resolve(e)
    const { Box } = el
    const isDrawn = e.surface === 'desktop' && holdsDrawing(el)
    return drawnFor(version, (can) => <Box key="root" flexDirection="column">{draw(trailDraw(el, { px, isDrawn, isLit: isDrawn && can.hoverReveal }))}</Box>)
  })
}

const mount = ($: Engine, surface: 'desktop' | 'terminal' | 'vscode') => $.ui.mount({ plugin: 'relai-panel', surface, component: 'Pane', requestId: 'trail',
  props: { title: 'Szlak', isFocused: true, bodyColumns: 90, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 40 }, view: {} } })

function* walk(node: RenderNode | undefined): Generator<RenderElement> {
  if (!node || typeof node === 'string') return
  yield node
  for (const k of (node as { children?: RenderNode[] }).children ?? []) yield* walk(k)
}
const P = (n: RenderElement) => ((n as { props?: unknown }).props ?? {}) as Record<string, unknown>
const all = (tree: RenderNode) => [...walk(tree)]
const hoverOf = (n: RenderElement) => (n as { hover?: unknown }).hover
const HAS_HOVER = (tree: RenderNode) => all(tree).some((n) => hoverOf(n) !== undefined)

const pressed: string[] = []
const press = (what: string) => () => { pressed.push(what) }
const TILES: TrailTile[] = [
  { key: 't-cost', icon: ICON, hue: 'amber', label: 'Koszt sesji', value: '4,12 USD', note: '18 tur', go: 'Otwórz koszty', press: press('t-cost') },
  { key: 't-still', icon: ICON, hue: 'teal', label: 'Kontekst', value: '46%', note: 'spokojnie', go: '' },
]
const ROWS: TrailRow[] = [
  { icon: ICON, hue: 'blue', name: 'Zamkniecie', note: 'etap 2 z 7', end: [{ words: '12 min', tone: 'ok' }], share: 0.4, label: 'Otwórz: Zamkniecie', press: press('row') },
  { icon: ICON, hue: 'clay', name: 'Przeglad', note: '', end: [{ words: 'czeka', tone: 'bad' }], share: null, label: 'Przeglad' },
]
const CARD: TrailCard = { icon: ICON, hue: 'green', eyebrow: 'Teraz', title: 'E2 z E7', note: 'Rysunki i wspólny kod', tone: 'run', done: 2, total: 7, acts: [
  { key: 'a-go', label: 'Wykonaj etap', icon: 'play', role: 'main', press: press('a-go') },
  { key: 'a-later', label: 'Nie teraz', icon: 'play', role: 'calm', press: press('a-later') },
] }
const CELLS: TrailCell[] = ['Audyt', 'Kopia', 'Pomoc', 'Wycieczka'].map((name, i) => ({ key: `c-${i}`, label: `Uruchom: ${name}`, icon: ICON, hue: 'stone', name, note: 'opis', press: press(`c-${i}`) }))
const TABS: TrailTab[] = ['Teraz', 'Koszty', 'Mapa'].map((words, i) => ({ key: `tab-${i}`, icon: ICON, hue: 'amber', words, isOn: i === 0, hotkey: String(i + 1), press: press(`tab-${i}`) }))

const everything = (k: ReturnType<typeof trailDraw>): RenderChildren[] => [
  k.tabs(TABS), k.card('card', CARD), k.tiles('tiles', TILES), k.heading('head', { icon: ICON, title: 'Historia', count: '3', isOpen: false }, press('head')),
  k.list('list', ROWS), k.grid('grid', CELLS), k.acts('acts', [{ key: 'last', label: 'Odśwież', icon: 'play', role: 'calm', press: press('last') }]),
]
const KEYS = ['tab-1', 'a-go', 'a-later', 't-cost', 'head', 'list-0', 'c-3', 'last']
const SAID = ['Koszt sesji', '4,12 USD', 'Kontekst', 'Historia', 'Zamkniecie', '12 min', 'E2 z E7', 'Audyt']
const WIDTHS = [31, 46, 54, 67, 94].map((c) => Math.floor(c * PX_PER_COLUMN))

describe('pieces of the trail as elements', () => {
  for (const surface of ['desktop', 'terminal', 'vscode'] as const) {
    for (const px of WIDTHS) {
      test(`${surface}, ${px} px: every piece says its data and every press arrives`, async ($, on) => {
        world(on, everything, px)
        const ui = await mount($, surface)
        const words = wordsOf(await ui.drawn())
        for (const said of SAID) expect(words).toContain(said)
        for (const key of KEYS) {
          pressed.length = 0
          await ui.press({ plugin: 'test', key })
          expect([key, pressed.join()]).toEqual([key, key === 'list-0' ? 'row' : key])
        }
      })
    }
  }

  test('nothing is revealed inside a button, and what is revealed has no key of its own', async ($, on) => {
    world(on, everything, WIDTHS[2]!)
    const tree = await (await mount($, 'desktop')).drawn()
    if (!HAS_HOVER(tree)) return expect(all(tree).some((n) => n.type === 'Svg' && String(P(n).source).length > 400)).toBe(false) // 2.1.295: words
    for (const b of all(tree).filter((n) => n.type === 'Button')) expect(all(b).some((n) => hoverOf(n) !== undefined)).toBe(false)
    for (const n of all(tree).filter((x) => hoverOf(x) !== undefined)) expect(P(n).key).toBeUndefined()
  })

  test('a version that does not reveal draws the same pieces without the light', async ($, on) => {
    world(on, everything, WIDTHS[2]!, '2.1.340')
    const ui = await mount($, 'desktop')
    const tree = await ui.drawn()
    expect(HAS_HOVER(tree)).toBe(false)
    for (const said of SAID) expect(wordsOf(tree)).toContain(said)
    pressed.length = 0
    await ui.press({ plugin: 'test', key: 't-cost' })
    expect(pressed.join()).toBe('t-cost')
  })

  test('words the face lacks leave as text, beside pieces that stay drawn', async ($, on) => {
    world(on, (k) => [k.list('odd', [{ ...ROWS[0]!, name: '設計' }]), k.tiles('tiles', TILES)], WIDTHS[2]!)
    const words = wordsOf(await (await mount($, 'desktop')).drawn())
    expect(words).toContain('設計')
    expect(words).toContain('Koszt sesji')
  })

  // Risk NW1: the picture must not push away what the person came for. The height the drawings give, from the top of the
  // pane to the end of the first button of the question.
  const PANE_PX = 480 // half of a small laptop's window; on the live pattern the pane had 1060 (WZOR.md)
  const LONG: TrailCard = { ...CARD, eyebrow: 'Potrzebna decyzja', title: 'Zamknięcie etapu E2: Rysunki i wspólny kod w panelu', note: 'Trzy punkty weryfikacji czekają, katalog roboczy do przejrzenia, wpis do dziennika gotowy' }
  // Every scene stands exactly this tall (core/panel/tests/scene.test.js), so its height is enough here
  const sceneOf = (px: number, height: number) => (height ? { svg: blank(px, height), width: px, height } : null)
  const heightOf = (n: RenderElement) => Number(P(n).height)
  const actEnd = (tree: RenderNode) => {
    const at = (key: string) => all(tree).find((n) => P(n).key === key)
    const tabs = at('tabs') && all(at('tabs')!).find((n) => n.type === 'Svg')
    const scene = at('scene') && all(at('scene')!).find((n) => n.type === 'Svg')
    const over = at('card') && all(at('card')!).filter((n) => n.type === 'Svg' && P(n).width === 1)
    if (!tabs || !over?.length) return null
    return heightOf(tabs) + (scene ? heightOf(scene) : 0) + heightOf(over[0]!) + 28
  }
  for (const columns of [31, 46, 60]) {
    test(`at ${columns} columns the question and its first button stand without scrolling (NW1)`, async ($, on) => {
      const px = Math.floor(columns * PX_PER_COLUMN)
      world(on, (k) => [k.tabs(TABS), ...k.scene(sceneOf(px, heightFor(px)), 'droga'), k.card('card', LONG)], px)
      const tree = await (await mount($, 'desktop')).drawn()
      const end = actEnd(tree)
      if (!HAS_HOVER(tree)) return expect(end).toBeNull() // 2.1.295: words, no drawing takes room
      expect(end).toBeGreaterThan(heightFor(px) + 100) // the drawings were seen
      expect(end).toBeLessThan(PANE_PX)
    })
  }
  test('the same measure sees a scene that pushes the question away', async ($, on) => {
    world(on, (k) => [k.tabs(TABS), ...k.scene(sceneOf(232, 420), 'droga'), k.card('card', LONG)], 232)
    const tree = await (await mount($, 'desktop')).drawn()
    if (HAS_HOVER(tree)) expect(actEnd(tree)).toBeGreaterThan(PANE_PX)
  })

  test('a long list stands in parts, each within the limit of one drawing, and its last row answers', async ($, on) => {
    world(on, (k) => [k.list('long', Array.from({ length: 60 }, (_, i) => ({ ...ROWS[0]!, name: `Wiersz ${i + 1}`, label: `Wiersz ${i + 1}`, press: press(`w-${i}`) })))], WIDTHS[4]!)
    const ui = await mount($, 'desktop')
    const tree = await ui.drawn()
    expect(wordsOf(tree)).toContain('Wiersz 1 ')
    expect(wordsOf(tree)).toContain('Wiersz 60')
    for (const n of all(tree).filter((x) => x.type === 'Svg')) expect(String(P(n).source).length).toBeLessThan(131_072)
    pressed.length = 0
    await ui.press({ plugin: 'test', key: 'long-59' })
    expect(pressed.join()).toBe('w-59')
  })

  test('rows with long names stay drawn, in shorter parts; a name the face lacks takes only its own row to words', async ($, on) => {
    const many = Array.from({ length: 16 }, (_, i) => ({ width: 24, height: 24, paths: [['#0f84b8', `M${i} 2${'h.5v.5'.repeat(900)}Z`]] as const }))
    const long = Array.from({ length: 24 }, (_, i) => ({ ...ROWS[0]!, icon: { full: many[i % 16]!, small: many[i % 16]! }, name: `Wiersz ${i + 1} ${'dlugi'.repeat(8)}`, note: 'x'.repeat(40), press: press(`w-${i}`) }))
    world(on, (k) => [k.list('long', long.map((r, i) => (i === 5 ? { ...r, name: '設計' } : r)))], WIDTHS[4]!)
    const ui = await mount($, 'desktop')
    const tree = await ui.drawn()
    if (!HAS_HOVER(tree)) return
    const drawings = all(tree).filter((x) => x.type === 'Svg' && P(x).alt !== '')
    expect(drawings.length).toBeGreaterThan(1)
    for (const n of drawings) expect(String(P(n).source).length).toBeLessThan(131_072)
    expect(all(tree).filter((n) => n.type === 'Button' && wordsOf(n).includes('設計'))).toHaveLength(1)
    expect(wordsOf(tree)).toContain('Wiersz 24')
    pressed.length = 0
    await ui.press({ plugin: 'test', key: 'long-23' })
    expect(pressed.join()).toBe('w-23')
  })

  test('three tiles in two columns: the way ends on the last one of each column; a label the face lacks is a native button', async ($, on) => {
    const three = [...TILES, { ...TILES[0]!, key: 't-3' }]
    world(on, (k) => [k.tiles('three', three), k.act({ key: 'odd', label: 'Otwórz 設計', icon: 'play', role: 'calm', press: press('odd') })], WIDTHS[4]!)
    const ui = await mount($, 'desktop')
    const tree = await ui.drawn()
    if (!HAS_HOVER(tree)) return
    // A tile whose way goes on draws it down to its lower edge (66 px and a little over)
    const goesOn = (key: string) => {
      const own = all(tree).find((n) => P(n).key === `${key}-h`)!
      return / 6[6-9](?:\.\d+)?["' CLVZ]/.test(String(P(all(own).find((n) => n.type === 'Svg')!).source).split('</defs>')[1] ?? '')
    }
    expect([goesOn('t-cost'), goesOn('t-still'), goesOn('t-3')]).toEqual([true, false, false])
    expect(wordsOf(all(tree).find((n) => P(n).key === 'odd'))).toBe('Otwórz 設計')
  })

  test('a scene is a drawing on the desktop, one sentence elsewhere, and nothing where it gave way', async ($, on) => {
    world(on, (k) => [k.scene(null, 'Etap 2 z 7'), k.scene({ svg: '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>', width: 9, height: 9 }, 'Etap drugi')], WIDTHS[2]!)
    const drawn = await (await mount($, 'desktop')).drawn()
    const inWords = wordsOf(await (await mount($, 'terminal')).drawn())
    expect(inWords).toContain('Etap 2 z 7')
    expect(inWords).toContain('Etap drugi')
    const svgs = all(drawn).filter((n) => n.type === 'Svg')
    if (svgs.length) expect(svgs.map((n) => P(n).alt)).toEqual(['Etap drugi'])
  })
})
