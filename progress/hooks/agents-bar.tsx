// relai-progress: the agents' bar above the prompt (USPRAWNIENIA_PANELU E8, Aneks C). It stands where the progress bar
// stood, only in a session that has agents: closed, one row with the figures of those at work and what each does now;
// open, one line of figures in sections (at work, finished, broken off), as many as fit, and beside them the pressed one
// in words and in the objects of the cache bar: a press changes the words and nothing moves. The rest of a
// swarm, the task and the steps in words are the side pane's, one press away; it never opens itself.
//
// Pure of `$` (P-023 pkt 10): register.tsx passes the element table, the values and what a press does. A figure is an
// image Svg inside a Button card, so a press anywhere on the card counts; its motion is CSS inside the drawing.

import type { Elements, RenderChildren, RenderElement } from 'claude-code'
import type { AgentRun } from './core/agents.mjs'
import { pl, translator } from './core/lang.mjs'
import { EN } from './core/words-agent-pane.mjs'
import { type OpenLayout, cellsOf, openLayout } from './agents-layout'
import { TILE, agentFigureSvg, agentTileSvg, moreTileSvg } from './core/agentfigure.mjs'
import { contextWords, kTokens, modelName, windowOf } from './core/agentcard.mjs'
import { ROLES, mascotGlyph, mascotWords } from './core/mascots.mjs'
import { drawnButton } from './core/drawnbutton.mjs'
import { isDrawable, measure, wordsSvg } from './core/drawntext.mjs'
import { objectRow, rowLayout } from './core/objectrow.mjs'
import { coin, objectWidth, robot, shoe, slurp, stopwatch, type Tone } from './core/slurps.mjs'
import { BAR, KEY } from './core/theme.mjs'
import { barDraw } from './bar-draw'
import type { Tone as WordTone } from './bar-draw'
import { duration, minutes, usd } from './fmt'

type AnyTable = Elements[keyof Elements]
type Cost = { usd: number | null, isPartial: boolean } | null

export type AgentsBar = {
  list: readonly AgentRun[]
  now: number
  columns: number
  isOpen: boolean
  chosen: string // the id of the agent on the card; unknown or '' shows the first one
  cost: (a: AgentRun) => Cost
  onToggle: () => unknown
  onAgent: (id: string) => unknown
  onPane: () => unknown
}

/** The figure's side in the closed row, in CSS px. */
const PX = { row: 44 } as const
/** The objects of the open bar when it is short of room, the first to stay named first. */
const OBJECTS = ['model', 'context', 'cost', 'time', 'steps'] as const
/** CSS px a column takes in the app. */
const PX_PER_COLUMN = 7.5
/** The words' sizes in CSS px. */
const SIZE = { label: 13, title: 12, name: 13.5, live: 12 } as const
/** Of the words under the figures, in CSS px: who the agent is, and the objects beside it; and the two buttons there. */
const UNDER = { who: 200, objects: 330, buttons: 95 } as const
/** Agents with their words in the closed row; more stand as figures alone, past FIGURES as a number. */
const WITH_WORDS = 3
const FIGURES = 8
/** The two buttons of the closed row with their gaps, and the least room worth a name, in CSS px. */
const BUTTONS_PX = 165
const MIN_WORDS_PX = 58
/** Figures that stay in the closed row before the count of agents does. */
const FEW_FIGURES = 5
/** A context past these shares of the model's window reads as worth a look, then as close to its end. */
const CONTEXT = { mid: 0.6, bad: 0.85 } as const
/** The hand of a finished agent's stopwatch goes round once an hour. */
const HOUR = 3_600_000

const tr = translator(EN)

const STATE: Readonly<Record<AgentRun['status'], string>> = { running: pl('działa'), done: pl('skończył'), stopped: pl('przerwany'), failed: pl('błąd') }
const wordOf = (s: AgentRun['status']) => tr(STATE[s])

const STATE_TONE: Readonly<Record<AgentRun['status'], WordTone>> = { running: 'run', done: 'ok', stopped: 'm', failed: 'bad' }
const phaseOf = (a: AgentRun) => (a.at % 997) / 997
/** "Sowa Zofia" → "Zofia": the figure already says it is an owl. */
const shortName = (name: string) => name.split(' ').slice(1).join(' ') || name

