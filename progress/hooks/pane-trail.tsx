// relai-progress: the RelAI Agents pane in the trail look (NOWY_WYGLAD E4; DESIGN.md 4.1b), on the desktop that holds
// drawings in buttons. Every agent is a stop: its figure in a ring on the road, beside it who it is, what it was asked,
// what it does now and its figures; its steps unfold in place. The data, the keys and the presses are those of
// pane-agents.tsx, which stays for the terminal, VS Code, an older app and a list too heavy to draw. No `$` here (P-023).

import type { Elements, RenderChildren } from 'claude-code'
import type { AgentRun } from './core/agents.mjs'
import { kindWord } from './core/agents.mjs'
import { translator } from './core/lang.mjs'
import { EN } from './core/words-agent-pane.mjs'
import { contextWords, modelName, nameSvg } from './core/agentcard.mjs'
import { agentFigureSvg } from './core/agentfigure.mjs'
import { MOD_ICONS } from './core/icons-mods.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { AGENT_HUES, CARD_BAR, ROLES, cardBarSvg, mascotWords } from './core/mascots.mjs'
import { KEY, twoTone } from './core/theme.mjs'
import { INK, blank, isPlain, pen, stop } from './core/trailkit.mjs'
import type { Hue, PanelIcon } from './core/trail.mjs'
import { clip, duration, tokens } from './fmt'
import { GROUP_LIMIT, agentsTime, groupOf, groupWord, moneyOf, statusWord } from './pane-agents'
import type { AgentsPane, GroupKey } from './pane-agents'
import { trailDraw } from './trail-draw'
import type { TrailHow } from './trail-draw'

/**
 * How much of a heavy session is drawn: figures of the newest agents, agents a group. The caller tries them in turn;
 * figures go first, as an agent without one still says everything.
 */
export type Room = { figures: number, rows: number }
export const ROOMS: readonly Room[] = [{ figures: 10, rows: GROUP_LIMIT }, { figures: 6, rows: GROUP_LIMIT }, { figures: 3, rows: GROUP_LIMIT }, { figures: 3, rows: 6 }]

const tr = translator(EN)
const STOP = 52 // px of a stop: the ring with the figure in it
const PET = 42 // px of the figure
const BESIDE = 12 // px between the road and the words
const ROAD_TALL = 4000 // px: the engine takes 4096, so a long road is laid in two pieces; the box over it cuts the rest
const FRAME_COLUMNS = 4 // the frame of a card: its line and a column of margin on both sides
const CHEVRON_PX = 24

const STATUS_KEY: Readonly<Record<AgentRun['status'], string>> = { running: KEY.running, done: KEY.done, stopped: KEY.muted, failed: KEY.failed }
const STATUS_HUE: Readonly<Record<AgentRun['status'], Hue>> = { running: 'amber', done: 'green', stopped: 'stone', failed: 'clay' }
const GROUP_ICON: Readonly<Record<GroupKey, PanelIcon>> = { running: PANEL_ICONS.working!, done: PANEL_ICONS.done!, broken: PANEL_ICONS.error! }
const GROUPS: readonly GroupKey[] = ['running', 'done', 'broken']
const NBSP = String.fromCharCode(0xa0)
/** A figure stays with its word when a narrow pane wraps the line. */
const whole = (words: string) => words.replaceAll(' ', NBSP)

const roadSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${STOP}" height="${ROAD_TALL}"><style>:root{--road:#59647c}@media (prefers-color-scheme:light){:root{--road:#a7b0c0}}</style>`
  + `<g fill="none"><path d="M${STOP / 2} 0V${ROAD_TALL}" stroke="${INK}" stroke-width="8"/><path d="M${STOP / 2} 0V${ROAD_TALL}" stroke="var(--road)" stroke-width="5"/>`
  + `<path d="M${STOP / 2} 0V${ROAD_TALL}" stroke="#fff" stroke-opacity=".35" stroke-dasharray="2.6 3.2"/></g></svg>`

