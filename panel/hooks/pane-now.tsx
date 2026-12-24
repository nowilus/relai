// relai-panel: the "Teraz" tab, the first and the one the pane opens on (USPRAWNIENIA_PANELU E5; the look chosen in
// NOWY_WYGLAD E1, DESIGN.md 4.1b). From the top: the scene (the project, the plan's way, who works now), the card of the
// stage with its one main action, whose work this session is, then what else goes on, each tile a way to its tab.
// Without a plan the card asks what is to be made and prepares the sentence for the chat (U10); it goes out only after
// "Tak". No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import type { PanelView } from '../types'
import { COMMAND_ICONS } from './core/icons-commands.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { translator } from './core/lang.mjs'
import { statusWords } from './core/plan-state.mjs'
import type { PlanState } from './core/plan-state.mjs'
import type { Item } from './core/progress.mjs'
import { sceneNow } from './core/scene-now.mjs'
import { THEME } from './core/theme.mjs'
import { EN } from './core/words-now.mjs'
import type { FocusChoice, NowData } from './data'
import { unitWords } from './focus'
import type { FocusTarget } from './focus'
import { usd } from './fmt'
import type { Live } from './live'
import { nearestLimit, resetWords } from './now-figures'
import type { Figures } from './now-figures'
import type { Session } from './pane-io'
import type { Ctx, Parts, TabView } from './pane-parts'
import { stateOf } from './plan-bar'
import { roadTiles } from './plan-road'
import type { TrailCard, TrailTile } from './trail-draw'

const tr = translator(EN)

/** The session's work and how to change it (Z12): "Zmień" lists the choices, a press sets one by hand. */
export type FocusUi = { isOpen: boolean, toggle: () => void, choose: (t: FocusTarget | 'outside') => void }

export type NowCtx = {
  now: NowData
  active: PlanState // the plan CLAUDE.md names, whatever this session works on
  figures: Figures
  project: { name: string, branch: string | null }
  live: Live
  costUsd: number | null
  limits: Session['rateLimits']
  at: number
  isAsked: boolean // a card waits for an answer: one main button at a time
  start: (() => void) | null // null: no stage this session may start
  plan: { about: string, setAbout: (v: string) => void, prepare: (about: string) => void }
  focus: FocusUi
  keeper: { isMissing: boolean, copyInstall: () => void }
  go: (tab: PanelView) => void
}

/** One item, never two (Aneks G: "jest tam nawalone opisu"): the one in progress, else the next one. */
export function nowWords(items: readonly Item[]): string {
  const running = items.find((it) => it.status === 'running')
  if (running) return tr`w toku: ${running.name}`
  const next = items.find((it) => it.status === 'pending')
  return next ? tr`następny: ${next.name}` : tr`wszystkie punkty odhaczone`
}

type OwnPlan = Extract<PlanState, { kind: 'ok' }>
const isFinished = (plan: OwnPlan) => plan.stages > 0 && plan.closed === plan.stages

/** The card without a stage to show: what stands in the way, and whether a new plan is the way on. */
type Standstill = { icon: 'map' | 'error' | 'question', title: string, note: string, isPlanless: boolean }

function standstill(s: NowCtx): Standstill {
  const { plan, work } = s.now
  if (plan.kind === 'unknown') return { icon: 'error', title: tr`Planu nie da się odczytać`, note: plan.reason, isPlanless: false }
  if (plan.kind === 'ok' && work.unit === 'paczek') {
    const isDone = isFinished(plan)
    return { icon: 'map', title: isDone ? tr`Odnoga jest skończona` : tr`Żadna paczka nie czeka`, isPlanless: false,
      note: isDone ? tr`Każda paczka odnogi ${plan.plan} jest zamknięta. Wybierz niżej, nad czym pracujesz dalej.` : tr`Odnoga ${plan.plan} nie ma paczki do zrobienia. Szczegóły są na Mapie.` }
  }
  if (plan.kind === 'ok') {
    if (isFinished(plan)) return { icon: 'map', title: tr`Plan jest skończony`, note: tr`Każdy etap planu ${plan.plan} jest zamknięty. Możesz przygotować następny.`, isPlanless: true }
    return { icon: 'map', title: tr`Żaden etap nie czeka na start`, note: tr`Plan ${plan.plan}${plan.planStatus ? `: ${statusWords(plan.planStatus)}` : ''}. Etapy są na Mapie.`, isPlanless: false }
  }
  if (work.isAsking) return { icon: 'question', title: tr`Nie wybrano pracy tej sesji`, note: tr`${work.mention ?? work.label}. Wybierz niżej, nad czym tu pracujesz.`, isPlanless: false }
  if (s.active.kind === 'ok') return { icon: 'map', title: tr`Ta sesja pracuje poza planem`, note: tr`Aktywny plan: ${s.active.plan}. Żeby uruchomić jego etap, zmień niżej pracę tej sesji.`, isPlanless: false }
  if (s.active.kind === 'unknown') return { icon: 'error', title: tr`Planu nie da się odczytać`, note: s.active.reason, isPlanless: false }
  return { icon: 'map', title: tr`Nie ma planu`, note: tr`Napisz, co ma powstać: Claude dopyta i napisze plan. Bez planu też możesz pracować.`, isPlanless: true }
}

