// relai-panel: the "Mapa" tab in the trail look (USPRAWNIENIA_PANELU E6; DESIGN.md 4.1b). From the top: the scene (the road
// of the active plan and its branches), the session's own work, the active plan with the start of its next stage, then the
// sections, each folded to its heading with its number (AUDYT_MODOW Z14): the stages, the other plans, the crew runs
// (map-crew.tsx), what was measured outside any stage, the archive. A row pressed anywhere opens in its place. What the
// card of the plan says is not said again under it (U21).
//
// A state reads in its word and its icon, never in a color alone. No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { COMMAND_ICONS } from './core/icons-commands.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { FLOW, THEME } from './core/theme.mjs'
import { measure, wrap } from './core/drawntext.mjs'
import { isPlain, plain } from './core/trailkit.mjs'
import { language, translator } from './core/lang.mjs'
import { sourceSaid } from './core/pricing.mjs'
import { EN } from './core/words-map.mjs'
import { MERGE_FILE, splitStage } from './core/flow.mjs'
import type { Branch, MapStage, Merges, PlanNode } from './core/flow.mjs'
import type { CrewDraft } from './core/decisions.mjs'
import { statusWords } from './core/plan-state.mjs'
import { sceneMap } from './core/scene-map.mjs'
import type { StageState } from './core/stageart.mjs'
import type { Hue, PanelIcon } from './core/trail.mjs'
import { clip } from './fmt'
import type { MapCost, MapData } from './data'
import { sumCost } from './data'
import { TASK_WORDS, crewRuns } from './map-crew'
import { CATS, DRAW_CHARS, DRAW_LIMIT, parts, treeWeight } from './pane-parts'
import type { Ctx, Parts, TabView } from './pane-parts'
import { roadTiles } from './plan-road'
import type { TrailCard, TrailRow } from './trail-draw'

const tr = translator(EN)

// What the tab needs beyond its data: the start of a stage, the picked crew tasks, the crew drafts, and the presses that
// change them (register.tsx holds `$` and does each)
export type MapCtx = {
  /** The card "Tak / Nie" for a stage of the active plan, the same as from "Teraz"; null: not from this session, not now. */
  start: ((stage: string) => void) | null
  isAsked: boolean // a card waits above: its question is the one thing to answer
  unread: string // why the active plan cannot be read; '' where it can, or there is none
  chosen: string[]
  togglePick: (id: string) => void
  clearPicks: (run: string) => Promise<unknown>
  saveMerges: (drawn: Merges, next: Merges) => Promise<boolean> // false: not saved, and the reason was said
  drafts: Record<string, CrewDraft>
  editCrew: (run: string) => void
  editTask: (run: string, id: string, key: 'role' | 'runtime' | 'model', value: string) => void
  dropDraft: (run: string) => void
  confirmCrew: (run: string) => void
}

type StageLook = { icon: PanelIcon, hue: Hue, state: StageState }
const STAGE: Readonly<Record<string, StageLook>> = {
  'ZREALIZOWANY': { icon: PANEL_ICONS.done!, hue: 'green', state: 'done' },
  'W TOKU': { icon: PANEL_ICONS.working!, hue: 'amber', state: 'now' },
  'GOTOWY DO STARTU': { icon: COMMAND_ICONS.stage!, hue: 'teal', state: 'ready' },
  'POMINIĘTY': { icon: PANEL_ICONS.archive!, hue: 'stone', state: 'skipped' },
}
const WAITING: StageLook = { icon: PANEL_ICONS.doc!, hue: 'stone', state: 'wait' }
const lookOf = (s: MapStage) => STAGE[s.status] ?? WAITING
const READY = 'GOTOWY DO STARTU'

const isClosed = (s: MapStage) => s.status === 'ZREALIZOWANY' || s.status === 'POMINIĘTY'
const closedOf = (node: PlanNode) => node.stages.filter(isClosed).length
const currentOf = (node: PlanNode) => node.stages.find((s) => s.status === 'W TOKU') ?? node.stages.find((s) => s.status === READY)
const closedWords = (node: PlanNode) => tr`${closedOf(node)} z ${node.stages.length} zamkniętych`
const joined = (all: readonly (string | false | null | undefined)[]) => all.filter(Boolean).join(' · ')

