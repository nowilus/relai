// relai-wzor-sceny: the drawn pieces as elements. One drawing lies in the flow and gives the size; over it lie hot fields
// (empty drawings of a cell's size) that press and light up. Under the pointer only positions and `display` change, so
// nothing moves its neighbours. Lengths inside a piece are kept in CSS px by empty drawings, never by cells.

import type { Elements, RenderChildren } from 'claude-code'
import { drawnButton } from './core/drawnbutton.mjs'
import type { ButtonIcon, ButtonRole } from './core/drawnbutton.mjs'
import { aura, blank, buttonInk, card, grid, heading, list, lookBar, tabBar, tile } from './looks.mjs'

export type Style = { look: string, isBright: boolean, isBig: boolean }
export type Row = { icon: string, hue: string, name: string, note: string, end: { words: string, tone: string }[], share: number | null, isOpen?: boolean, label: string, press?: () => void }
export type Tile = { key: string, icon: string, hue: string, label: string, value: string, note: string, go: string, share?: number, press?: () => void }
export type Act = { key: string, label: string, icon: ButtonIcon, role: ButtonRole, press: () => void }
export type Cell = { key: string, label: string, press: () => void }
export type Card = { icon: string, hue: string, eyebrow: string, title: string, note: string, tone: string, done?: number, total?: number, acts: Act[] }

const AWAY = -400 // cells to the left: out of the piece, which cuts what leaves it
const GAP = 12 // px between buttons on a card
const LINE = 28 // px a line of buttons takes