/** Git's word for a repository before its first commit: there is nothing to differ from. */
const NO_COMMIT = /\bHEAD\b/

export function nowTab(c: Ctx, p: Parts, s: NowCtx): TabView {
  const { Box, Text, Input } = c.el
  const { draw } = p
  const { plan, work, progress } = s.now
  const own = plan.kind === 'ok' ? plan : null
  const stage = own?.stage ?? null

  const scene = (most: number): RenderChildren[] => {
    const stages = own ? own.list.map((x) => ({ id: x.id, state: stateOf(work, own, x) })) : []
    const crowd = s.live.agents.length
    const helpers = crowd ? tr.count(crowd, 'agent', 'agenci', 'agentów') : ''
    const said = [
      tr`Projekt ${s.project.name}${s.project.branch ? tr`, gałąź ${s.project.branch}` : ''}.`,
      own ? tr`Plan ${own.plan}: ${own.closed} z ${own.stages} ${unitWords(work.unit)} zamkniętych${stage ? `, ${stage.id} ${statusWords(stage.status)}` : ''}.` : tr`Bez planu.`,
      s.live.isWorking ? tr`Claude pracuje${helpers ? tr`, a z nim ${helpers}` : ''}.` : helpers ? tr`${tr.noun(crowd, 'Pracuje', 'Pracują', 'Pracuje')} ${helpers}.` : tr`Nikt teraz nie pracuje.`,
    ].join(' ')
    return draw.scene(sceneNow({ px: p.px, project: s.project, stages: stages.length, isWorking: s.live.isWorking, agents: s.live.agents, most,
      tiles: (count: number) => roadTiles(stages, '', stage?.id ?? '', count) }), said)
  }

  // ---------- the card of what goes on ----------
  const unit = progress.kind === 'crew' ? tr`zadań załogi` : work.unit === 'paczek' ? tr`paczek` : tr`punktów weryfikacji`
  const stageCard = (o: OwnPlan, st: NonNullable<OwnPlan['stage']>): TrailCard => {
    // The words of the card count by themselves where nothing is drawn (trail-draw.tsx)
    const count = progress.total && c.isDrawn ? tr`${progress.done} z ${progress.total} ${unit}` : ''
    const item = progress.items.length ? nowWords(progress.items) : ''
    const isRunning = st.status === 'W TOKU'
    return {
      icon: COMMAND_ICONS.stage!, hue: 'amber', eyebrow: tr`${o.plan} · ${st.id} z ${o.stages}`, title: st.name || st.id, tone: isRunning ? 'ok' : 'run',
      note: [statusWords(st.status), count, item].filter(Boolean).join(' · '), done: progress.done, total: progress.total,
      acts: s.start ? [{ key: 'now-start', label: isRunning ? tr`Wróć do etapu ${st.id}…` : tr`Uruchom etap ${st.id}…`, icon: 'play', role: 'main', press: s.start }] : [],
    }
  }
  const stood = own && stage ? null : standstill(s)
  const card: TrailCard = own && stage ? stageCard(own, stage)
    : { icon: PANEL_ICONS[stood!.icon]!, hue: stood!.icon === 'error' ? 'clay' : 'amber', eyebrow: 'Plan', title: stood!.title, note: stood!.note, tone: 'm', acts: [] }
  // Why there is no button (B3 nr 10), unless a card waits above: then its question is the one thing to answer
  const isElsewhere = own !== null && stage !== null && s.start === null && !s.isAsked
  const why = isElsewhere ? [<Box key="now-why"><Text color={THEME.body}>{tr`Ta sesja nie pracuje nad aktywnym planem, dlatego nie ma tu przycisku startu etapu.`}</Text></Box>] : []

  // A project without a plan (U10): what is to be made, then the sentence goes through a card
  const planForm = stood?.isPlanless && !s.isAsked ? [
    <Box key="plan-new" flexDirection="column" rowGap={1}>
      <Input key="plan-about" label={tr`Co ma powstać: `} value={s.plan.about} placeholder={tr`np. eksport raportu do PDF; może zostać puste`}
        onInput={(v) => s.plan.setAbout(v)} onSubmit={(v) => { s.plan.setAbout(v); s.plan.prepare(v) }} />
      <Box key="plan-act" flexDirection="row">{p.act('plan-go', tr`Przygotuj plan…`, 'plus', 'main', () => s.plan.prepare(s.plan.about))}</Box>
    </Box>,
  ] : []

  // ---------- whose work this session is ----------
  const how = work.focus ? (work.focus.source === 'manual' ? tr`wybrane ręcznie` : tr`rozpoznane z promptu`) : work.isAsking ? tr`aktywny plan idzie w innym narzędziu` : tr`aktywny plan`
  const isNothing = !work.focus && !work.isAsking && plan.kind === 'none'
  const choices = s.focus.isOpen ? [
    <Box key="now-focus-list" flexDirection="column">
      {draw.grid('now-focus-grid', s.now.choices.map((ch: FocusChoice) => ({
        key: `focus-${ch.key}`, label: tr`Pracuj nad: ${ch.label}`, icon: ch.target === 'outside' ? PANEL_ICONS.folder! : COMMAND_ICONS.stage!, hue: ch.target === 'outside' ? 'stone' as const : 'amber' as const,
        name: ch.label, note: ch.target === 'outside' ? tr`Koszty tej sesji nie liczą się do żadnego etapu` : tr`Koszty tej sesji liczą się do tego etapu`, press: () => s.focus.choose(ch.target),
      })))}
    </Box>,
  ] : []
  const focus = (
    <Box key="now-focus" flexDirection="column" rowGap={c.isGui ? 1 : 0}>
      {p.textAndAct('now-focus-row',
        <Box key="now-focus-words" flexGrow={1} flexShrink={1}>
          <Text color={work.isAsking ? THEME.accentText : THEME.body}>{isNothing ? tr`Ta sesja: bez planu` : tr`Ta sesja: ${work.label} — ${how}${work.mention ? ' · ' + work.mention : ''}`}</Text>
        </Box>,
        p.act('now-focus-change', s.focus.isOpen ? tr`Zwiń` : tr`Zmień`, s.focus.isOpen ? 'up' : 'down', 'calm', s.focus.toggle))}
      {choices}
    </Box>
  )

  // ---------- what else goes on, each a way to its tab ----------
  const limit = nearestLimit(s.limits, s.at)
  const { changed, stageUsd, gitError } = s.figures
  const tiles: TrailTile[] = [
    { key: 't-cost', icon: PANEL_ICONS.costs!, hue: 'amber', label: tr`Koszt tej sesji`, value: s.costUsd === null ? tr`jeszcze nieznany` : usd(s.costUsd),
      note: stageUsd === null ? tr`według cennika API` : tr`z tego na ten etap: ${usd(stageUsd)}`, go: tr`Koszty`, press: () => s.go('costs') },
    ...(limit ? [{ key: 't-limit', icon: PANEL_ICONS.now!, hue: limit.left < 10 ? 'clay' as const : limit.left < 30 ? 'amber' as const : 'teal' as const,
      label: limit.name, value: tr`zostało ${limit.left} %`, note: resetWords(limit.resetsAt, s.at) || tr`najbliższy z limitów planu`, go: tr`Koszty`, press: () => s.go('costs') }] : []),
    { key: 't-docs', icon: PANEL_ICONS.docs!, hue: 'blue', label: tr`Zmienione dokumenty`, value: changed === null ? tr`nie widać` : String(changed),
      note: gitError ? NO_COMMIT.test(gitError) ? tr`nie ma tu jeszcze żadnego commita` : tr`git nie odpowiada albo nie ma go tutaj` : tr`od ostatniego commita`, go: tr`Dokumenty`, press: () => s.go('docs') },
    ...(own && own.stages ? [{ key: 't-plan', icon: PANEL_ICONS.map!, hue: 'green' as const, label: work.unit === 'paczek' ? tr`Postęp odnogi` : tr`Postęp planu`, value: tr`${own.closed} z ${own.stages}`,
      note: tr`${unitWords(work.unit)} zamkniętych`, go: tr`Mapa`, press: () => s.go('map') }] : []),
  ]
  // Section 8 of the plan: without the cache keeper the tile shows the use alone, and here is how to get the rest
  const keeper = limit && s.keeper.isMissing ? [
    <Box key="now-keeper" flexDirection="column" rowGap={c.isGui ? 1 : 0}>
      <Text color={THEME.body}>{tr`Ostrzeżenia przed końcem limitu daje mod „Strażnik cache”. Nie masz go w tej sesji.`}</Text>
      <Box key="now-keeper-act" flexDirection="row">{p.act('now-keeper-copy', tr`Kopiuj polecenie`, 'list', 'calm', s.keeper.copyInstall)}</Box>
    </Box>,
  ] : []

  return {
    scene,
    body: [
      <Box key="now" flexDirection="column" rowGap={1}>{draw.card('now-card', card)}{why}{planForm}{focus}</Box>,
      // A Button of the terminal and of VS Code keeps its label on one line, so there the sentence stands beside it
      c.isDrawn ? draw.tiles('now-tiles', tiles) : (
        <Box key="now-tiles" flexDirection="column">
          {tiles.map((t) => (
            <Box key={`${t.key}-row`} flexDirection="row" flexWrap="wrap" columnGap={1}>
              <Text>{`${t.label}: ${t.value}${t.note ? `. ${t.note}` : ''}`}</Text>
              {t.press ? p.btn(t.key, t.go, 'secondary', t.press) : []}
            </Box>
          ))}
        </Box>
      ),
      ...keeper,
    ],
  }
}

/** "Start etapu…" only for the active plan's own work: not while this session counts elsewhere (Z12). */
export function canStartStage({ plan, work }: Pick<Session, 'plan' | 'work'>): boolean {
  if (plan.kind !== 'ok' || plan.stage === null || work.isAsking) return false
  return work.focus === null || (work.focus.kind === 'plan' && work.focus.plan === plan.plan)
}