// The ring hides the road behind the figure; the figure is the one of the bar above the prompt. Past the figures an
// agent has the first letter of its name. The drawing is wider than the ring by the space before the words
function stopSvg(a: AgentRun, hasFigure: boolean): string {
  const p = pen()
  const first = a.name.slice(0, 1)
  const letter = !hasFigure && isPlain([first]) ? p.say(first, 20, STOP / 2, STOP / 2 + 7, 'var(--t)', { at: 'mid' }) : ''
  const ring = p.done(STOP + BESIDE, STOP, stop(STOP / 2, STOP / 2, STOP / 2 - 2, STATUS_HUE[a.status]) + letter)
  if (!hasFigure) return ring
  // Two agents in step would look like one animation: each starts at its own place in the round
  const figure = agentFigureSvg(a.role, a.hue, { status: a.status, phase: (a.at % 997) / 997, px: PET })
  return ring.replace('</svg>', `${figure.replace('<svg ', `<svg x="${(STOP - PET) / 2}" y="${(STOP - PET) / 2 - 1}" `)}</svg>`)
}

export function trailAgents(el: Elements['desktop'], how: TrailHow, p: AgentsPane, room: Room): RenderChildren {
  const { Box, Text, Button, Svg } = el
  const k = trailDraw(el, how)
  const isBoxed = p.frame === 'box'
  const px = how.px - (isBoxed ? FRAME_COLUMNS * 7.5 : 0)
  let figuresLeft = room.figures

  const agent = (a: AgentRun, isLast: boolean) => {
    const hasFigure = figuresLeft > 0
    if (hasFigure) figuresLeft -= 1
    const role = ROLES[a.role] ?? ROLES.worker!
    const isRunning = a.status === 'running'
    const isOpen = p.openSteps.includes(a.id)
    const older = a.calls - a.tools.length
    const name = hasFigure ? nameSvg(a.name, Math.max(60, px - STOP - BESIDE - CHEVRON_PX)) : null
    const cells = [[tr`Model`, modelName(a.model)], [tr`Kroki`, String(a.calls)], [tr`Koszt`, moneyOf(a, p.cost(a))], [tr`Czas`, duration((a.endedAt ?? p.now) - a.at)]] as const
    const words = (
      <Box key="words" flexDirection="column" flexGrow={1} width={0} paddingBottom={isBoxed || isLast ? 0 : 1}>
        <Box key="head" flexDirection="row" columnGap={1}>
          <Box key="who" flexDirection="column" flexGrow={1} width={0}>
            {name
              ? <Box key="name" flexDirection="row" overflow="hidden"><Svg source={name.svg} alt={a.name} width={name.width} height={name.height} /></Box>
              : <Text key="name" bold color={KEY.text} wrap="truncate">{a.name}</Text>}
            <Text key="role" color={KEY.muted}>{`${mascotWords(role.role)} · `}<Text bold color={STATUS_KEY[a.status]}>{whole(statusWord(a.status))}</Text></Text>
          </Box>
          {a.tools.length ? <Box key="open" flexShrink={0}><Button key={`steps-${a.id}`} plain label={isOpen ? '▴' : '▾'} onPress={() => p.onSteps(a.id)} /></Box> : null}
        </Box>
        <Text key="task" color={KEY.text} wrap="wrap">{clip(a.description || a.type, 160)}</Text>
        {isRunning ? <Text key="now" bold color={KEY.running} wrap="wrap">{`▶ ${a.tools[a.tools.length - 1]?.live ?? tr`zaczyna`}`}</Text> : null}
        <Text key="figures" color={KEY.muted} wrap="wrap">
          {cells.flatMap(([label, value], i) => [`${i ? ' · ' : ''}${label}${NBSP}`, <Text bold color={KEY.text}>{whole(value)}</Text>])}
        </Text>
        {isRunning ? <Box key="bar" flexDirection="column"><Svg source={twoTone(cardBarSvg(a.status, a.hue, Math.max(60, px - STOP - BESIDE), a.id, true))} alt={statusWord(a.status)} height={CARD_BAR.height} /></Box> : null}
        {/* One Text a step: an agent keeps forty of them, and every element counts against the tree */}
        {isOpen ? [
          <Text key="context" color={KEY.muted} wrap="wrap">{contextWords(a.context, a.model)}</Text>,
          ...(older > 0 ? [<Text key="older" color={KEY.muted}>{tr`${older} starszych kroków nie zachowano`}</Text>] : []),
          ...a.tools.map((s, i) => <Text key={`s-${i}`} color={KEY.text} wrap="wrap">{[kindWord(s.kind), s.label, s.dim].filter(Boolean).join(' · ')}</Text>),
        ] : []}
      </Box>
    )
    const hue = AGENT_HUES[a.hue % AGENT_HUES.length]
    const ring = <Svg source={stopSvg(a, hasFigure)} alt={hasFigure ? tr`${a.name}, ${mascotWords(role.animal)} — ${mascotWords(role.role)}, kolor ${mascotWords(hue?.name ?? '')}` : mascotWords(role.role)} width={STOP + BESIDE} height={STOP} />
    // The road is an absolute layer, painted over plain elements: a ring is a layer too, later in the tree. As one it
    // also stays at the top of its agent, where a plain drawing would be centred beside the words
    return (
      <Box key={`agent-${a.id}`} flexDirection="row" {...(isBoxed ? { borderStyle: 'round' as const, borderColor: isRunning ? KEY.running : 'subtle', paddingX: 1 } : {})}>
        <Box key="pet" flexShrink={0}><Svg key="room" source={blank(STOP + BESIDE, STOP)} alt="" width={STOP + BESIDE} height={STOP} /><Box key="over" position="absolute" top={0} left={0}>{ring}</Box></Box>
        {words}
      </Box>
    )
  }

  // One road for a group, behind every agent but the last: it ends at the last stop, whatever unfolds on the way
  const road = (shown: readonly AgentRun[]) => {
    const all = shown.map((a, i) => agent(a, i === shown.length - 1))
    if (isBoxed || all.length < 2) return <Box key="agents" flexDirection="column" rowGap={isBoxed ? 1 : 0}>{all}</Box>
    return (
      <Box key="agents" flexDirection="column">
        <Box key="way" flexDirection="column">
          <Box key="road" position="absolute" top={0} bottom={0} left={0} overflow="hidden" flexDirection="column">
            {[0, 1].map((i) => <Svg key={`road-${i}`} source={roadSvg} alt={tr`droga między agentami`} width={STOP} height={ROAD_TALL} />)}
          </Box>
          {all.slice(0, -1)}
        </Box>
        {all.at(-1)}
      </Box>
    )
  }

  const group = (g: GroupKey): RenderChildren[] => {
    const members = p.list.filter((a) => groupOf(a) === g).reverse()
    if (!members.length) return []
    const isFolded = p.folded.includes(g)
    const shown = isFolded ? [] : members.slice(0, room.rows)
    return [
      <Box key={`group-${g}`} flexDirection="column" rowGap={1}>
        {k.heading(`fold-${g}`, { icon: GROUP_ICON[g], title: groupWord(g), count: String(members.length), isOpen: !isFolded }, () => p.onFold(g))}
        {shown.length ? road(shown) : null}
        {!isFolded && members.length > shown.length ? <Text key="more" color={KEY.muted}>{tr`… jeszcze ${members.length - shown.length} starszych`}</Text> : null}
      </Box>,
    ]
  }

  // Said under the figure of a tile, where a narrow one does not cut it
  const partial = tr` (suma częściowa)`
  const count = p.list.length
  const running = p.list.filter((a) => a.status === 'running').length
  const time = agentsTime(p.list, p.now)
  return (
    <Box key="relai-agents" flexDirection="column" rowGap={1}>
      {k.card('top', {
        icon: MOD_ICONS.agents!, hue: running ? 'amber' : 'blue', eyebrow: tr`Agenci sesji`, tone: running ? 'run' : 'm',
        title: count ? tr`${count} ${tr.noun(count, 'agent', 'agentów', 'agentów')} w tej sesji` : tr`Nie ma jeszcze agentów`,
        note: count ? tr`${running} działa, ${count - running} zakończonych` : tr`Ta sesja nie uruchomiła jeszcze żadnego subagenta.`,
        acts: count ? [{ key: 'frame-switch', label: tr`Układ: ${isBoxed ? tr`ramki` : tr`droga`} · zmień`, icon: 'pane', role: 'calm', press: p.onFrame }] : [],
      })}
      {count ? k.tiles('tiles', [
        { key: 'tile-cost', icon: PANEL_ICONS.costs!, hue: 'amber', label: tr`Koszt agentów`, value: p.sum.replace(partial, ''), note: p.sum.endsWith(partial) ? tr`suma częściowa` : '', go: '' },
        { key: 'tile-context', icon: PANEL_ICONS.docs!, hue: 'blue', label: tr`Kontekst agentów (suma)`, value: tokens(p.list.reduce((s, a) => s + a.context, 0)), note: '', go: '' },
        ...(time ? [{ key: 'tile-time', icon: PANEL_ICONS.today!, hue: 'teal' as const, label: tr`Czas pracy`, value: time, note: '', go: '' }] : []),
      ]) : null}
      <Text key="about" color={KEY.muted} wrap="wrap">{p.about}</Text>
      {GROUPS.flatMap(group)}
    </Box>
  )
}