/** What an agent does now, or how it ended. */
export function agentLine(a: AgentRun): string {
  if (a.status !== 'running') return `${wordOf(a.status)} · ${stepsWord(a.calls)}`
  return a.tools[a.tools.length - 1]?.live ?? tr`zaczyna`
}

const stepsWord = (n: number) => tr.count(n, 'krok', 'kroki', 'kroków')
const runningWord = (n: number) => tr.noun(n, 'pracuje', 'pracują', 'pracuje')
const endedWord = (n: number) => tr.noun(n, 'skończył', 'skończyli', 'skończyło')
const brokenWord = (n: number) => tr.noun(n, 'przerwany', 'przerwani', 'przerwanych')

/** "2 pracują · 3 skończyło · 1 przerwany" */
export function agentsSummary(list: readonly AgentRun[]): string {
  const running = list.filter((a) => a.status === 'running').length
  const ended = list.filter((a) => a.status === 'done').length
  const broken = list.length - running - ended
  return [
    ...(running ? [`${running} ${runningWord(running)}`] : []),
    ...(ended ? [`${ended} ${endedWord(ended)}`] : []),
    ...(broken ? [`${broken} ${brokenWord(broken)}`] : []),
  ].join(' · ')
}

/** Those at work first, the newest first in each half. */
export function barOrder(list: readonly AgentRun[]): AgentRun[] {
  const newest = [...list].reverse()
  return [...newest.filter((a) => a.status === 'running'), ...newest.filter((a) => a.status !== 'running')]
}

const timeOf = (a: AgentRun, now: number) => (a.endedAt ?? now) - a.at

/** The figures of one agent as the cache bar's objects: time, steps, context, cost, model. The full words are in their titles. */
export function agentObjects(a: AgentRun, now: number, cost: Cost) {
  const ms = timeOf(a, now)
  const time = ms < 60_000 ? duration(ms) : ms < HOUR ? minutes(ms) : `${Math.floor(ms / HOUR)}:${String(Math.floor((ms % HOUR) / 60_000)).padStart(2, '0')} h`
  const window = windowOf(a.model)
  const used = a.context / window
  const tone: Tone = !a.context ? 'none' : used >= CONTEXT.bad ? 'bad' : used >= CONTEXT.mid ? 'mid' : 'ok'
  const isPriced = cost !== null && cost.usd !== null
  const price = isPriced ? usd(cost.usd) : tr`brak`
  return [
    { key: 'time', drawing: stopwatch(Math.max(0, Math.min(1, ms / HOUR)), 'ok'), width: objectWidth('cache'), label: tr`czas`, value: time, tone: 'ok' as Tone, title: a.status === 'running' ? tr`Pracuje od ${duration(ms)}` : tr`Pracował ${duration(ms)}` },
    { key: 'steps', drawing: shoe(), width: objectWidth('steps'), label: tr`kroki`, value: String(a.calls), tone: 'ok' as Tone, title: tr`${stepsWord(a.calls)}: tyle razy użył narzędzia` },
    { key: 'context', drawing: slurp('ctx', a.context ? Math.max(0, 1 - used) : null, tone), width: objectWidth('ctx'), label: tr`kontekst`, value: a.context ? kTokens(a.context) : tr`brak`, tone, title: contextWords(a.context, a.model) },
    { key: 'cost', drawing: coin(), width: objectWidth('cost'), label: tr`koszt`, value: price, tone: isPriced ? 'ok' as Tone : 'none' as Tone, title: isPriced ? `${tr`${price} według cennika API`}${cost.isPartial ? tr`, część kroków bez ceny` : ''}` : tr`Koszt: brak pomiaru` },
    { key: 'model', drawing: robot(), width: objectWidth('model'), label: tr`model`, value: modelName(a.model).split(' · ')[0]!, tone: 'ok' as Tone, title: tr`Model: ${modelName(a.model)}` },
  ]
}