export function pieces(s: Style, px: number, el: Elements['desktop']) {
  const { Box, Button, Svg, Text } = el
  const empty = (key: string, w: number, tall: number) => <Svg key={key} source={blank(w, tall)} alt="" width={w} height={tall} />
  const shown = (source: string, w: number, tall: number) => (
    <Box position="absolute" top={0} left={0} display="none" hover={{ display: 'flex' }}><Svg source={source} alt="" width={w} height={tall} /></Box>
  )
  // What presses lies on top of all: inside a Button nothing may be revealed, and the pointer on it is on the piece too
  const hot = (key: string, label: string, w: number, tall: number, press?: () => void) => (press
    ? [<Box position="absolute" top={0} left={0}><Button key={key} plain label={label} onPress={press}>{empty('hot', w, tall)}</Button></Box>] : [])
  // A field over a drawing: empty at rest, lit under the pointer
  const field = (key: string, label: string, w: number, tall: number, light: string, lw: number, lh: number, press?: () => void) => (
    <Box key={`${key}-h`} flexShrink={0}>{empty('size', w, tall)}{shown(light, lw, lh)}{hot(key, label, w, tall, press)}</Box>
  )
  const over = (key: string, drawn: { svg: string, width: number, height: number }, alt: string, rows: RenderChildren[][]) => (
    <Box key={key} flexShrink={0} flexDirection="column">
      <Svg source={drawn.svg} alt={alt} width={drawn.width} height={drawn.height} />
      <Box position="absolute" top={0} left={0} flexDirection="column">
        {rows.map((cells, i) => <Box key={`r${i}`} flexDirection="row" flexShrink={0}>{cells}</Box>)}
      </Box>
    </Box>
  )
  const act = (a: Act, ink: string | null = null) => {
    const d = drawnButton({ label: a.label, icon: a.icon, role: a.role })
    const svg = ink ? d.svg.replace('.w{fill:#f3f1ea}', `.w{fill:${ink}}`).replace('.w{fill:#1b1a17}', `.w{fill:${ink}}`) : d.svg
    return <Button key={a.key} plain label={a.label} onPress={a.press}><Svg source={svg} alt={a.label} width={d.width} height={d.height} /></Button>
  }

  return {
    act,
    acts: (key: string, all: Act[]) => <Box key={key} flexDirection="row" flexWrap="wrap" columnGap={2} rowGap={1}>{all.map((a) => act(a))}</Box>,

    tiles: (key: string, all: Tile[]) => {
      const cols = px >= 400 ? 2 : 1
      const w = cols === 2 ? Math.floor((px - 10) / 2) : px
      const one = (t: Tile, isStart: boolean, isEnd: boolean) => {
        const d = tile(s, w, { ...t, isStart, isEnd })
        const said = `${t.label}: ${t.value}. ${t.note}`
        if (!d) return t.press ? <Button key={t.key} onPress={t.press}>{said}</Button> : <Text key={t.key}>{said}</Text>
        return (
          <Box key={`${t.key}-h`} flexShrink={0} overflow="hidden">
            <Svg source={d.base} alt={said} width={d.width} height={d.height} />
            <Box position="absolute" top={0} left={0} hover={{ left: AWAY }}><Svg source={d.still} alt="" width={d.width} height={d.height} /></Box>
            {shown(d.aura, d.width, d.height)}
            {shown(d.hop, d.width, d.height)}
            {hot(t.key, `${said}. ${t.go}`, d.width, d.height, t.press)}
          </Box>
        )
      }
      const lines = Array.from({ length: Math.ceil(all.length / cols) }, (_, i) => all.slice(i * cols, i * cols + cols))
      return (
        <Box key={key} flexDirection="column" flexShrink={0}>
          {lines.map((line, i) => <Box key={`l${i}`} flexDirection="row" flexShrink={0}>{line.flatMap((t, k) => [...(k ? [empty(`gap${k}`, 10, 1)] : []), one(t, i === 0, i === lines.length - 1)])}</Box>)}
        </Box>
      )
    },

    list: (key: string, rows: Row[]) => {
      const d = list(s, px, rows)
      if (!d) return <Box key={key} flexDirection="column">{rows.map((r, i) => (r.press ? <Button key={`b${i}`} onPress={r.press}>{r.name}</Button> : <Text key={`t${i}`}>{`${r.name} ${r.end.map((e) => e.words).join(' ')}`}</Text>))}</Box>
      return over(key, d, rows.map((r) => `${r.name}: ${r.end.map((e) => e.words).join(' ')}`).join('. '), rows.map((r, i) => [field(`${key}-${i}`, r.label, px, d.row, d.auras[i] ?? '', px, d.row, r.press)]))
    },

    heading: (key: string, o: { icon: string, title: string, count: string, isOpen: boolean | null }, press?: () => void) => {
      const d = heading(s, px, o)
      if (!d) return press ? <Button key={key} onPress={press}>{o.title}</Button> : <Text key={key} bold>{o.title}</Text>
      const drawing = <Svg source={d.svg} alt={`${o.title} ${o.count}`} width={d.width} height={d.height} />
      if (!press) return <Box key={key} flexShrink={0}>{drawing}</Box>
      return <Box key={`${key}-h`} flexShrink={0}>{drawing}{shown(d.aura, d.width, d.height)}{hot(key, `${o.isOpen ? 'Zwiń' : 'Rozwiń'}: ${o.title}`, d.width, d.height, press)}</Box>
    },

    card: (key: string, o: Card) => {
      const fits = o.acts.map((a) => ({ a, w: drawnButton({ label: a.label, icon: a.icon, role: a.role }).width }))
      const probe = card(s, px, { ...o, done: o.done ?? 0, total: o.total ?? 0, foot: 0 })
      const room = px - (probe?.left ?? 0) - 16
      const lines = fits.reduce<{ a: Act, w: number }[][]>((all, one) => {
        const last = all.at(-1)
        const used = last ? last.reduce((sum, x) => sum + x.w + GAP, 0) : Infinity
        return used + one.w <= room && last ? [...all.slice(0, -1), [...last, one]] : [...all, [one]]
      }, [])
      const foot = lines.length * LINE + (lines.length ? 6 : 0)
      const d = card(s, px, { ...o, done: o.done ?? 0, total: o.total ?? 0, foot })
      if (!d || !probe) return <Box key={key} flexDirection="column"><Text bold>{o.title}</Text><Text>{o.note}</Text>{o.acts.map((a) => <Button key={a.key} onPress={a.press}>{a.label}</Button>)}</Box>
      const ink = buttonInk(s, o.hue)
      const under = d.height - foot - (s.look === 'shelf' ? 12 : 7)
      return (
        <Box key={key} flexShrink={0} flexDirection="column">
          <Svg source={d.svg} alt={`${o.eyebrow}. ${o.title}. ${o.note}`} width={d.width} height={d.height} />
          <Box position="absolute" top={0} left={0} flexDirection="column">
            {empty('drop', 1, under)}
            {lines.map((line, i) => (
              <Box key={`l${i}`} flexDirection="row" flexShrink={0}>
                {empty('in', d.left - 2, LINE)}
                {line.flatMap(({ a }, k) => [...(k ? [empty(`g${k}`, GAP, 1)] : []), act(a, ink)])}
              </Box>
            ))}
          </Box>
        </Box>
      )
    },

    tabs: (tabs: (Cell & { icon: string, hue: string, isOn: boolean, words: string })[]) => {
      const d = tabBar(s, px, tabs.map((t) => ({ icon: t.icon, hue: t.hue, label: t.words, isOn: t.isOn })))
      const w = Math.floor(d.cell) - 4
      return over('tabs', d, tabs.map((t) => (t.isOn ? `${t.words}, otwarta` : t.words)).join(', '), [tabs.map((t, i) => field(t.key, t.label, d.cell, d.height, d.auras[i] ?? '', w, d.height - 4, t.press))])
    },

    looks: (cells: Cell[], names: readonly (readonly [string, string])[]) => {
      const d = lookBar(s, px, s.look, names)
      const w = Math.floor(d.cell) - 6
      const lines = Array.from({ length: Math.ceil(cells.length / d.cols) }, (_, i) => cells.slice(i * d.cols, (i + 1) * d.cols))
      return over('looks', d, `Wygląd: ${names.map(([, n]) => n).join(', ')}`, lines.map((line) => line.map((c) => field(c.key, c.label, d.cell, d.row, d.aura, w, d.row - 4, c.press))))
    },

    grid: (key: string, all: (Cell & { icon: string, hue: string, name: string, note: string })[]) => {
      const d = grid(s, px, all)
      if (!d) return <Box key={key} flexDirection="row" flexWrap="wrap" gap={1}>{all.map((c) => <Button key={c.key} onPress={c.press}>{c.name}</Button>)}</Box>
      const w = Math.floor(d.cell) - (d.cols > 1 ? 6 : 0)
      const lines = Array.from({ length: Math.ceil(all.length / d.cols) }, (_, i) => all.slice(i * d.cols, (i + 1) * d.cols))
      return over(key, d, all.map((c) => c.name).join(', '), lines.map((line, i) => line.map((c, k) => field(c.key, c.label, d.cell, d.row, d.auras[i * d.cols + k] ?? aura(s, w, d.row, { hue: c.hue, cx: 20, mid: 20, r: 16 }), w, d.row, c.press))))
    },
  }
}
