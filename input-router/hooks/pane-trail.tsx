// relai-input-router: the pane of hand-offs in the trail look (NOWY_WYGLAD E4; docs/zasoby/PANEL_RELAI/DESIGN.md, 4.1b).
// One definition for every surface: trail-draw.tsx and trail-rows.tsx say each piece in words where nothing can be drawn.
// What the rows hold comes from pane.ts; no `$` here (P-017), a press is a callback.
import type { Elements } from 'claude-code'
import type { RouterHandoff } from '../types'
import { drawnButton } from './core/drawnbutton.mjs'
import { MOD_ICONS } from './core/icons-mods.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import type { Hue, PanelIcon } from './core/trail.mjs'
import { cardsOf, figuresOf, summaryOf } from './pane'
import type { Card, Lists } from './pane'
import { trailDraw } from './trail-draw'
import type { TrailAct, TrailHow } from './trail-draw'
import { pick } from './trail-how'
import { trailRows } from './trail-rows'
import type { Side, TrailStop } from './trail-rows'

export type What = 'notes' | 'full'
export type Switch = 'file' | 'connector' | 'instructions'
export type RouterPane = {
  list: readonly RouterHandoff[]
  prices: Lists
  /** How many of the newest hand-offs the pane has place for. */
  room: number
  /** Why the mod does not hand off now, '' when it does. */
  why: string
  open: { at: string, what: string }
  openText: string
  isFullNext: boolean
  on: Readonly<Record<Switch, boolean>>
  onFull: () => void
  onSwitch: (name: Switch) => void
  onShow: (at: string, what: What) => void
  onCopy: (path: string) => void
}

const HUE: Readonly<Record<Card['tone'], Hue>> = { ok: 'green', quiet: 'stone', bad: 'clay' }
const TONE = { ok: 'ok', quiet: 'm', bad: 'bad' } as const
const COLOR = { ok: 'success', quiet: 'inactive', bad: 'error' } as const
const SHELLS = ['Bash', 'PowerShell']

const iconOf = (tool: string): PanelIcon => (SHELLS.includes(tool) ? PANEL_ICONS.commands! : tool === 'Read' ? PANEL_ICONS.page! : PANEL_ICONS.calls!)
/** A file by its last part and a connector by its action: the whole of it stands under the row; a command stays a command. */
const nameOf = (c: Card): string => (c.path === '' ? c.tool.split('__').at(-1) || c.tool : SHELLS.includes(c.tool) ? c.path : c.path.split(/[\\/]/).filter(Boolean).at(-1) ?? c.path)
/** The tool in one short word: a connector by its server. */
const sourceOf = (tool: string): string => (tool.startsWith('mcp__') ? tool.split('__')[1] ?? tool : tool)

