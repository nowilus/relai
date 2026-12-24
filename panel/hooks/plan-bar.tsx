// relai-panel: the plan bar on a surface that draws (USPRAWNIENIA_PANELU E8, Aneks C): the stages as a winding road, each
// a button, and beside it the pressed one in words — its name, how far it is — and the next step of the session. The bar
// is as low as the road: the words stand in its three lines, and give way by what matters least, never by a line more.
// The terminal and the mobile apps keep the text bar of band.tsx, which also holds the words both bars say.
//
// Pure of `$` (P-023 pkt 10): register.tsx passes the element table, the session's work and what a press does. The layout
// is counted from the letters' own widths, in cells, because no layout engine answers here.

import type { Elements, RenderChildren, RenderElement } from 'claude-code'
import { barDraw } from './bar-draw'
import type { BarButton, Tone, Words } from './bar-draw'
import { askingWords, hintOf } from './band'
import type { NextRow, Waiting } from './band'
import type { Work } from './focus'
import { language, translator, pl } from './core/lang.mjs'
import { EN } from './core/words-bar.mjs'
import type { ActionKey } from './next-step'
import { cardTitle, hasWarning } from './core/decisions.mjs'
import { drawnButton, type ButtonIcon } from './core/drawnbutton.mjs'
import { fit, isDrawable, measure, wordsSvg, wrap } from './core/drawntext.mjs'
import { statusWords } from './core/plan-state.mjs'
import type { Stage } from './core/plan-state.mjs'
import { placeBar, placeUnder, roadTiles, type BarSize } from './plan-road'
import { signpost } from './core/signpost.mjs'
import { STAGE_TILE, pointsPipe, stageTileSvg, type StageState } from './core/stageart.mjs'
import { KEY } from './core/theme.mjs'

type AnyTable = Elements[keyof Elements]
/** The boxes of the stage in progress, ticked and all; null when they were not read. */
export type Points = { stage: string, done: number, total: number } | null
export type PlanBar = {
  columns: number
  work: Work
  waiting: Waiting | null
  next: NextRow | null
  points: Points
  chosen: string // the pressed stage; '' the one the session is at
  project: { name: string, branch: string | null } | null // the folder this window is in; null before it is read
  onStage: (id: string) => unknown
  onPane: () => unknown // "Panel": the pane, as it was left (E4, U11)
}

const tr = translator(EN)
const PX_PER_COLUMN = 7.5
/** Cells of one stage with the app's air round a button. */
const TILE_CELLS = STAGE_TILE.width / PX_PER_COLUMN + 0.1
/** Cells the words take beside the road (plan-road.ts). */
const PLACE: BarSize = { tile: TILE_CELLS, gap: 2, few: 5, stage: { least: 34, most: 60 }, step: { least: 46, most: 72 }, both: 41 }
/** CSS px of the signpost: at most, and its share of a window that has no words beside the road. */
const SIGN = { least: 60, most: 132, share: 0.28 } as const
/** Tiles of the shortest road (plan-road.ts). */
const LEAST_TILES = 4
/** What the signpost may take in `full` cells, `whole` of them left of "Panel": all that the shortest road and the words leave beside them, else its share. */
function signPx(whole: number, stages: number, full: number): number {
  const beside = (Math.floor(whole - PLACE.gap - PLACE.both - Math.min(stages, PLACE.few - 1) * TILE_CELLS) - 1) * PX_PER_COLUMN
  const byRoad = stages ? (full - Math.min(stages, LEAST_TILES) * TILE_CELLS) * PX_PER_COLUMN : SIGN.most
  return Math.floor(Math.min(SIGN.most, byRoad, stages && beside >= SIGN.least ? beside : Math.max(SIGN.least, whole * PX_PER_COLUMN * SIGN.share)))
}
/** CSS px between two things on one line, and of the pipe that shows the points. */
const GAP_PX = 9
const PIPE = { most: 340, least: 48 } as const
/** Lines at most of what is said, so what a press came to is read whole; and the least room for words beside buttons. */
const LINES = 3
const LEAST_WORDS_PX = 170
/** CSS px beside the signpost worth a line of words. */
const LEAST_BESIDE_PX = 110
/** CSS px a mention of another plan needs to say anything at the end of a line. */
const LEAST_MENTION_PX = 48
const SIZE = { title: 11, name: 13.5, words: 12 } as const