/** "2 odnogi, 1 otwarta": also for the branches whose stage the scene has no room for. */
function branchWords(branches: readonly Branch[]): string {
  const n = branches.length
  const open = branches.filter((b) => b.status === 'OTWARTA').length
  return n ? `${tr.count(n, 'odnoga', 'odnogi', 'odnóg')}${open ? `, ${tr.count(open, 'otwarta', 'otwarte', 'otwartych')}` : ''}` : ''
}

const NARROW = 400 // CSS px: under it a row's cost stands with its note, so the name keeps the line
const CARD = { narrow: 320, from: { narrow: 63, wide: 79 }, air: 6, note: 11.2, lines: 3 } as const // the same of a card (trail.mjs): where its words begin, the air at its end, the letters and the lines of its facts
const ROW = { from: 44, air: 14, name: 12.5, note: 9.6 } as const // CSS px of a row of a list (trail.mjs): where its words begin, the air round a cost, the letters

// A drawn row costs about 5.7 thousand characters, one in words 0.8, and the tab stands at about 95 at rest (measured on this
// repository: 30 plans, 199 stages). What the tabs and a waiting question may take is left free; past the rest the lists go
// over to words, the archive first, and nothing of them is lost.
const FRAME = { chars: 75_000, weight: 150 } as const
const ARCHIVE_ROWS = 8 // the plans closed last; the older ones by a press
type SectionId = 'active' | 'open' | 'crew' | 'archive'
const IN_WORDS: readonly (readonly SectionId[])[] = [[], ['archive'], ['archive', 'open'], ['archive', 'open', 'crew'], ['archive', 'open', 'crew', 'active']]
const isFitting = (body: RenderChildren[]) => JSON.stringify(body).length <= DRAW_CHARS - FRAME.chars && treeWeight(body) <= DRAW_LIMIT - FRAME.weight

type Item = { key: string, fold: string, isOpen: boolean, mark: string, icon: PanelIcon, hue: Hue, name: string, facts: string[], cost: string, under: RenderChildren[] }

