// The trail look as elements (NOWY_WYGLAD E2; DESIGN.md 4.1b): what core/trail.mjs draws, with fields to press, the light
// under the pointer, and the same data as text where nothing can be drawn. One drawing lies in the flow and gives the
// size; over it lie hot fields (empty drawings of a cell's size). Under the pointer only positions and `display` change,
// so nothing moves its neighbours. Lengths inside a piece are kept in CSS px by empty drawings, never by cells.
//
// The engine's rules this shape follows (P-094): nothing may be revealed inside a Button, so the Button lies on top of all,
// empty; a revealed Box has no key of its own, its parent has. No `$` here (P-023 pkt 10): every press is a callback.

import type { Elements, RenderChildren } from 'claude-code'
import { drawnButton } from './core/drawnbutton.mjs'
import type { ButtonIcon, ButtonRole } from './core/drawnbutton.mjs'
import { translator } from './core/lang.mjs'
import { LIST_ROWS, card, grid, heading, list, tabBar, tile } from './core/trail.mjs'
import type { Hue, PanelIcon, Tone } from './core/trail.mjs'
import type { Scene } from './core/scene.mjs'
import { blank, isPlain } from './core/trailkit.mjs'
import { EN } from './core/words-draw.mjs'

const tr = translator(EN)

/** CSS px of a column of the pane, measured in the app (P-024 pkt 3, correction of 2026-12-23). */
export const PX_PER_COLUMN = 7.5

export type TrailRow = { icon: PanelIcon, hue: Hue, name: string, note: string, end: { words: string, tone: Tone }[], share: number | null, isOpen?: boolean, label: string, press?: () => void }
export type TrailTile = { key: string, icon: PanelIcon, hue: Hue, label: string, value: string, note: string, go: string, press?: () => void }
export type TrailAct = { key: string, label: string, icon: ButtonIcon, role: ButtonRole, press: () => void }
export type TrailCell = { key: string, label: string, icon: PanelIcon, hue: Hue, name: string, note: string, press: () => void }
export type TrailTab = { key: string, icon: PanelIcon, hue: Hue, words: string, isOn: boolean, hotkey?: string, press: () => void }
export type TrailCard = { icon: PanelIcon, hue: Hue, eyebrow: string, title: string, note: string, tone: Tone, done?: number, total?: number, acts: TrailAct[] }
export type TrailHead = { icon: PanelIcon, title: string, count: string, isOpen: boolean | null }

/** `isDrawn`: the surface shows a drawing in a Button (holdsDrawing); `isLit`: the engine reveals under the pointer (since.ts). */
export type TrailHow = { px: number, isDrawn: boolean, isLit: boolean }

const AWAY = -400 // cells to the left: out of the piece, which cuts what leaves it
const GAP = 12 // px between buttons on a card
const LINE = 28 // px a line of buttons takes
const BETWEEN = 10 // px between two tiles

type Table = Elements['desktop'] | Elements['terminal'] | Elements['vscode']
type Drawn = { svg: string, width: number, height: number }