const ICON: Readonly<Record<ActionKey, ButtonIcon>> = { pick: 'list', start: 'play', open: 'beside', show: 'eye', commit: 'push', session: 'beside' }
const STATE: Readonly<Record<string, StageState>> = { ZREALIZOWANY: 'done', POMINIĘTY: 'skipped', 'W TOKU': 'now', 'GOTOWY DO STARTU': 'ready' } // pl:read
const NOTE: Readonly<Record<StageState, string>> = { done: pl('zamknięty'), skipped: pl('pominięty'), now: pl('w toku'), ready: pl('gotowy do startu'), wait: pl('czeka') }
const NOTE_TONE: Readonly<Record<StageState, Tone>> = { done: 'ok', skipped: 'm', now: 'here', ready: 'run', wait: 'm' }
const STEP_TONE = { info: 't', ok: 'ok', error: 'bad' } as const

type Own = Extract<Work['plan'], { kind: 'ok' }>

/** A stage as the road shows it; the one this session runs counts as in progress before its row says so. */
export function stateOf(w: Work, plan: Own, s: Stage): StageState {
  if (w.focus?.kind === 'plan' && s.id === plan.stage?.id && s.status !== 'ZREALIZOWANY') return 'now'
  return STATE[s.status] ?? 'wait'
}

/** The next step as both layouts draw it: the words, what stands after the buttons, and the buttons. */
type StepView = { key: string, wordsKey: string, words: string, tone: Tone, hint: string, lines: number, buttons: BarButton<ButtonIcon>[] }

function stepView(waiting: Waiting | null, next: NextRow | null): StepView | null {
  if (waiting) {
    const yes: BarButton<ButtonIcon> = hasWarning(waiting.card)
      ? { key: 'band-see', label: tr`Zobacz`, icon: 'eye', role: 'main', onPress: waiting.see }
      : { key: 'band-yes', label: tr`Tak`, icon: 'yes', role: 'main', onPress: () => waiting.decide('tak') }
    return { key: 'band-confirm', wordsKey: 'band-chip', words: hasWarning(waiting.card) ? tr`Karta czeka z ostrzeżeniem: ${cardTitle(waiting.card.title)}` : tr`Karta czeka: ${cardTitle(waiting.card.title)}`, tone: 'run', hint: hintOf(waiting.card), lines: LINES,
      buttons: [yes, { key: 'band-no', label: tr`Nie`, icon: 'no', role: 'calm', onPress: () => waiting.decide('nie') }] }
  }
  if (!next) return null
  const { step } = next
  const isPick = step.kind === 'pick'
  return { key: isPick ? 'band-focus' : 'band-next', wordsKey: isPick ? 'band-focus-chip' : 'band-next-words', words: step.words, tone: STEP_TONE[step.tone]!, hint: '',
    lines: step.tone === 'info' && step.actions[0]?.key === 'session' ? 1 : LINES, // another session's title may be cut
    buttons: step.actions.map((a) => ({ key: `band-${a.key}`, label: a.label.replace(/…$/, ''), icon: ICON[a.key], role: 'main', onPress: () => next.press(a.key) })) }
}

const buttonsPx = (list: readonly BarButton<ButtonIcon>[]) => list.reduce((sum, b) => sum + drawnButton(b).width + GAP_PX, -GAP_PX)

