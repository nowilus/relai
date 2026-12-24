// relai-model-router: both panes in the trail look (NOWY_WYGLAD E4; docs/zasoby/PANEL_RELAI/DESIGN.md, 4.1b): the choices
// of this chat, and the crew's models before the crew starts. One definition for every surface: trail-draw.tsx and
// trail-rows.tsx say each piece in words where nothing can be drawn. What the rows hold comes from pane.ts and crew.ts; no
// `$` here (P-017), a press is a callback.
import type { Elements } from 'claude-code'
import type { RouteChoice } from '../types'
import { drawnButton } from './core/drawnbutton.mjs'
import { MOD_ICONS } from './core/icons-mods.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import type { Hue } from './core/trail.mjs'
import type { crewPaneRows } from './crew'
import type { Pref } from './judge'
import { cardsOf, figuresOf, summaryOf } from './pane'
import type { Card, Lists } from './pane'
import { trailDraw } from './trail-draw'
import type { TrailAct, TrailHow } from './trail-draw'
import { pick } from './trail-how'
import { trailRows } from './trail-rows'
import type { TrailStop } from './trail-rows'

type Table = Elements['desktop'] | Elements['terminal'] | Elements['vscode']

export type ChoicesPane = {
  list: readonly RouteChoice[]
  prices: Lists
  /** How many of the newest choices the pane has place for. */
  room: number
  /** Why the mod does not judge now, '' when it does. */
  why: string
  /** The model of every tier, in one sentence. */
  tiers: string
  isOn: boolean
  pref: Pref
  /** What the preference is about, in one sentence. */
  prefAbout: string
  onOn: () => void
  onPref: (p: Pref) => void
}

const HUE: Readonly<Record<Card['tone'], Hue>> = { ok: 'green', quiet: 'stone', bad: 'clay' }
const TONE = { ok: 'ok', quiet: 'm', bad: 'bad' } as const
const COLOR = { ok: 'success', quiet: 'inactive', bad: 'error' } as const
const PREFS: readonly { key: string, pref: Pref, label: string, icon: TrailAct['icon'] }[] = [
  { key: 'pref-ask', pref: 'ask', label: 'Ask me', icon: 'eye' },
  { key: 'pref-mine', pref: 'mine', label: 'Always mine', icon: 'pin' },
  { key: 'pref-sug', pref: 'suggestion', label: 'Always suggestion', icon: 'push' },
  { key: 'pref-ses', pref: 'session', label: 'Always session model', icon: 'again' },
]