/** Every piece as text and the surface's own buttons: the terminal, VS Code, an older app, a letter the face lacks. */
function inWords(el: Table) {
  const { Box, Text, Button } = el
  const press = (key: string, words: string, run?: () => void) => (run ? <Button key={key} onPress={run}>{words}</Button> : <Text key={key}>{words}</Text>)
  const act = (a: TrailAct) => <Button key={a.key} variant={a.role === 'main' ? 'primary' : 'secondary'} onPress={a.press}>{a.label}</Button>
  const acts = (key: string, all: TrailAct[]) => <Box key={key} flexDirection="row" flexWrap="wrap" gap={1}>{all.map(act)}</Box>
  return {
    act, acts,
    tile: (t: TrailTile) => press(t.key, `${t.label}: ${t.value}${t.note ? `. ${t.note}` : ''}`, t.press),
    row: (key: string, r: TrailRow) => press(key, [r.name, r.note, ...r.end.map((e) => e.words)].filter(Boolean).join(' · '), r.press),
    heading: (key: string, o: TrailHead, run?: () => void) => (run
      ? <Box key={`${key}-row`} flexDirection="row" columnGap={1}><Text bold>{`${o.title}${o.count ? ` (${o.count})` : ''}`}</Text><Button key={key} onPress={run}>{o.isOpen ? tr`▾ Zwiń` : tr`▸ Rozwiń`}</Button></Box>
      : <Text key={key} bold>{`${o.title}${o.count ? ` (${o.count})` : ''}`}</Text>),
    card: (key: string, o: TrailCard) => (
      <Box key={key} flexDirection="column">
        <Text key="eyebrow">{o.eyebrow}</Text>
        <Text key="title" bold>{o.title}</Text>
        <Text key="note">{o.total ? tr`${o.note} · ${o.done ?? 0} z ${o.total}` : o.note}</Text>
        {o.acts.length ? [acts('acts', o.acts)] : []}
      </Box>
    ),
    tab: (t: TrailTab) => <Button key={t.key} {...(t.hotkey ? { hotkey: t.hotkey } : {})} variant={t.isOn ? 'primary' : 'secondary'} onPress={t.press}>{t.words}</Button>,
    cell: (c: TrailCell) => <Box key={`${c.key}-row`} flexDirection="row" flexWrap="wrap" columnGap={1}><Button key={c.key} onPress={c.press}>{c.name}</Button><Text>{c.note}</Text></Box>,
  }
}