/** `most`: rows that keep their drawing (trail-how.ts, withinBudget). */
export function drawPane(el: Elements['desktop'] | Elements['terminal'] | Elements['vscode'], how: TrailHow, p: RouterPane, most = Infinity) {
  const { Box, Text } = el
  const k = trailDraw(el, how)
  const cards = cardsOf(p.list, p.prices, p.room)
  const f = figuresOf(p.list, p.prices)

  const inWords = trailDraw(el, { ...how, isDrawn: false, isLit: false })
  const side = (a: TrailAct, isDrawn: boolean): Side => (isDrawn ? { w: drawnButton({ label: a.label, icon: a.icon, role: a.role }).width, el: k.act(a) } : { w: 0, el: inWords.act(a) })
  const showing = (c: Card, isDrawn: boolean, what: What, letter: string, words: string): Side => {
    const isOpen = p.open.at === c.key && p.open.what === what
    return side({
      key: `${c.key}~${letter}`, label: isOpen && !isDrawn ? `▾ ${words}` : words, icon: isOpen ? 'up' : what === 'notes' ? 'list' : 'eye',
      role: isOpen && isDrawn ? 'main' : 'calm', press: () => p.onShow(c.key, what),
    }, isDrawn)
  }
  const opened = (c: Card) => (
    <Box key={`${c.key}~o`} flexDirection="column" rowGap={1} borderStyle="round" borderColor="subtle" paddingX={1}>
      <Text key="text" color="text">{p.openText}</Text>
      {p.open.what === 'full' ? k.act({ key: `${c.key}~c`, label: 'Copy path', icon: 'plus', role: 'calm', press: () => p.onCopy(c.copy) }) : null}
    </Box>
  )
  const stop = (c: Card, i: number): TrailStop => {
    const isDrawn = how.isDrawn && i < most
    return {
      key: c.key,
      isSaid: !isDrawn,
      // In words the state stands last, in its colour
      row: { icon: iconOf(c.tool), hue: HUE[c.tone], name: isDrawn || c.path !== '' ? nameOf(c) : c.tool, note: isDrawn ? sourceOf(c.tool) : c.path === '' ? '' : c.tool, end: isDrawn ? [] : [{ words: c.word, tone: TONE[c.tone] }], share: null },
      sign: c.sign,
      sides: [...(c.notes !== '' ? [showing(c, isDrawn, 'notes', 'n', 'Notes')] : []), ...(c.copy !== '' ? [showing(c, isDrawn, 'full', 'f', 'Full result')] : [])],
      under: [
        <Box key="facts" flexDirection="column">
          {isDrawn ? <Text key="state" color={COLOR[c.tone]}>{c.sign} {c.word}</Text> : null}
          {isDrawn && c.path === '' ? <Text key="tool" color="inactive">{c.tool}</Text> : null}
          {c.path !== '' && (isDrawn || !SHELLS.includes(c.tool)) ? <Text key="path" color="inactive" wrap="truncate">{c.path}</Text> : null}
          {c.numbers !== '' ? <Text key="numbers" color="inactive">{c.numbers}</Text> : null}
        </Box>,
        ...(p.open.at === c.key && p.openText !== '' ? [opened(c)] : []),
      ],
    }
  }

  const figures = [
    { key: 'done', icon: MOD_ICONS.funnel!, hue: 'teal' as const, label: 'Hand-offs', value: String(f.done), note: 'this chat', go: '' },
    { key: 'saved', icon: PANEL_ICONS.savings!, hue: 'green' as const, label: 'Kept out', value: `~${f.saved}`, note: 'tokens', go: '' },
    ...(f.cost !== null ? [{ key: 'cost', icon: PANEL_ICONS.costs!, hue: 'amber' as const, label: 'Helper', value: f.cost, note: 'its cost', go: '' }] : []),
  ]
  const flip = (key: string, isOn: boolean, on: string, off: string, icon: TrailAct['icon'], press: () => void) => pick(how, { key, label: isOn ? on : off, isOn, icon, press })
  return (
    <Box key="layout" flexDirection="column" paddingX={1} rowGap={1}>
      {k.card('head', { icon: MOD_ICONS.funnel!, hue: p.why ? 'stone' : 'teal', eyebrow: 'RelAI Input Router', title: 'Hand-offs', note: how.isDrawn ? 'Long reads reach Claude as notes' : summaryOf(p.list, p.prices), tone: 'm', acts: [] })}
      {p.why !== '' ? <Text key="why" color="warning">● {p.why}</Text> : null}
      {how.isDrawn ? k.tiles('sums', figures) : null}
      {k.acts('sw', [
        flip('sw-full', p.isFullNext, 'Next read whole', 'Next read whole', 'eye', p.onFull),
        flip('sw-file', p.on.file, 'Files on', 'Files off', 'halt', () => p.onSwitch('file')),
        flip('sw-conn', p.on.connector, 'Connectors on', 'Connectors off', 'halt', () => p.onSwitch('connector')),
        flip('sw-instr', p.on.instructions, 'Instructions whole', 'Instructions as notes', 'list', () => p.onSwitch('instructions')),
      ])}
      {cards.length ? null : <Text key="none" color="inactive">No hand-offs yet: large files, reader outputs and connector results show here.</Text>}
      {cards.length && how.isDrawn ? k.heading('list~h', { icon: PANEL_ICONS.doc!, title: 'Latest', count: String(cards.length), isOpen: null }) : null}
      {cards.length ? trailRows(el, how, 'list', cards.map(stop)) : null}
    </Box>
  )
}