/** `most`: rows that keep their drawing (trail-how.ts, withinBudget). */
export function drawChoices(el: Table, how: TrailHow, p: ChoicesPane, most = Infinity) {
  const { Box, Text } = el
  const k = trailDraw(el, how)
  const cards = cardsOf(p.list, p.prices, p.room)
  const f = figuresOf(p.list, p.prices)
  const stop = (c: Card, i: number): TrailStop => {
    const isDrawn = how.isDrawn && i < most
    return {
      key: c.key,
      isSaid: !isDrawn,
      // The arrow is not among the drawn letters; in words the state stands last, in its colour
      row: { icon: MOD_ICONS.agents!, hue: HUE[c.tone], name: c.title, note: isDrawn ? c.models.replace(' → ', ' to ') : c.models, end: isDrawn ? [] : [{ words: c.word, tone: TONE[c.tone] }], share: null },
      sign: c.sign,
      sides: [],
      under: [
        <Box key="facts" flexDirection="column">
          {isDrawn ? <Text key="state" color={COLOR[c.tone]}>{c.sign} {c.word}</Text> : null}
          {/* The row cuts a long line: who named the model is said whole here */}
          {isDrawn && c.models.includes('(') ? <Text key="models" color="inactive">{c.models}</Text> : null}
          <Text key="why" color="inactive">{c.why}</Text>
          {c.cost !== '' ? <Text key="cost" color="inactive">{c.cost}</Text> : null}
        </Box>,
      ],
    }
  }
  return (
    <Box key="layout" flexDirection="column" paddingX={1} rowGap={1}>
      {k.card('head', {
        icon: MOD_ICONS.router!, hue: p.isOn && !p.why ? 'blue' : 'stone', eyebrow: 'RelAI Model Router', title: 'Subagent models', note: how.isDrawn ? 'A judge fits the model to the task' : summaryOf(p.list, p.prices), tone: 'm',
        acts: [pick(how, { key: 'sw-on', label: p.isOn ? 'Router on' : 'Router off', isOn: p.isOn, icon: 'halt', press: p.onOn })],
      })}
      <Text key="tiers" color="inactive">{p.tiers}</Text>
      {p.why !== '' ? <Text key="why" color="warning">● {p.why}</Text> : null}
      {how.isDrawn ? k.tiles('sums', [
        { key: 'judged', icon: MOD_ICONS.agents!, hue: 'blue', label: 'Judged', value: String(f.judged), note: 'this chat', go: '' },
        { key: 'changed', icon: PANEL_ICONS.done!, hue: 'green', label: 'Changed', value: String(f.changed), note: 'models', go: '' },
        { key: 'cost', icon: PANEL_ICONS.costs!, hue: 'amber', label: 'Judge', value: f.cost, note: 'its cost', go: '' },
      ]) : null}
      {how.isDrawn ? k.heading('pref~h', { icon: PANEL_ICONS.question!, title: 'Named models', count: PREFS.find((x) => x.pref === p.pref)?.label ?? '', isOpen: null }) : null}
      <Text key="pref-t" color="inactive">{p.prefAbout}</Text>
      {k.acts('pref-b', PREFS.map((x) => pick(how, { key: x.key, label: x.label, isOn: x.pref === p.pref, icon: x.icon, press: () => p.onPref(x.pref) })))}
      {cards.length ? null : <Text key="none" color="inactive">No subagents judged yet: each subagent's model choice shows here.</Text>}
      {cards.length && how.isDrawn ? k.heading('list~h', { icon: MOD_ICONS.agents!, title: 'Latest', count: String(cards.length), isOpen: null }) : null}
      {cards.length ? trailRows(el, how, 'list', cards.map(stop)) : null}
    </Box>
  )
}

export type CrewPane = {
  rows: ReturnType<typeof crewPaneRows>
  /** What the rows wait for, in one sentence. */
  about: string
  /** The crew card in the chat still waits for its answer. */
  isOpen: boolean
  onToggle: (id: string) => void
}

export function drawCrew(el: Table, how: TrailHow, p: CrewPane) {
  const { Box, Text } = el
  const k = trailDraw(el, how)
  const stop = (r: CrewPane['rows'][number]): TrailStop => {
    const act: TrailAct | null = r.button !== null && p.isOpen
      ? { key: `${r.key}~p`, label: r.button, icon: r.sign === '✓' ? 'again' : 'push', role: 'calm', press: () => p.onToggle(r.key.slice('crew-'.length)) }
      : null
    return {
      key: r.key,
      row: { icon: MOD_ICONS.agents!, hue: r.sign === '✓' ? 'green' : r.sign === '○' ? 'amber' : 'stone', name: r.title, note: how.isDrawn ? '' : r.state, end: [], share: null },
      sign: r.sign,
      sides: act ? [{ w: how.isDrawn ? drawnButton({ label: act.label, icon: act.icon, role: act.role }).width : 0, el: k.act(act) }] : [],
      under: [
        // Beside a button the row has no room for the whole state
        <Box key="facts" flexDirection="column">
          {how.isDrawn ? <Text key="state" color="text">{r.sign} {r.state}</Text> : null}
          <Text key="why" color="inactive">{r.why}</Text>
        </Box>,
      ],
    }
  }
  return (
    <Box key="layout" flexDirection="column" paddingX={1} rowGap={1}>
      {k.card('head', { icon: MOD_ICONS.router!, hue: p.rows.length && p.isOpen ? 'amber' : 'stone', eyebrow: 'RelAI crew models', title: 'Before the crew starts', note: '', tone: 'm', acts: [] })}
      <Text key="about" color="inactive">{p.about}</Text>
      {p.rows.length ? trailRows(el, how, 'crew', p.rows.map(stop)) : null}
    </Box>
  )
}