export function trailDraw(el: Table, how: TrailHow) {
  const { Box, Text, Button } = el
  const { px, isLit } = how
  const Svg = how.isDrawn && 'Svg' in el ? el.Svg : null
  const words = inWords(el)
  const stack = (key: string, all: RenderChildren[]) => <Box key={key} flexDirection="column">{all}</Box>

  const image = (key: string, d: Drawn, alt: string) => (Svg ? <Svg key={key} source={d.svg} alt={alt} width={d.width} height={d.height} /> : null)
  const empty = (key: string, w: number, tall: number) => image(key, { svg: blank(w, tall), width: w, height: tall }, '')
  const shown = (svg: string, w: number, tall: number) => (isLit && Svg
    ? [<Box position="absolute" top={0} left={0} display="none" hover={{ display: 'flex' }}><Svg source={svg} alt="" width={w} height={tall} /></Box>] : [])
  // What presses lies on top of all; the pointer on it is on the piece too
  const hot = (key: string, label: string, w: number, tall: number, press?: () => void, hotkey?: string) => (press
    ? [<Box position="absolute" top={0} left={0}><Button key={key} plain label={label} {...(hotkey ? { hotkey } : {})} onPress={press}>{empty('hot', w, tall)}</Button></Box>] : [])
  // A field over a drawing: empty at rest, lit under the pointer
  type Field = { key: string, label: string, w: number, tall: number, aura: string | undefined, lw: number, lh: number, press?: (() => void) | undefined, hotkey?: string | undefined }
  const field = (f: Field) => (
    <Box key={`${f.key}-h`} flexShrink={0}>{empty('size', f.w, f.tall)}{f.press && f.aura ? shown(f.aura, f.lw, f.lh) : []}{hot(f.key, f.label, f.w, f.tall, f.press, f.hotkey)}</Box>
  )
  const over = (key: string, d: Drawn, alt: string, rows: RenderChildren[][]) => (
    <Box key={key} flexShrink={0} flexDirection="column">
      {image('art', d, alt)}
      <Box position="absolute" top={0} left={0} flexDirection="column">
        {rows.map((cells, i) => <Box key={`r${i}`} flexDirection="row" flexShrink={0}>{cells}</Box>)}
      </Box>
    </Box>
  )
  const act = (a: TrailAct) => {
    if (!Svg || !isPlain([a.label])) return words.act(a)
    const d = drawnButton({ label: a.label, icon: a.icon, role: a.role })
    return <Button key={a.key} plain label={a.label} onPress={a.press}><Svg source={d.svg} alt={a.label} width={d.width} height={d.height} /></Button>
  }
  const linesOf = <T,>(all: readonly T[], cols: number) => Array.from({ length: Math.ceil(all.length / cols) }, (_, i) => all.slice(i * cols, (i + 1) * cols))

  const tileEl = (t: TrailTile, w: number, isStart: boolean, isEnd: boolean) => {
    const d = Svg ? tile(w, { ...t, isStart, isEnd }) : null
    if (!Svg || !d) return words.tile(t)
    const said = `${t.label}: ${t.value}${t.note ? `. ${t.note}` : ''}`
    const still = <Svg source={d.still} alt="" width={d.width} height={d.height} />
    // Only a tile that leads somewhere answers the pointer
    const isLively = isLit && t.press !== undefined
    return (
      <Box key={`${t.key}-h`} flexShrink={0} overflow="hidden">
        {image('art', { svg: d.base, width: d.width, height: d.height }, said)}
        {isLively ? <Box position="absolute" top={0} left={0} hover={{ left: AWAY }}>{still}</Box> : <Box position="absolute" top={0} left={0}>{still}</Box>}
        {isLively ? [...shown(d.aura, d.width, d.height), ...shown(d.hop, d.width, d.height)] : []}
        {hot(t.key, t.go ? `${said}. ${t.go}` : said, d.width, d.height, t.press)}
      </Box>
    )
  }

  return {
    act,
    acts: (key: string, all: TrailAct[]) => (Svg ? <Box key={key} flexDirection="row" flexWrap="wrap" columnGap={2} rowGap={1}>{all.map(act)}</Box> : words.acts(key, all)),

    /** A scene, or its data in one sentence where nothing is drawn; a scene that gave way leaves nothing behind. */
    scene: (drawn: Scene | null, said: string, isInteractive = false): RenderChildren[] => {
      if (!Svg) return said ? [<Text key="scene" color="inactive">{said}</Text>] : []
      if (!drawn) return []
      return [<Box key="scene" flexShrink={0} flexDirection="column"><Svg key="art" source={drawn.svg} alt={said} width={drawn.width} height={drawn.height} {...(isInteractive ? { isInteractive: true } : {})} /></Box>]
    },

    tiles: (key: string, all: TrailTile[]) => {
      if (!Svg) return stack(key, all.map(words.tile))
      const cols = px >= 400 ? 2 : 1
      const w = cols === 2 ? Math.floor((px - BETWEEN) / 2) : px
      const lines = linesOf(all, cols)
      return (
        <Box key={key} flexDirection="column" flexShrink={0}>
          {lines.map((line, i) => <Box key={`l${i}`} flexDirection="row" flexShrink={0}>{line.flatMap((t, k) => [...(k ? [empty(`gap${k}`, BETWEEN, 1)] : []), tileEl(t, w, i === 0, (i + 1) * cols + k >= all.length)])}</Box>)}
        </Box>
      )
    },

    list: (key: string, rows: TrailRow[]) => {
      if (!Svg) return stack(key, rows.map((r, i) => words.row(`${key}-${i}`, r)))
      // Part by part: one drawing has a limit, and a name the face lacks takes only its own row to words
      const drawn = (from: number, part: readonly TrailRow[]): RenderChildren[] => {
        const d = part.length > LIST_ROWS ? null : list(px, part, { isStart: from === 0, isEnd: from + part.length === rows.length })
        if (!d) {
          const [only] = part
          if (part.length < 2) return only ? [words.row(`${key}-${from}`, only)] : []
          const half = part.length > LIST_ROWS ? LIST_ROWS : Math.ceil(part.length / 2)
          return [...drawn(from, part.slice(0, half)), ...drawn(from + half, part.slice(half))]
        }
        const alt = part.map((r) => `${r.name}: ${r.end.map((e) => e.words).join(' ')}`).join('. ')
        return [over(`${key}-p${from}`, d, alt, part.map((r, i) => [field({ key: `${key}-${from + i}`, label: r.label, w: px, tall: d.row, aura: d.auras[i], lw: px, lh: d.row, press: r.press })]))]
      }
      return stack(key, drawn(0, rows))
    },

    heading: (key: string, o: TrailHead, press?: () => void) => {
      const d = Svg ? heading(px, o) : null
      if (!d) return words.heading(key, o, press)
      const art = image('art', d, `${o.title} ${o.count}`.trim())
      if (!press) return <Box key={key} flexShrink={0}>{art}</Box>
      return <Box key={`${key}-h`} flexShrink={0}>{art}{shown(d.aura, d.width, d.height)}{hot(key, `${o.isOpen ? tr`Zwiń` : tr`Rozwiń`}: ${o.title}`, d.width, d.height, press)}</Box>
    },

    card: (key: string, o: TrailCard) => {
      const sized = { ...o, done: o.done ?? 0, total: o.total ?? 0 }
      const probe = Svg ? card(px, { ...sized, foot: 0 }) : null
      if (!probe) return words.card(key, o)
      const room = px - probe.left - 16
      const lines = o.acts.reduce<{ a: TrailAct, w: number }[][]>((all, a) => {
        const one = { a, w: drawnButton({ label: a.label, icon: a.icon, role: a.role }).width }
        const last = all.at(-1)
        const used = last ? last.reduce((sum, x) => sum + x.w + GAP, 0) : Infinity
        return last && used + one.w <= room ? [...all.slice(0, -1), [...last, one]] : [...all, [one]]
      }, [])
      const foot = lines.length * LINE + (lines.length ? 6 : 0)
      const d = card(px, { ...sized, foot })
      if (!d) return words.card(key, o)
      return (
        <Box key={key} flexShrink={0} flexDirection="column">
          {image('art', d, `${o.eyebrow}. ${o.title}. ${o.note}`)}
          <Box position="absolute" top={0} left={0} flexDirection="column">
            {empty('drop', 1, d.height - foot - 7)}
            {lines.map((line, i) => (
              <Box key={`l${i}`} flexDirection="row" flexShrink={0}>
                {empty('in', d.left - 2, LINE)}
                {line.flatMap(({ a }, k) => [...(k ? [empty(`g${k}`, GAP, 1)] : []), act(a)])}
              </Box>
            ))}
          </Box>
        </Box>
      )
    },

    tabs: (tabs: TrailTab[]) => {
      const d = Svg ? tabBar(px, tabs.map((t) => ({ icon: t.icon, hue: t.hue, label: t.words, isOn: t.isOn }))) : null
      if (!d) return <Box key="tabs" flexDirection="row" flexWrap="wrap" gap={1}>{tabs.map(words.tab)}</Box>
      const w = Math.floor(d.cell) - 4
      return over('tabs', d, tabs.map((t) => (t.isOn ? tr`${t.words}, otwarta` : t.words)).join(', '),
        [tabs.map((t, i) => field({ key: t.key, label: t.words, w: d.cell, tall: d.height, aura: d.auras[i], lw: w, lh: d.height - 4, press: t.press, hotkey: t.hotkey }))])
    },

    grid: (key: string, all: TrailCell[]) => {
      const d = Svg ? grid(px, all) : null
      if (!d) return stack(key, all.map(words.cell))
      const w = Math.floor(d.cell) - (d.cols > 1 ? 6 : 0)
      return over(key, d, all.map((c) => c.name).join(', '), linesOf(all, d.cols).map((line, i) => line.map((c, k) =>
        field({ key: c.key, label: c.label, w: d.cell, tall: d.row, aura: d.auras[i * d.cols + k], lw: w, lh: d.row, press: c.press }))))
    },
  }
}