export function mapTab(c: Ctx, p: Parts, md: MapData, s: MapCtx): TabView {
  const { Box, Text } = c.el
  const { draw, act, line, money, nCalls, bar, legend } = p
  const isNarrow = p.px < NARROW
  const gap = c.isGui ? 1 : 0
  const active = md.nodes.find((n) => n.place === 'active') ?? null

  // ---------- the costs in words ----------
  // No record is "bez pomiaru"; records without a price are "brak ceny" (L-0147): two words
  const moneyOf = (x: MapCost) => `${money(x.usd)}${x.isPartial ? tr` (częściowo)` : ''}`
  const costOf = (x: MapCost | undefined, empty = tr`bez pomiaru`) => (x === undefined || x.records === 0 ? empty : moneyOf(x))
  const plansCost = (nodes: readonly PlanNode[]) => sumCost(md.cost.rows.filter((r) => nodes.some((n) => splitStage(r.tag)?.plan === n.name)).map((r) => r.group))
  // Only a stage closed on or after the first day of untagged measurements, or in progress: a stage
  // closed before the collector existed was never measured (live, 2026-10-09: PROWADZENIE_END_TO_END)
  const isPreTag = (x: MapStage) => md.untaggedSince !== null && (x.status === 'W TOKU' || (isClosed(x) && x.date !== null && x.date >= md.untaggedSince))

  // ---------- the scene ----------
  const branchesAt = (node: PlanNode) => node.branches.flatMap((b) => { const at = node.stages.findIndex((x) => x.id === b.source); return at < 0 ? [] : [{ stage: b.source, isOpen: b.status === 'OTWARTA', at }] })
  const scene = (most: number): RenderChildren[] => {
    if (!active) return draw.scene(null, s.unread ? tr`Planu nie da się odczytać.` : tr`Nie ma aktywnego planu.`)
    const stages = active.stages.map((x) => ({ id: x.id, state: lookOf(x).state }))
    const now = currentOf(active)
    const said = `Plan ${active.name}: ${closedWords(active)}${now ? `, ${now.id} ${statusWords(now.status)}` : ''}${active.branches.length ? `, ${branchWords(active.branches)}` : ''}.`
    return draw.scene(sceneMap({ px: p.px, stages: stages.length, closed: closedOf(active), branches: branchesAt(active), most, tiles: (count) => roadTiles(stages, '', now?.id ?? '', count) }), said)
  }

  // ---------- the session's own work (Z14) ----------
  // Its name, its facts and the cost of its tagged measurements; a thread's packets are counted here and listed below
  const packets = md.session?.kind === 'branch' ? md.session.packets : []
  const packetsDone = packets.filter((x) => x.isDone).length
  const points = (done: number, total: number) => (c.isDrawn && total ? { done, total } : {}) // in words the note counts
  const sessionCard = (): TrailCard | null => {
    const ms = md.session
    if (!ms) return null
    const base = { icon: PANEL_ICONS.now!, hue: 'teal' as const, eyebrow: tr`Ta sesja`, tone: 'm' as const, acts: [] }
    if (ms.kind === 'asking') return { ...base, icon: PANEL_ICONS.question!, hue: 'amber', title: tr`Nie wybrano pracy tej sesji`, note: tr`Naciśnij „Wybierz pracę…” na pasku planu albo „Zmień” na „Teraz”.` }
    if (ms.kind === 'unknown') return { ...base, icon: PANEL_ICONS.error!, hue: 'clay', title: tr`Nie odczytano pracy tej sesji`, note: ms.reason }
    const cost = tr`koszt tej pracy: ${costOf(ms.cost)}`
    if (ms.kind === 'outside') return { ...base, title: tr`Poza planem`, note: joined([cost, tr`szczegóły w sekcji „Poza etapem”`]) }
    if (ms.kind === 'plan') return { ...base, acts: cardStart(), title: ms.stage ? `${ms.plan} · ${ms.stage.id}` : ms.plan, note: joined([ms.stage ? statusWords(ms.stage.status) : tr`bez etapu w toku`, cost, ms.stage?.name]) }
    const count = packets.length ? tr`zamknięte ${packetsDone} z ${packets.length} ${tr.noun(packets.length, 'paczek', 'paczek', 'paczek')}` : tr`karta bez paczek do odhaczenia`
    return { ...base, title: tr`${ms.card} (odnoga)`, note: joined([ms.status ? (language() === 'en' ? statusWords(ms.status) : ms.status.toLowerCase()) : tr`bez statusu`, count, cost, ms.now && tr`w toku ${joined([ms.now.id, ms.now.name])}`]), ...points(packetsDone, packets.length) }
  }

  // ---------- the start of a stage ----------
  const ready = active?.stages.filter((x) => x.status === READY) ?? []
  const startAct = (key: string, stage: MapStage) => ({ key, label: tr`Uruchom etap ${stage.id}…`, icon: 'play' as const, role: 'main' as const, press: () => s.start?.(stage.id) })
  // The one main button stands on the first card, so it needs no scrolling at 31 columns (NW1); a listed stage has a quiet one
  const cardStart = () => (s.start && ready[0] ? [startAct('map-start', ready[0])] : [])
  const planCard = (node: PlanNode): TrailCard => {
    const now = currentOf(node)
    return {
      icon: PANEL_ICONS.map!, hue: 'amber', eyebrow: tr`Aktywny plan`, title: node.name, tone: 'm', ...points(closedOf(node), node.stages.length),
      note: joined([statusWords(node.planStatus ?? 'status nieznany'), closedWords(node), costOf(plansCost([node])), now && `${now.id} ${statusWords(now.status)}`, branchWords(node.branches)]),
      acts: md.session?.kind === 'plan' ? [] : cardStart(),
    }
  }
  // A card holds three lines of facts; where they take more, the whole of them stands under it
  const whole = (key: string, x: TrailCard): RenderChildren[] => {
    const isNarrowCard = p.px < CARD.narrow
    const room = p.px - CARD.air - (isNarrowCard ? CARD.from.narrow : CARD.from.wide)
    const isCut = c.isDrawn && wrap(plain(x.note), CARD.note, room, 99).length > CARD.lines
    return [draw.card(key, x), ...(isCut ? [<Box key={`${key}-whole`} paddingX={1}><Text color={THEME.body}>{x.note}</Text></Box>] : [])]
  }
  const cards = [
    ...[sessionCard()].flatMap((x) => (x ? whole('map-session', x) : [])),
    ...whole('map-plan', active ? planCard(active)
      : s.unread ? { icon: PANEL_ICONS.error!, hue: 'clay', eyebrow: tr`Aktywny plan`, title: tr`Planu nie da się odczytać`, note: s.unread, tone: 'm', acts: [] }
      : { icon: PANEL_ICONS.map!, hue: 'stone', eyebrow: tr`Aktywny plan`, title: tr`Nie ma aktywnego planu`, note: tr`Linia „Aktywny plan” w CLAUDE.md mówi „brak” albo jej nie ma. Nowy plan przygotujesz na „Teraz”.`, tone: 'm', acts: [] }),
    // Why there is no button (B3 nr 10), unless a card waits above
    ...(ready.length && !s.start && !s.isAsked ? [<Box key="map-why"><Text color={THEME.body}>{md.session?.kind === 'asking' ? tr`Etap ${ready[0]!.id} czeka na start. Najpierw wybierz pracę tej sesji.` : tr`Etap ${ready[0]!.id} czeka na start, ale ta sesja nie pracuje nad aktywnym planem. Zmienisz to na „Teraz”.`}</Text></Box>] : []),
  ]

  // ---------- rows that open in their place ----------
  // A list is one drawing, so it ends at an open row, whose content comes next. A name the face lacks, and a surface that
  // draws nothing, get the row in words with a button of its own: a native button keeps its label on one line
  const rowOf = (o: Item): TrailRow => {
    const note = joined([...o.facts.slice(0, 1), isNarrow && o.cost, ...o.facts.slice(1)])
    return {
      icon: o.icon, hue: o.hue, name: o.name, note, end: isNarrow ? [] : [{ words: o.cost, tone: o.cost.startsWith('$') ? 't' : 'm' }], share: null, isOpen: o.isOpen,
      label: `${o.isOpen ? tr`Zwiń` : tr`Rozwiń`}: ${o.name}. ${joined([...o.facts, o.cost])}`, press: () => c.fold(o.fold, false),
    }
  }
  const wordRow = (o: Item) => (
    <Box key={`${o.key}-row`} flexDirection="row" paddingX={c.isGui ? 1 : 0}>
      {p.textAndAct(`${o.key}-main`,
        <Box key="words" flexDirection="column" flexGrow={1} flexShrink={1}>
          <Text bold color={THEME.title}>{`${o.mark} ${o.name}`}</Text>
          <Text color={THEME.body}>{joined([...o.facts, o.cost])}</Text>
        </Box>,
        p.btn(`fold-${o.key}`, o.isOpen ? tr`▾ Zwiń` : tr`▸ Rozwiń`, 'secondary', () => c.fold(o.fold, false)))}
    </Box>
  )
  // The drawing cuts what does not fit; opened, the row says it whole
  const wholeWords = (o: Item) => {
    const room = p.px - ROW.from - (isNarrow ? 0 : measure(plain(o.cost), ROW.name) + ROW.air)
    const row = rowOf(o)
    const isCut = (measure(plain(row.name), ROW.name) > room || measure(plain(row.note), ROW.note) > room)
    return isCut ? [<Box key={`${o.key}-whole`} flexDirection="column" paddingX={1}><Text bold color={THEME.title}>{o.name}</Text><Text color={THEME.body}>{row.note}</Text></Box>] : []
  }
  const rows = (all: readonly Item[], isInWords: boolean): RenderChildren[] => {
    const isDrawn = (o: Item) => c.isDrawn && !isInWords && isPlain([o.name, ...o.facts, o.cost].map(plain))
    const segments = all.reduce<Item[][]>((made, o) => {
      const last = made.at(-1)
      const before = last?.at(-1)
      return last && before && isDrawn(before) && isDrawn(o) && !before.under.length ? [...made.slice(0, -1), [...last, o]] : [...made, [o]]
    }, [])
    return segments.flatMap((part) => {
      const [first, last] = [part[0]!, part.at(-1)!]
      return [
        isDrawn(first) ? draw.list(`fold-${first.key}`, part.map(rowOf)) : wordRow(first),
        ...(last.isOpen && isDrawn(last) ? wholeWords(last) : []),
        ...(last.under.length ? [<Box key={`${last.key}-under`} flexDirection="column" gap={gap}>{last.under}</Box>] : []),
      ]
    })
  }

  // ---------- a stage ----------
  const branchLine = (key: string, b: Branch) => {
    const look = b.status ? FLOW.branch[b.status as keyof typeof FLOW.branch] : FLOW.unknown
    // RelAI's commands write Polish statuses into an English STATUS.md too: those are said, an English one stands as written
    const said = b.status && language() === 'en' && b.statusWords.startsWith(b.status) ? statusWords(b.statusWords) : b.statusWords
    const words = b.statusWords ? clip(said, 48) + (b.status ? '' : tr` (status spoza listy)`) : tr`bez statusu`
    return (
      <Box key={key} flexDirection="column">
        <Text bold color={look.color}>{`${look.mark} ${b.name} · ${words}`}</Text>
        {b.about ? [<Text key="about" color={THEME.body}>{b.about}</Text>] : []}
      </Box>
    )
  }
  // A plan may stand both in docs/plany and in the archive: the archived one then has a key, and a fold, of its own
  const keyOf = (node: PlanNode) => (node.place === 'archive' && md.nodes.some((x) => x !== node && x.name === node.name) ? `${node.name} (archiwum)` : node.name)
  const stageItem = (node: PlanNode, x: MapStage): Item => {
    const costTag = `${node.name}/${x.id}`
    const tag = `${keyOf(node)}/${x.id}`
    const fold = `stage:${tag}`
    const isOpen = c.isUnfolded(fold, false)
    const g = md.cost.rows.find((r) => r.tag === costTag)?.group
    const branches = node.branches.filter((b) => b.source === x.id)
    const tasks = md.runs.flatMap((r) => r.waves.flatMap((w) => w.tasks.filter((t) => t.stage === costTag).map((t) => ({ run: r.run, t }))))
    // Where the cost went, what branched off, which tasks of a crew belong here
    const more = () => (
      <Box key={`st-more-${tag}`} flexDirection="column" gap={gap} paddingX={1}>
        {g ? [
          line(`st-c-${tag}`, tr`Koszt etapu · ${nCalls(g.records)}${g.isPartial ? tr` · częściowo — część wywołań bez ceny` : ''}`, THEME.title, true),
          bar(`st-bar-${tag}`, CATS.map(([k, label, color]) => ({ value: g.parts[k], color, label: tr(label) })), 6),
          legend(`st-leg-${tag}`, g),
        ] : line(`st-c-${tag}`, isPreTag(x)
          ? tr`Sprzed znacznika: etap z okresu, gdy pomiar nie zapisywał etapu (od ${md.untaggedSince ?? ''}). Jego wywołania, jeśli były mierzone, są w sekcji „Poza etapem”, bez rozbicia na etapy.`
          : tr`Bez pomiaru: nie zapisano żadnego wywołania z tym etapem.`)}
        {branches.length ? [line(`st-b-${tag}`, tr`Odnogi z tego etapu`, THEME.mark, true), ...branches.map((b, i) => branchLine(`st-b-${tag}-${i}`, b))] : []}
        {tasks.length ? [line(`st-t-${tag}`, tr`Zadania załogi przypisane do etapu`, THEME.mark, true),
          ...tasks.map(({ run, t }) => line(`st-t-${tag}-${run}-${t.id}`, `${FLOW.task[t.status].mark} ${t.name} · ${tr(TASK_WORDS[t.status])} · ${tr`przebieg ${run}`}`, FLOW.task[t.status].color))] : []}
      </Box>
    )
    const canStart = s.start !== null && node === active && x.status === READY
    const start = startAct(`map-start:${x.id}`, x)
    const look = lookOf(x)
    return {
      key: `stage:${tag}`, fold, isOpen, icon: look.icon, hue: look.hue, name: `${x.id} · ${x.name}`,
      mark: ((FLOW.stage as Record<string, { mark: string }>)[x.status] ?? FLOW.unknown).mark,
      facts: [statusWords(x.status), branchWords(branches), tasks.length ? tr.count(tasks.length, 'zadanie załogi', 'zadania załogi', 'zadań załogi') : ''].filter(Boolean),
      cost: costOf(g, isPreTag(x) ? tr`sprzed znacznika` : tr`bez pomiaru`),
      under: [
        ...(canStart ? [<Box key={`start-${x.id}`} flexDirection="row" paddingX={1}>{act(start.key, start.label, start.icon, 'calm', start.press)}</Box>] : []),
        ...(isOpen ? [more()] : []),
      ],
    }
  }
  // The stages of a plan, then the branches that came from no stage of it
  const stagesOf = (node: PlanNode, isInWords: boolean): RenderChildren[] => {
    const loose = node.branches.filter((b) => !node.stages.some((x) => x.id === b.source))
    return [
      <Box key={`stages-${keyOf(node)}`} flexDirection="column" gap={0}>{rows(node.stages.map((x) => stageItem(node, x)), isInWords)}</Box>,
      ...(loose.length ? [<Box key={`loose-${keyOf(node)}`} flexDirection="column" paddingX={1}>
        {line(`loose-head-${keyOf(node)}`, tr`Odnogi spoza etapów tego planu`, THEME.mark, true)}
        {loose.map((b, i) => branchLine(`loose-${keyOf(node)}-${i}`, b))}
      </Box>] : []),
    ]
  }

  // ---------- the other plans and the archive ----------
  const planItem = (node: PlanNode, isInWords: boolean): Item => {
    const fold = `plan:${keyOf(node)}`
    const isOpen = c.isUnfolded(fold, false)
    const isDone = node.place === 'archive'
    return {
      key: fold, fold, isOpen, icon: isDone ? PANEL_ICONS.archive! : PANEL_ICONS.map!, hue: isDone ? 'stone' : 'blue', mark: isDone ? '✓' : '○', name: node.name,
      facts: [closedWords(node), [statusWords(node.planStatus ?? 'status nieznany'), node.closedOn].filter(Boolean).join(' '), branchWords(node.branches)].filter(Boolean),
      cost: costOf(plansCost([node])), under: isOpen ? stagesOf(node, isInWords) : [],
    }
  }

  // ---------- the sections ----------
  const section = (id: string, icon: PanelIcon, title: string, count: string, content: () => RenderChildren[]) => {
    const isOpen = c.isUnfolded(`map:${id}`, false)
    return (
      <Box key={`map-${id}`} flexDirection="column" gap={gap}>
        {draw.heading(`fold-map:${id}`, { icon, title, count, isOpen }, () => c.fold(`map:${id}`, false))}
        {isOpen ? content() : []}
      </Box>
    )
  }
  const plans = (id: SectionId, icon: PanelIcon, title: string, nodes: readonly PlanNode[], about: string, isInWords: boolean, most = nodes.length) => {
    if (!nodes.length) return []
    const isWhole = c.isUnfolded(`map:${id}-all`, false)
    const shown = isWhole ? nodes : nodes.slice(0, most)
    const cost = costOf(plansCost(nodes))
    return [section(id, icon, title, p.px < CARD.narrow ? String(nodes.length) : `${nodes.length} · ${cost}`, () => [
      line(`${id}-about`, tr`${about} ${tr.count(nodes.length, 'plan', 'plany', 'planów')}, koszt razem: ${cost}.`),
      <Box key={`${id}-plans`} flexDirection="column">{rows(shown.map((n) => planItem(n, isInWords)), isInWords)}</Box>,
      ...(nodes.length > most ? [<Box key={`${id}-all`} flexDirection="row" paddingX={1}>{act(`fold-map:${id}-all`, isWhole ? tr`Pokaż mniej` : tr`Pokaż starsze: ${nodes.length - most}`, isWhole ? 'up' : 'down', 'calm', () => c.fold(`map:${id}-all`, false))}</Box>] : []),
    ])]
  }
  // The two buckets outside the stages, in the words of attribution.mjs
  const outside = [{ ...md.cost.outside, words: tr`poza etapem — praca bez etapu w toku` }, { ...md.cost.untagged, words: tr`poza etapem — pomiary sprzed znacznika etapu (przed E4)` }].filter((b) => b.group.records > 0)
  const outsideSum = sumCost(outside.map((b) => b.group))
  const accepted = active?.closedOn ? ` Plan ${p.px < 320 ? `${active.name} ` : ''}${statusWords(active.planStatus ?? '')} ${active.closedOn}.` : ''

  // A packet's row is not pressed, so nothing opens it: where the drawing would cut a name, all of them stand in words
  const packetRows = (): RenderChildren => {
    const nowId = md.session?.kind === 'branch' ? md.session.now?.id : undefined
    const all = packets.map((x) => {
      const state = x.isDone ? 'done' as const : x.id === nowId ? 'running' as const : 'pending' as const
      return { x, name: joined([x.id, x.name]), task: { ...FLOW.task[state], word: tr(TASK_WORDS[state]) }, look: STAGE[state === 'done' ? 'ZREALIZOWANY' : state === 'running' ? 'W TOKU' : ''] ?? WAITING }
    })
    const isWhole = all.every((o) => measure(plain(o.name), ROW.name) + ROW.air + measure(plain(o.task.word), ROW.name) <= p.px - ROW.from)
    if (c.isDrawn && isWhole) return draw.list('packets', all.map(({ x, name, task, look }): TrailRow => ({ icon: look.icon, hue: look.hue, name, note: '', end: [{ words: task.word, tone: x.isDone ? 'ok' : 'm' }], share: null, label: x.id })))
    return <Box key="packets" flexDirection="column" paddingX={1}>{all.map(({ x, name, task }) => <Text key={x.id} color={task.color}>{`${task.mark} ${name} · ${task.word}`}</Text>)}</Box>
  }
  const bodyWith = (inWords: readonly SectionId[]): RenderChildren[] => [
      <Box key="map" flexDirection="column" rowGap={1}>{cards}</Box>,
      ...(packets.length ? [section('packets', PANEL_ICONS.done!, tr`Paczki odnogi`, tr`${packetsDone} z ${packets.length}`, () => [
        packetRows(),
      ])] : []),
      ...(active ? [section('active', COMMAND_ICONS.stage!, tr`Etapy planu`, String(active.stages.length), () => [
        line('map-about', tr`Etapy i odnogi z pliku STATUS.md.${accepted}`), ...stagesOf(active, inWords.includes('active')),
      ])] : []),
      ...plans('open', PANEL_ICONS.folder!, tr`Inne plany`, md.nodes.filter((n) => n.place === 'open'), tr`Otwarte plany poza aktywnym.`, inWords.includes('open')),
      ...(md.merges.rejected ? [<Box key="merges-broken">{line('merges-broken-t', tr`⚠ ${MERGE_FILE} jest uszkodzony: scalenia i przypisania zadań mogą być niepełne, a panel nie zapisze nowych, dopóki pliku nie poprawisz albo nie usuniesz.`, THEME.accentText)}</Box>] : []),
      section('crew', COMMAND_ICONS.crew!, tr`Przebiegi załogi`, md.runs.length ? String(md.runs.length) : tr`brak`, () => {
      const own = inWords.includes('crew') ? { ...c, isDrawn: false } : c
      return crewRuns(own, own === c ? p : parts(own), md, s)
    }),
      ...(outside.length ? [section('outside', PANEL_ICONS.calls!, tr`Poza etapem`, `${moneyOf(outsideSum)} · ${nCalls(outsideSum.records)}`, () => [
        line('outside-about', tr`Każde wywołanie jest policzone, żadne nie trafia po cichu do najbliższego etapu. Razem: ${moneyOf(outsideSum)}, ${nCalls(outsideSum.records)}.`),
        <Box key="outside-rows" flexDirection="column">{outside.map((b, i) => (
          <Box key={`out-${i}`} flexDirection="column" paddingX={1}>
            {line(`out-t-${i}`, `${b.words}: ${moneyOf(b.group)}`, THEME.title, true)}
            {line(`out-n-${i}`, tr`${nCalls(b.group.records)} · wszystkie sesje projektu`)}
          </Box>
        ))}</Box>,
      ])] : []),
      ...plans('archive', PANEL_ICONS.archive!, p.px < CARD.narrow ? tr`Archiwum` : tr`Archiwum planów`, md.nodes.filter((n) => n.place === 'archive'), tr`Ostatnio zamknięty na górze.`, inWords.includes('archive'), ARCHIVE_ROWS),
      <Box key="map-foot"><Text dimColor>{tr`Koszty ze wszystkich zmierzonych sesji projektu (${nCalls(md.cost.total.records)}), według cen API z ${md.prices.date} (${sourceSaid(md.prices.source)}). Starsze pomiary nie mają zapisanego etapu.`}</Text></Box>,
  ]
  const [first, ...lighter] = IN_WORDS
  return { scene, body: lighter.reduce((made, inWords) => (!c.isDrawn || isFitting(made) ? made : bodyWith(inWords)), bodyWith(first!)) }
}