export function agentsBar(el: AnyTable, isGui: boolean, p: AgentsBar): RenderElement {
  const { Box, Text, Button } = el
  const { say, button, Svg } = barDraw(el, isGui, { wordsSvg, isDrawable, drawnButton, key: KEY })
  /** A press on agents: a drawing inside the button that says it in full, or a few words alone where the bar is words. */
  const pressable = (key: string, label: string, short: string, onPress: () => unknown, inside: RenderChildren): RenderChildren =>
    (Svg ? <Button key={key} plain label={label} onPress={onPress}>{inside}</Button> : <Button key={key} plain label={short} onPress={onPress} />)
  const all = barOrder(p.list)
  const running = all.filter((a) => a.status === 'running')
  const done = all.filter((a) => a.status === 'done')
  const broken = all.filter((a) => a.status === 'stopped' || a.status === 'failed')
  const words = { running: runningWord(running.length), done: endedWord(done.length), broken: brokenWord(broken.length) }
  const titled = (key: keyof typeof words, list: readonly AgentRun[]) => ({ count: list.length, title: (measure(`${list.length}  ${words[key]}`, SIZE.title) + 4) / PX_PER_COLUMN })
  const lay: OpenLayout = openLayout(p.columns, { running: titled('running', running), done: titled('done', done), broken: titled('broken', broken) })

  const figure = (a: AgentRun, px: number) => {
    const role = ROLES[a.role] ?? ROLES.worker
    if (Svg) {
      return <Box key="figure" flexShrink={0}><Svg source={agentFigureSvg(a.role, a.hue, { status: a.status, phase: phaseOf(a), px })} alt={tr`${a.name}, ${mascotWords(role.animal)} — ${mascotWords(role.role)}, ${wordOf(a.status)}`} width={px} height={px} /></Box>
    }
    return <Box key="figure" flexShrink={0}><Text color={a.status === 'running' ? KEY.running : KEY.muted}>{mascotGlyph(a.status === 'running')[0]}</Text></Box>
  }

  // ---------- the closed row ----------
  // Everything is counted in px from the letters' own widths, so no words run over a figure (live 2026-12-23)
  // The drawn bar needs no name: its figures say what it is. The bar of words says it in the column of the others
  const hasLabel = !Svg && p.columns >= BAR.narrow
  const summary = agentsSummary(p.list)
  const summaryPx = measure(summary, SIZE.live) + 10
  const rowPx = (p.columns - 2 - (hasLabel ? BAR.labelColumn + 2 : 0)) * PX_PER_COLUMN - BUTTONS_PX
  const shownInRow = running.length ? running : all
  const FIGURE_PX = PX.row + 8
  const wordsPx = (px: number) => Math.floor(px / Math.max(1, running.length)) - FIGURE_PX - 8
  const isFewRunning = running.length > 0 && running.length <= WITH_WORDS
  const placesIn = (px: number) => Math.min(FIGURES, Math.floor((px - (shownInRow.length > FIGURES ? 40 : 0)) / FIGURE_PX))
  // Short of room the count of agents gives way first: it stands again over the sections of the open bar
  const hasSummary = isFewRunning ? wordsPx(rowPx - summaryPx) >= MIN_WORDS_PX : placesIn(rowPx - summaryPx) >= Math.min(shownInRow.length, FEW_FIGURES)
  const roomPx = rowPx - (hasSummary ? summaryPx : 0)
  const forWords = wordsPx(roomPx)
  const hasWords = isFewRunning && forWords >= MIN_WORDS_PX
  const row = shownInRow.slice(0, hasWords ? WITH_WORDS : Math.max(1, placesIn(roomPx))).map((a) => (
    <Box key={`in-${a.id}`} flexShrink={0}>
      {pressable(`agent-${a.id}`, `${a.name}: ${agentLine(a)}`, shortName(a.name), () => p.onAgent(a.id), (
        <Box flexDirection="row" alignItems="center" columnGap={1}>
          {figure(a, PX.row)}
          {hasWords
            ? <Box key="words" flexDirection="column" width={Math.ceil(Math.min(forWords, 190) / PX_PER_COLUMN)}>
                {say('name', [{ words: measure(a.name, SIZE.name) > forWords ? shortName(a.name) : a.name, tone: 't' }], SIZE.name, forWords)}
                {say('live', [{ words: agentLine(a), tone: 'm' }], SIZE.live, Math.min(forWords, 184))}
              </Box>
            : null}
        </Box>
      ))}
    </Box>
  ))
  const more = shownInRow.length - row.length

  // The toggle keeps its corner, top right, in both states; open, the pane's button stands under it
  const toggle = button({ key: 'agents-toggle', role: 'main', onPress: p.onToggle, ...(p.isOpen ? { label: tr`Zwiń`, icon: 'up', title: tr`Zwiń pasek agentów` } : { label: tr`Rozwiń`, icon: 'down', title: tr`Rozwiń pasek agentów` }) })
  const toPane = button({ key: 'agents-pane', label: 'Panel', icon: 'pane', role: 'calm', title: tr`Otwórz panel agentów`, onPress: p.onPane })
  const controls = p.isOpen
    ? <Box key="controls" flexDirection="column" alignItems="flex-start" rowGap={isGui ? 0.2 : 0} flexShrink={0}>{toggle}{toPane}</Box>
    : <Box key="controls" flexDirection="row" alignItems="center" columnGap={1} flexShrink={0}>
        {hasSummary ? say('summary', [{ words: summary, tone: 'm' }], SIZE.live) : null}
        {toPane}
        {toggle}
      </Box>

  // ---------- the open bar ----------
  const chosen = all.find((a) => a.id === p.chosen) ?? all[0]

  const tile = (a: AgentRun) => (
    <Box key={`slot-${a.id}`} flexShrink={0}>
      {pressable(`tile-${a.id}`, `${a.name}, ${mascotWords((ROLES[a.role] ?? ROLES.worker).role)}: ${agentLine(a)}`, `${a === chosen ? '▸' : ''}${shortName(a.name)}`, () => p.onAgent(a.id),
        Svg ? <Svg source={agentTileSvg(a.role, a.hue, { status: a.status, phase: phaseOf(a), caption: shortName(a.name), isChosen: a === chosen })} alt={`${a.name}, ${wordOf(a.status)}`} width={TILE.width} height={TILE.height} /> : null)}
    </Box>
  )
  const section = (key: keyof typeof words, tone: WordTone, list: readonly AgentRun[], room: number) => {
    if (!list.length) return null
    const shown = list.length > room ? list.slice(0, room - 1) : list
    const rest = list.length - shown.length
    const cells = cellsOf(shown.length + (rest ? 1 : 0))
    return (
      <Box key={`section-${key}`} flexDirection="column" {...(Svg ? { flexShrink: 0 } : { flexShrink: 1 })}>
        {say('title', [{ words: String(list.length), tone }, { words: words[key], tone: 'm' }], SIZE.title, lay.isCut ? cells * PX_PER_COLUMN : undefined)}
        <Box key="tiles" flexDirection="row" {...(Svg ? { width: cells } : { flexWrap: 'wrap' as const, columnGap: 1 })}>
          {shown.map(tile)}
          {rest
            ? pressable(`more-${key}`, tr`Jeszcze ${rest} w panelu`, tr`+${rest} w panelu`, p.onPane,
                Svg ? <Svg source={moreTileSvg(rest, tr`w panelu`)} alt={tr`jeszcze ${rest} w panelu`} width={TILE.width} height={TILE.height} /> : null)
            : null}
        </Box>
      </Box>
    )
  }
  const ofRunning = section('running', 'run', running, lay.room.running)
  const ofDone = section('done', 'ok', done, lay.room.done)
  const ofBroken = section('broken', 'bad', broken, lay.room.broken)
  const sections = <Box key="sections" flexDirection="row" columnGap={lay.gap} {...(Svg ? { flexShrink: 0 } : { flexWrap: 'wrap' as const, flexShrink: 1 })}>{ofRunning}{ofDone}{ofBroken}</Box>

  /** The chosen agent in words: who it is and what it does now; then its figures as objects, as many as one row takes. */
  const who = (a: AgentRun, maxPx: number) => (
    <Box key="who" flexDirection="column" flexShrink={1} flexGrow={1}>
      {say('name', [{ words: a.name, tone: 't' }, { words: mascotWords((ROLES[a.role] ?? ROLES.worker).role), tone: 'm' }], SIZE.name, maxPx)}
      {a.status === 'running'
        ? say('now', [{ words: tr`teraz:`, tone: 'run' }, { words: agentLine(a), tone: 't' }], SIZE.live, maxPx)
        : say('now', [{ words: wordOf(a.status), tone: STATE_TONE[a.status]! }], SIZE.live, maxPx)}
    </Box>
  )
  const figures = (a: AgentRun, maxPx: number) => {
    const objects = agentObjects(a, p.now, p.cost(a))
    if (!Svg) return <Text key="figures" color={KEY.muted} wrap="wrap">{objects.map((o) => `${o.label} ${o.value}`).join(' · ')}</Text>
    const of = (count: number) => objects.filter((o) => OBJECTS.slice(0, count).some((k) => k === o.key))
    let count = OBJECTS.length
    while (count > 1 && rowLayout(of(count), maxPx).rows.length > 1) count -= 1
    const drawn = objectRow(of(count), maxPx)
    return <Box key="figures" flexDirection="column"><Svg isInteractive source={drawn.svg} alt={objects.map((o) => `${o.label} ${o.value}`).join(', ')} height={drawn.height} /></Box>
  }

  const label = hasLabel ? <Box key="label" width={BAR.labelColumn} flexShrink={0}>{say('own', [{ words: tr`agenci`, tone: 'm' }], SIZE.label)}</Box> : null
  const cardPx = Math.floor(lay.words * PX_PER_COLUMN)
  if (p.isOpen && chosen) {
    const card = `card-${chosen.id}`
    // Under the figures the objects stand beside the words too, while they fit: a line less
    const forObjects = cardPx - UNDER.buttons - UNDER.who
    if (lay.isUnder && Svg && forObjects >= UNDER.objects) {
      return (
        <Box key="relai-agents-bar" flexDirection="column" paddingX={1} rowGap={0.2}>
          {sections}
          <Box key={card} flexDirection="row" alignItems="center" columnGap={lay.gap}>
            {who(chosen, UNDER.who)}
            <Box key="beside" flexDirection="column" flexShrink={0} width={Math.floor(forObjects / PX_PER_COLUMN) - lay.gap}>{figures(chosen, forObjects - 2 * lay.gap * PX_PER_COLUMN)}</Box>
            {controls}
          </Box>
        </Box>
      )
    }
    return lay.isUnder
      ? (
        <Box key="relai-agents-bar" flexDirection="column" paddingX={1} rowGap={isGui ? 0.2 : 0}>
          {sections}
          <Box key={card} flexDirection="column" rowGap={isGui ? 0.2 : 0}>
            <Box key="top" flexDirection="row" alignItems="center" columnGap={lay.gap}>{who(chosen, cardPx - UNDER.buttons)}{controls}</Box>
            {figures(chosen, cardPx)}
          </Box>
        </Box>
      )
      : (
        <Box key="relai-agents-bar" flexDirection="row" alignItems="center" columnGap={lay.gap} paddingX={1}>
          {label}
          {sections}
          <Box key={card} flexDirection="column" flexShrink={Svg ? 0 : 1} {...(Svg ? { width: lay.words } : {})}>{who(chosen, cardPx)}{figures(chosen, cardPx)}</Box>
          <Box key="rest" flexGrow={1} />
          {controls}
        </Box>
      )
  }
  return (
    <Box key="relai-agents-bar" flexDirection="row" alignItems="center" columnGap={2} paddingX={1}>
      {label}
      <Box key="row" flexDirection="row" alignItems="center" columnGap={1} flexGrow={1} flexShrink={1} width={0}>
        {row}
        {more > 0 ? say('more', [{ words: `+${more}`, tone: 'm' }], SIZE.name) : null}
      </Box>
      {controls}
    </Box>
  )
}