export function planBar(el: AnyTable, p: PlanBar): RenderElement {
  const { Box, Button } = el
  const { say, button, Svg } = barDraw(el, true, { wordsSvg, isDrawable, drawnButton, key: KEY })
  const { work: w, waiting, next } = p
  // "Panel" keeps the bar's right end at any width and in any state; where the words stand under the road it has no
  // column of its own and ends the line of the plan's title, else of the stage, else the step's buttons: no line more
  const pane: BarButton<ButtonIcon> = { key: 'band-pane', label: 'Panel', icon: 'pane', role: 'calm', title: tr`Otwórz panel RelAI`, onPress: p.onPane }
  const paneCells = Math.ceil(drawnButton(pane).width / PX_PER_COLUMN)
  const full = p.columns - 2
  const whole = full - paneCells - PLACE.gap
  const atEnd = (content: RenderChildren) => (
    <Box key="relai-band-frame" flexDirection="row" alignItems="center" justifyContent="space-between" columnGap={PLACE.gap} paddingX={1}>
      {content}
      <Box key="to-pane" flexShrink={0}>{button(pane)}</Box>
    </Box>
  )
  const step = stepView(waiting, next)
  const isPicking = !waiting && next?.step.kind === 'pick'

  // ---------- the next step: its words and its buttons, on one line where they fit ----------
  const isOneLine = (s: StepView, maxPx: number) => !s.words || measure(s.words, SIZE.words) + GAP_PX + buttonsPx(s.buttons) <= maxPx
  const drawStep = (s: StepView, maxPx: number, isJoined: boolean): RenderChildren => {
    // Words of more than one line keep the buttons beside them, where there is room: a line less
    const forWords = maxPx - buttonsPx(s.buttons) - GAP_PX
    const isBeside = !isJoined && s.lines > 1 && forWords >= LEAST_WORDS_PX && measure(s.words, SIZE.words) > maxPx
    const wordsPx = isBeside ? forWords : maxPx
    const isRow = isJoined || isBeside
    const hintPx = forWords - (isRow && s.words ? (isBeside ? forWords : measure(s.words, SIZE.words)) + GAP_PX : 0)
    // The app wraps a row only where a width bounds it: buttons too wide for one line would leave the window
    const bound = buttonsPx(s.buttons) > maxPx ? { width: Math.floor(maxPx / PX_PER_COLUMN) } : {}
    return (
      <Box key={s.key} flexDirection={isRow ? 'row' : 'column'} alignItems={isRow ? 'center' : 'flex-start'} columnGap={1} rowGap={0.1} flexShrink={0} {...bound}>
        {s.words
          ? <Box key={s.wordsKey} flexDirection="column" flexShrink={0}>
              {wrap(s.words, SIZE.words, wordsPx, s.lines).map((line, i) => say(`line-${i}`, [{ words: line, tone: s.tone }], SIZE.words, wordsPx))}
            </Box>
          : null}
        <Box key="actions" flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={1}>
          {s.buttons.map(button)}
          {s.hint && measure(s.hint, SIZE.words) <= hintPx ? say('band-hint', [{ words: s.hint, tone: 'm' }], SIZE.words) : null}
        </Box>
      </Box>
    )
  }

  // ---------- no plan to draw: the signpost, the words beside it and the step after them ----------
  const plan = w.plan
  if (plan.kind !== 'ok') {
    const words = w.isAsking ? askingWords(w, isPicking)
      : w.focus?.kind === 'outside' ? tr`ta sesja: poza planem`
        : plan.kind === 'none' ? tr`brak aktywnego planu` : tr`plan nieznany: ${plan.reason}`
    const post = p.project && Svg ? signpost(p.project.name, p.project.branch, signPx(whole, 0, full)) : null
    const roomCells = post ? whole - Math.ceil(post.width / PX_PER_COLUMN) - PLACE.gap : whole
    const roomPx = Math.floor(roomCells * PX_PER_COLUMN)
    const where = !post && p.project ? [{ words: p.project.name, tone: 'here' as const }, ...(p.project.branch ? [{ words: p.project.branch, tone: 'm' as const }] : [])] : []
    const sign = post && Svg ? <Box key="project" flexShrink={0}><Svg source={post.svg} alt={post.alt} width={post.width} height={post.height} /></Box> : null
    const said = [...(words ? [{ key: 'words', words, tone: 't' as const }] : []), ...(w.mention ? [{ key: 'mention', words: w.mention, tone: 'm' as const }] : [])]
    // Without a signpost they share one line, where only the last give way
    const line: Words = [...where, ...said]
    const isCut = (roomPx < LEAST_WORDS_PX && said.some((x) => measure(x.words, SIZE.words) > roomPx))
      || (!sign && line.length > 1 && wordsSvg(line.slice(0, -1), SIZE.words).width + LEAST_MENTION_PX > roomPx)
    if (isCut || (step !== null && buttonsPx(step.buttons) > roomPx)) {
      // Where, what is said, what to do: under each other, each with the whole width. What is said stays beside the
      // signpost where it can be read there: a line less
      const fullPx = Math.floor(full * PX_PER_COLUMN)
      const isSaidBeside = sign !== null && roomPx >= LEAST_BESIDE_PX && (!words || measure(words, SIZE.words) <= roomPx)
      const saidIn = (px: number) => said.map((x) => say(x.key, [x], SIZE.words, px))
      return (
        <Box key="relai-band-frame" flexDirection="column" alignItems="flex-start" rowGap={0.1} paddingX={1}>
          <Box key="plan-line" flexDirection="row" alignItems="center" justifyContent="space-between" columnGap={1} width={full} flexShrink={0}>
            {sign && isSaidBeside
              ? <Box key="beside" flexDirection="row" alignItems="center" columnGap={PLACE.gap} flexShrink={0}>{sign}<Box key="said" flexDirection="column" flexShrink={0}>{saidIn(roomPx)}</Box></Box>
              : sign ?? (where.length ? say('where', where, SIZE.words, roomPx) : <Box key="where" />)}
            <Box key="to-pane" flexShrink={0}>{button(pane)}</Box>
          </Box>
          {isSaidBeside ? null : saidIn(fullPx)}
          {step ? drawStep(step, fullPx, isOneLine(step, fullPx)) : null}
        </Box>
      )
    }
    if (sign) {
      return atEnd(
        <Box key="plan" flexDirection="row" alignItems="center" columnGap={PLACE.gap} flexShrink={0}>
          {sign}
          <Box key="beside" flexDirection="row" flexWrap="wrap" alignItems="center" justifyContent="space-between" columnGap={PLACE.gap} rowGap={0.1} width={roomCells} flexShrink={0}>
            {said.length ? <Box key="said" flexDirection="column" flexShrink={0}>{said.map((x) => say(x.key, [x], SIZE.words, roomPx))}</Box> : null}
            {step ? drawStep(step, roomPx, isOneLine(step, roomPx)) : null}
          </Box>
        </Box>,
      )
    }
    return atEnd(
      <Box key="plan" flexDirection="row" flexWrap="wrap" alignItems="center" justifyContent="space-between" columnGap={PLACE.gap} rowGap={0.1} width={whole} flexShrink={0}>
        {line.length ? say('words', line, SIZE.words, roomPx) : null}
        {step ? drawStep(step, roomPx, isOneLine(step, roomPx)) : null}
      </Box>,
    )
  }

  // ---------- the road ----------
  const stages = plan.list.length ? plan.list : plan.stage ? [plan.stage] : []
  const current = plan.stage ?? null
  const chosen = stages.find((s) => s.id === p.chosen) ?? stages.find((s) => s.id === current?.id) ?? current
  const states = stages.map((s) => ({ id: s.id, state: stateOf(w, plan, s) }))
  // The signpost stands before the road and takes its place from the row, at any width: which project a window is in is
  // asked most where several narrow ones stand side by side
  const sign = p.project && Svg && stages.length ? signpost(p.project.name, p.project.branch, signPx(whole, stages.length, full)) : null
  const signCells = sign ? Math.ceil(sign.width / PX_PER_COLUMN) + 1 : 0
  const size = sign ? { ...PLACE, few: PLACE.few - 1 } : PLACE
  const beside = placeBar(stages.length, whole - signCells, size)
  const place = beside.kind === 'under' ? placeUnder(stages.length, full - signCells, size) : beside
  const road = (
    <Box key="road" flexDirection="row" flexShrink={0} width={Math.min(place.road, Math.ceil(place.tiles * TILE_CELLS))}>
      {roadTiles(states, chosen?.id ?? '', current?.id ?? '', place.tiles).map((t) => {
        const said = t.count ? tr`etapów poza widokiem: ${t.count}` : `${t.id} ${stages[t.at]?.name ?? ''}: ${tr(NOTE[t.state])}`
        return (
          <Button key={`stage-${t.key}`} plain label={said} onPress={() => p.onStage(t.picks)}>
            {Svg ? <Svg source={stageTileSvg(t)} alt={said} width={STAGE_TILE.width} height={STAGE_TILE.height} /> : null}
          </Button>
        )
      })}
    </Box>
  )

  // ---------- the stage looked at ----------
  const state = chosen ? stateOf(w, plan, chosen) : 'wait'
  const read = p.points
  const points = read && chosen && state === 'now' && read.stage === chosen.id && read.total > 0 ? read : null
  // With no stage, the plan's own status, or a branch card's: in Polish in small letters as it stands
  const planned = plan.planStatus ?? 'status nieznany'
  const note = chosen ? tr(NOTE[state]) : language() === 'en' ? statusWords(planned) : planned.toLowerCase()
  const noteTone = chosen ? NOTE_TONE[state]! : 'run'
  const drawPipe = (px: number) => {
    const pipe = points && Svg && px >= PIPE.least ? pointsPipe(points.done, points.total, Math.floor(Math.min(PIPE.most, px))) : null
    return pipe && Svg ? <Box key="points" flexShrink={0}><Svg source={pipe.svg} alt={tr`${points?.done} z ${points?.total}`} width={pipe.width} height={pipe.height} /></Box> : null
  }
  const own: Words = [{ words: tr`${plan.closed} z ${plan.stages}`, tone: 'ok' }, { words: w.unit === 'paczek' ? tr`${plan.plan} · odnoga` : plan.plan, tone: 'm' }]
  /** Only the last words of a line give way: where the name alone fills it, the mention of another plan goes first. */
  const titleFor = (maxPx: number): Words => (w.mention && wordsSvg(own, SIZE.title).width + LEAST_MENTION_PX < maxPx ? [...own, { words: w.mention, tone: 'm' }] : own)
  const nameParts = (maxPx: number): Words => (chosen
    ? [{ words: chosen.id, tone: state === 'wait' || state === 'skipped' ? 't' : noteTone }, { words: fit(chosen.name || plan.plan, SIZE.name, maxPx - measure(chosen.id, SIZE.name) - SIZE.name), tone: 't' }]
    : [{ words: fit(plan.plan, SIZE.name, maxPx), tone: 't' }])
  /** The stage in two lines under the plan's name, or in one: then the name gives way to how far it is. */
  const about = (maxPx: number, isShort: boolean): RenderChildren => {
    const said = points ? (isShort ? tr`${points.done} z ${points.total}` : tr`${points.done} z ${points.total} ${tr.noun(points.total, 'punktów', 'punktów', 'punktów')}`) : note
    const saidPx = measure(said, SIZE.words) + GAP_PX
    const namePx = isShort ? maxPx - saidPx : maxPx
    const name = nameParts(namePx)
    const leftPx = maxPx - saidPx - (isShort ? wordsSvg(name, SIZE.name).width + GAP_PX : 0)
    return (
      <Box key={`about-${chosen?.id ?? 'plan'}`} flexDirection={isShort ? 'row' : 'column'} alignItems={isShort ? 'center' : 'flex-start'} columnGap={1} flexShrink={0}>
        {say('plan-stage', name, SIZE.name, namePx)}
        <Box key="plan-status" flexDirection="row" alignItems="center" columnGap={1} flexShrink={0}>
          {drawPipe(leftPx - GAP_PX)}
          {say('note', [{ words: said, tone: noteTone }], SIZE.words)}
        </Box>
      </Box>
    )
  }

  // A pressed stage of the past or the future says only what it is; the step is the session's, so it stands with the
  // stage the session is at, with the one that may start, and always when an answer is awaited or a press has one. A plan
  // with every stage closed has no stage of the session: the step stands with whichever is looked at
  const isAnswer = next !== null && (next.step.tone !== 'info' || !next.step.actions.length || next.step.actions.some((a) => a.key === 'start'))
  const isStepShown = waiting !== null || isPicking || isAnswer || chosen === null || current === null || chosen.id === current.id || state === 'ready'
  const isUnder = place.kind === 'under'
  const panePx = drawnButton(pane).width + GAP_PX
  const stagePx = measure(`${chosen?.id ?? ''} ${chosen?.name ?? plan.plan}`, SIZE.name) + 2 * GAP_PX + measure(points ? tr`${points.done} z ${points.total}` : note, SIZE.words)
  const isByStage = isUnder && stagePx + panePx <= full * PX_PER_COLUMN
  const shown = !isStepShown || !step ? null : isUnder && !isByStage ? { ...step, buttons: [...step.buttons, pane] } : step
  const px = (cells: number) => Math.floor(cells * PX_PER_COLUMN)
  const drawTitle = (maxPx: number) => say('plan-title', titleFor(maxPx), SIZE.title, maxPx)
  const body = (): RenderChildren => {
    if (place.kind === 'apart') {
      // At rest the last block says what comes after, so the bar keeps its shape when a step comes
      const at = stages.findIndex((s) => s.id === current?.id)
      const after = shown || !current ? null : [...stages.slice(at + 1), ...stages.slice(0, at)].find((s) => STATE[s.status] !== 'done' && STATE[s.status] !== 'skipped') ?? null
      const stepPx = px(place.step)
      const afterWords: Words = after ? [{ words: tr`potem`, tone: 'm' }, { words: after.id, tone: 't' }, { words: after.name, tone: 'm' }] : []
      // The stage's name takes what the step leaves free, so it is cut only where the window is short
      const usedPx = shown ? (isOneLine(shown, stepPx) && !shown.hint ? measure(shown.words, SIZE.words) + GAP_PX + buttonsPx(shown.buttons) : stepPx)
        : after ? Math.min(stepPx, wordsSvg(afterWords, SIZE.words).width) : 0
      const stagePx = px(whole - signCells - place.road - 2 * PLACE.gap) - Math.ceil(usedPx) - GAP_PX
      return [
        <Box key="stage" flexDirection="column" flexGrow={1} rowGap={0.05}>{drawTitle(stagePx)}{about(stagePx, false)}</Box>,
        <Box key="step" flexDirection="column" alignItems="flex-end" flexShrink={0}>
          {shown ? drawStep(shown, stepPx, isOneLine(shown, stepPx))
            : after ? say('after', afterWords, SIZE.words, stepPx) : null}
        </Box>,
      ]
    }
    const room = isUnder ? full : place.stage
    const roomPx = px(room)
    const isJoined = shown !== null && isOneLine(shown, roomPx)
    // Three lines beside the road: the plan's name is the first to go when the step needs two of them. Under it two will do
    const withPane = (line: RenderChildren) => <Box key="plan-line" flexDirection="row" alignItems="center" justifyContent="space-between" columnGap={1}>{line}{button(pane)}</Box>
    return (
      <Box key="stage" flexDirection="column" flexShrink={0} width={room} rowGap={0.1}>
        {!shown || (isJoined && !isUnder)
          ? isUnder ? withPane(drawTitle(roomPx - panePx)) : drawTitle(roomPx)
          : null}
        {shown && isByStage ? withPane(about(roomPx - panePx, true)) : about(roomPx, isUnder || shown !== null)}
        {shown ? drawStep(shown, roomPx, isJoined) : null}
      </Box>
    )
  }
  const way = sign && Svg
    ? <Box key="way" flexDirection="row" alignItems="center" columnGap={sign.width / PX_PER_COLUMN + 1 + Math.min(stages.length, LEAST_TILES) * TILE_CELLS > full ? 0 : 1} flexShrink={0}>
        <Box key="project" flexShrink={0}><Svg source={sign.svg} alt={sign.alt} width={sign.width} height={sign.height} /></Box>
        {road}
      </Box>
    : stages.length ? road : null
  if (isUnder) return <Box key="relai-band-frame" flexDirection="column" alignItems="flex-start" rowGap={0.1} paddingX={1}>{way}{body()}</Box>
  return atEnd(<Box key="plan" flexDirection="row" alignItems="center" columnGap={PLACE.gap} width={whole} flexShrink={0}>{way}{body()}</Box>)
}
