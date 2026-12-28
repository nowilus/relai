// relai-wzor-sceny: the pane — the switch of looks, tabs, the question, the scene, then tiles, cards and lists in the look
// chosen (NOWY_WYGLAD E1, round 2). No `$` here: every press is a callback register.tsx made.

import type { Elements, RenderChildren } from 'claude-code'
import type { SceneStrip, SceneTab, SceneTweak } from '../types'
import type { CostData, DocsData, NowData } from './data'
import { pct, usd } from './fmt'
import { plural } from './core/measure.mjs'
import { MOD_FORMS } from './core/commands.mjs'
import { edited, isEdited, kb } from './core/documents.mjs'
import type { Doc } from './core/documents.mjs'
import { statusWords } from './core/plan-state.mjs'
import type { StageState } from './core/stageart.mjs'
import { FEATURED, GROUPS, NAMES } from './core/theme.mjs'
import { LOOKS, gallery, light } from './looks.mjs'
import { ICON_NAMES } from './names'
import { pieces } from './pieces'
import type { Row, Tile } from './pieces'
import { roadTiles } from './plan-road'
import { sceneCosts, sceneDocs, sceneNow } from './scene.mjs'

/** CSS px of a column of the pane: 438 px at 58 columns, measured 2026-12-23 on 2.1.355 (P-024 says 8.2: then a row of two tiles is cut). */
const PX = 7.5
const FEW_ROWS = 6
const MANY_ROWS = 12

export type Meters = {
  costUsd: number | null
  five: number | null, week: number | null // percent used
  fiveResets: string | null
  cacheLeft: number | null, cacheTtlMin: number // minutes left; null: nothing cached
}
export type Model = {
  tab: SceneTab, strip: SceneStrip, columns: number, isWorking: boolean, isWorst: boolean, isDrawn: boolean
  tweak: SceneTweak
  held: number // columns the pane is held to; 0: its own
  project: { name: string, branch: string | null }
  agents: { role: string, hue: number }[]
  now: NowData, costs: CostData, docs: DocsData, meters: Meters
  open: string[]
}
export type Press = {
  tab: (t: SceneTab) => void
  strip: (s: SceneStrip) => void
  doc: (id: string) => void
  fold: (group: string) => void
  group: (id: string) => void
  tweak: (t: Partial<SceneTweak>) => void
  width: () => void
  worst: () => void
  other: () => void
}

const STATE: Readonly<Record<string, StageState>> = { ZREALIZOWANY: 'done', 'W TOKU': 'now', 'GOTOWY DO STARTU': 'ready', 'POMINIĘTY': 'skipped' }
const TABS: readonly (readonly [SceneTab, string, string, string])[] = [['now', 'Teraz', 'today', 'amber'], ['costs', 'Koszty', 'costs', 'teal'], ['docs', 'Dokumenty', 'docs', 'blue'], ['commands', 'Komendy', 'crew', 'clay']]
const HUE_CYCLE = ['amber', 'teal', 'blue', 'green', 'clay'] as const
const GROUP_LOOK: Readonly<Record<string, readonly [string, string]>> = { work: ['working', 'amber'], know: ['lifebuoy', 'blue'], care: ['security', 'green'] }
const MOD_ICON: Readonly<Record<string, string>> = {
  'relai-agents': 'agents', 'relai-cache-keeper': 'keeper', 'relai-cache-keeper-keepwarm': 'keepwarm', 'relai-cache-keeper-handoff': 'handoff', 'relai-mods': 'mods',
  'relai-browser': 'browser', 'relai-input-router': 'funnel', 'relai-model-router': 'router', 'relai-effort': 'effort', 'relai-research': 'research',
}
const toneOf = (left: number) => (left < 0.1 ? 'bad' : left < 0.3 ? 'mid' : 'ok')
const span = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h ${Math.round(min % 60)} min` : `${Math.max(0, Math.round(min))} min`)
const folderOf = (path: string) => path.slice(0, Math.max(0, path.lastIndexOf('/'))) || 'folder projektu'
const hueOf = (i: number) => HUE_CYCLE[i % HUE_CYCLE.length] ?? 'amber'

export function view(m: Model, on: Press, el: Elements['desktop']): RenderChildren {
  const { Box, Text, Button, Svg, Markdown } = el
  const whole = Math.floor(m.columns * PX)
  const { look, isBright, isBig, isOpen: isTweaking, isIcons } = m.tweak
  const draw = pieces({ look, isBright, isBig }, whole, el)
  const plan = m.now.plan.kind === 'ok' ? m.now.plan : null
  const stage = plan?.stage ?? null

  // The scene, or the same data in one sentence where nothing can be drawn
  const scene = (drawn: { svg: string, width: number, height: number } | null, said: string, isInteractive = false) => {
    if (!m.isDrawn) return [<Text key="scene" color="inactive">{said}</Text>]
    if (!drawn) return []
    return [<Box key="scene" flexShrink={0} flexDirection="column"><Svg source={light(drawn.svg)} alt={said} width={drawn.width} height={drawn.height} {...(isInteractive ? { isInteractive: true } : {})} /></Box>]
  }

  // ---------- the switch of looks: of the trial alone, never of the panel ----------
  const tweak = [
    draw.heading('tweak', { icon: 'palette', title: 'Wygląd próbny', count: LOOKS.find(([id]) => id === look)?.[1] ?? '', isOpen: isTweaking }, () => on.tweak({ isOpen: !isTweaking })),
    ...(isTweaking ? [
      draw.looks(LOOKS.map(([id, name]) => ({ key: `look-${id}`, label: `Wygląd ${name}`, press: () => on.tweak({ look: id }) })), LOOKS),
      draw.acts('tweaks', [
        { key: 'tw-bright', label: isBright ? 'Spokojne barwy' : 'Żywe barwy', icon: 'eye', role: 'calm', press: () => on.tweak({ isBright: !isBright }) },
        { key: 'tw-big', label: isBig ? 'Mniejsze ikony' : 'Większe ikony', icon: isBig ? 'down' : 'up', role: 'calm', press: () => on.tweak({ isBig: !isBig }) },
        { key: 'tw-icons', label: isIcons ? 'Wróć do panelu' : 'Wszystkie ikony', icon: isIcons ? 'no' : 'list', role: 'calm', press: () => on.tweak({ isIcons: !isIcons }) },
      ]),
      draw.acts('measures', [
        { key: 'me-width', label: `Szerokość: ${m.held || 'panelu'}`, icon: 'beside', role: 'calm', press: on.width },
        { key: 'me-worst', label: m.isWorst ? 'Prawdziwe dane' : 'Najcięższe dane', icon: 'push', role: 'calm', press: on.worst },
        { key: 'me-other', label: `Projekt: ${m.project.name}`, icon: 'again', role: 'calm', press: on.other },
      ]),
    ] : []),
  ]

  // ---------- the question before a change, and its answer ----------
  const command = m.strip.kind === 'command' ? m.strip.name ?? '' : ''
  const commandName = NAMES[command as keyof typeof NAMES]?.[0] ?? MOD_FORMS.find((f) => f.command === command)?.title ?? command
  const ask = m.strip.kind === 'stage' && plan && stage ? { title: `Uruchomić etap ${stage.id}, „${stage.name}”?`, note: `Plan ${plan.plan} · otworzę nową sesję, ta rozmowa zostaje bez zmian.` }
    : m.strip.kind === 'command' ? { title: `Uruchomić „${commandName}”?`, note: `Wyślę do rozmowy /${command}` }
      : { title: 'Przygotować plan w tym projekcie?', note: 'Claude zapyta, co ma powstać, i dopiero potem napisze plan.' }
  const strip = m.strip.kind === 'idle' ? []
    : m.strip.kind === 'done' ? [draw.card('strip', {
      icon: 'done', hue: 'green', eyebrow: 'Zrobione', title: 'To jest wzór, nic nie uruchomiłem', note: 'W prawdziwym panelu stałby tu wynik.', tone: 'm',
      acts: [{ key: 'strip-hide', label: 'Schowaj', icon: 'no', role: 'calm', press: () => on.strip({ kind: 'idle' }) }],
    })]
      : [draw.card('strip', {
        icon: 'question', hue: 'amber', eyebrow: 'Do potwierdzenia', title: ask.title, note: ask.note, tone: 'm',
        acts: [
          { key: 'strip-yes', label: 'Tak', icon: 'yes', role: 'main', press: () => on.strip({ kind: 'done' }) },
          { key: 'strip-no', label: 'Nie, zostaw', icon: 'no', role: 'stop', press: () => on.strip({ kind: 'idle' }) },
        ],
      })]

  // ---------- Teraz ----------
  const stages = (plan?.list ?? []).map((s) => ({ id: s.id, state: STATE[s.status] ?? ('wait' as const) }))
  const nowTab = (): RenderChildren[] => {
    const p = m.now.progress
    const crowd = m.agents.length
    const said = [
      m.project.branch ? `Projekt ${m.project.name}, gałąź ${m.project.branch}.` : `Projekt ${m.project.name}.`,
      plan ? `Plan ${plan.plan}: ${plan.closed} z ${plan.stages} etapów zamkniętych${stage ? `, ${stage.id} ${statusWords(stage.status)}` : ''}.` : 'Bez aktywnego planu.',
      m.isWorking ? `Claude pracuje${crowd ? `, a z nim ${crowd} ${plural(crowd, 'agent', 'agenci', 'agentów')}` : ''}.` : 'Nikt teraz nie pracuje.',
    ].join(' ')
    const isRunning = stage?.status === 'W TOKU'
    const now = plan && stage ? draw.card('stage', {
      icon: 'stage', hue: 'amber', eyebrow: `${plan.plan} · ${stage.id} z ${plan.stages}`, title: stage.name || stage.id,
      note: `${statusWords(stage.status)}${p.total ? ` · ${p.done} z ${p.total} punktów weryfikacji` : ''}`, tone: isRunning ? 'ok' : 'go', done: p.done, total: p.total,
      acts: [{ key: 'stage-go', label: isRunning ? `Wróć do etapu ${stage.id}…` : `Uruchom etap ${stage.id}…`, icon: 'play', role: 'main', press: () => on.strip({ kind: 'stage' }) }],
    }) : draw.card('stage', {
      icon: 'map', hue: 'amber', eyebrow: 'Plan', title: plan ? 'Plan jest skończony' : 'Nie ma planu', tone: 'm',
      note: plan ? 'Każdy etap jest zamknięty.' : 'Droga zaczyna się od pierwszego planu. Możesz też pracować bez niego.',
      acts: [{ key: 'plan-go', label: 'Przygotuj plan…', icon: 'plus', role: 'main', press: () => on.strip({ kind: 'plan' }) }],
    })
    const cost = m.meters.costUsd ?? m.costs.report.total.usd
    const five = m.meters.five
    const tag = plan && stage ? m.costs.stages.rows.find((r) => r.tag === `${plan.plan}/${stage.id}`) : undefined
    const all = m.docs.groups.reduce((s, g) => s + g.docs.length, 0)
    const tiles: Tile[] = [
      { key: 't-cost', icon: 'costs', hue: 'amber', label: 'Koszt tej sesji', value: cost === null ? 'brak ceny' : usd(cost), note: tag ? `na tym etapie: ${usd(tag.group.usd)}` : 'według cennika API', go: 'Koszty', press: () => on.tab('costs') },
      ...(five === null ? [] : [{ key: 't-five', icon: 'now', hue: 'teal', label: 'Limit 5 godzin', value: `zostało ${100 - five} %`, note: m.meters.fiveResets ? `odnowi się o ${m.meters.fiveResets}` : 'bez godziny odnowienia', go: 'Koszty', share: (100 - five) / 100, press: () => on.tab('costs') }]),
      { key: 't-docs', icon: 'docs', hue: 'blue', label: 'Zmienione dokumenty', value: String(m.docs.edited.length), note: 'od ostatniego commita', go: 'Dokumenty', share: all ? m.docs.edited.length / all : 0, press: () => on.tab('docs') },
      ...(plan ? [{ key: 't-plan', icon: 'map', hue: 'green', label: 'Postęp planu', value: `${plan.closed} z ${plan.stages}`, note: 'etapów zamkniętych', go: '', share: plan.closed / Math.max(1, plan.stages) }] : []),
    ]
    return [
      ...scene(sceneNow({ px: whole, project: m.project, stages: stages.length, isWorking: m.isWorking, agents: m.agents,
        tiles: (count: number) => roadTiles(stages, '', stage?.id ?? '', count) }), said),
      now,
      draw.tiles('now-tiles', tiles),
    ]
  }

  // ---------- Koszty ----------
  const costsTab = (): RenderChildren[] => {
    const { report, effect, project, stages: spent, models } = m.costs
    const cost = m.meters.costUsd ?? report.total.usd
    const left = (used: number | null) => (used === null ? null : (100 - used) / 100)
    const [five, week] = [left(m.meters.five), left(m.meters.week)]
    const cache = m.meters.cacheLeft
    const objects = [
      ...(cost === null ? [] : [{ key: 'cost' as const, left: 1, tone: 'ok', value: usd(cost), label: 'ta sesja', title: `Koszt tej sesji: ${usd(cost)} w cenach API` }]),
      ...(five === null ? [] : [{ key: 'five' as const, left: five, tone: toneOf(five), value: `${Math.round(five * 100)} %`, label: 'limit 5 h', title: `Limit 5 godzin: zostało ${Math.round(five * 100)} %` }]),
      ...(week === null ? [] : [{ key: 'week' as const, left: week, tone: toneOf(week), value: `${Math.round(week * 100)} %`, label: 'tydzień', title: `Limit tygodnia: zostało ${Math.round(week * 100)} %` }]),
      ...(cache === null ? [] : [{ key: 'cache' as const, left: cache / m.meters.cacheTtlMin, tone: toneOf(cache / m.meters.cacheTtlMin), value: span(cache), label: 'cache', title: `Pamięć rozmowy wygaśnie za ${span(cache)}` }]),
    ]
    const ranked = (rows: { name: string, usd: number | null }[], icon: string): Row[] => {
      const top = [...rows].filter((r) => r.usd !== null).sort((a, b) => (b.usd ?? 0) - (a.usd ?? 0)).slice(0, FEW_ROWS)
      const most = Math.max(0.01, ...top.map((r) => r.usd ?? 0))
      return top.map((r, i) => ({ icon, hue: hueOf(i), name: r.name, note: '', end: [{ words: usd(r.usd), tone: 't' }], share: (r.usd ?? 0) / most, label: `${r.name}: ${usd(r.usd)}` }))
    }
    const byStage = ranked(spent.rows.map((r) => ({ name: r.tag.replace('/', ' · '), usd: r.group.usd })), 'stage')
    const byModel = ranked(models.map((x) => ({ name: x.model, usd: x.usd })), 'models')
    return [
      ...scene(sceneCosts({ px: whole, objects }), objects.length ? `${objects.map((x) => x.title).join('. ')}.` : 'Nie ma jeszcze czego pokazać.', true),
      draw.tiles('cost-tiles', [
        { key: 'c-sum', icon: 'calls', hue: 'amber', label: 'Zmierzone w tej sesji', value: usd(report.total.usd), note: `${report.records} ${plural(report.records, 'wywołanie', 'wywołania', 'wywołań')}${report.isPartial ? ', suma częściowa' : ''}`, go: '' },
        { key: 'c-cache', icon: 'cachehit', hue: 'teal', label: 'Wejście z cache', value: pct(effect.fromCache, 1), note: `oszczędność ${usd(Math.max(0, effect.noCacheUsd - effect.paidUsd))}`, go: '', share: effect.fromCache ?? 0 },
        { key: 'c-all', icon: 'project', hue: 'blue', label: 'Cały projekt', value: project.usd === null ? 'brak ceny' : usd(project.usd), note: `${project.sessions} ${plural(project.sessions, 'sesja', 'sesje', 'sesji')} z pomiarem`, go: '' },
        { key: 'c-day', icon: 'today', hue: 'green', label: 'Dzisiaj', value: project.todayUsd === null ? 'brak ceny' : usd(project.todayUsd), note: 'wszystkie sesje projektu', go: '' },
      ]),
      ...(byStage.length ? [draw.heading('h-stages', { icon: 'stage', title: 'Etapy w tej sesji', count: String(spent.rows.length), isOpen: null }), draw.list('stages', byStage)] : []),
      ...(byModel.length ? [draw.heading('h-models', { icon: 'models', title: 'Modele w projekcie', count: String(models.length), isOpen: null }), draw.list('models', byModel)] : []),
    ]
  }

  // ---------- Dokumenty ----------
  const docsTab = (): RenderChildren[] => {
    const { groups, edited: changed } = m.docs
    const o = m.docs.open
    const all = groups.reduce((s, g) => s + g.docs.length, 0)
    const said = `${all} ${plural(all, 'dokument', 'dokumenty', 'dokumentów')}, ${changed.length} ze zmianami od ostatniego commita${changed.length ? `: ${changed.slice(0, 6).map((d) => d.name).join(', ')}${changed.length > 6 ? ' i inne' : ''}` : ''}.`
    const drawn = sceneDocs({ px: whole, isMoving: m.isWorking, groups: groups.map((g) => ({ key: g.key, docs: g.docs.map((d) => ({ path: d.path, name: d.name, isEdited: isEdited(d), isHot: d.isChanged, isNew: d.isNew })) })) })
    const rowOf = (group: string) => (d: Doc): Row => {
      const isOpen = o?.doc.path === d.path && o.group === group
      return {
        icon: /^html?$/i.test(d.ext) ? 'page' : d.path.includes('archiwum') ? 'archive' : 'doc', hue: d.isChanged ? 'clay' : d.isNew ? 'green' : isEdited(d) ? 'amber' : 'teal',
        name: d.name, note: `${folderOf(d.path)} · ${kb(d.bytes)} · ${edited(d.mtimeMs, m.docs.now)}`, share: null, isOpen,
        end: d.isNew ? [{ words: 'nowy', tone: 'ok' }] : d.added === null ? [] : [{ words: `+${d.added}`, tone: 'ok' }, { words: `–${d.removed ?? 0}`, tone: 'bad' }],
        label: `${isOpen ? 'Zamknij' : 'Otwórz'} ${d.name}`, press: () => on.doc(isOpen ? '' : `${group}|${d.path}`),
      }
    }
    const preview = (group: string) => (o?.group === group ? [
      <Box key={`preview-${group}`} flexDirection="column" gap={1} paddingX={1} paddingY={1} borderStyle="round" borderColor="warning">
        <Text weight="semibold">{o.doc.name}</Text>
        {o.preview === null ? <Text key="p">Tego pliku panel nie pokaże w środku.</Text> : <Markdown key="p" text={o.preview.text.slice(0, 2500)} />}
        {draw.acts('preview-b', [{ key: 'preview-x', label: 'Zamknij', icon: 'no', role: 'calm', press: () => on.doc('') }])}
      </Box>,
    ] : [])
    const listOf = (group: string, docs: Doc[]) => {
      const isWhole = m.open.includes(`all:${group}`)
      const rows = docs.slice(0, isWhole ? MANY_ROWS : FEW_ROWS)
      const more = docs.length > FEW_ROWS ? [draw.acts(`more-${group}`, [{ key: `m-${group}`, label: isWhole ? 'Pokaż mniej' : `Pokaż więcej (${docs.length - rows.length})`, icon: isWhole ? 'up' : 'down', role: 'calm', press: () => on.fold(`all:${group}`) }])] : []
      return rows.length ? [draw.list(`l-${group}`, rows.map(rowOf(group))), ...more, ...preview(group)] : []
    }
    return [
      ...scene(drawn, said),
      draw.heading('h-changed', { icon: 'changelog', title: changed.length ? 'Zmienione od commita' : 'Bez zmian od commita', count: String(changed.length), isOpen: null }),
      ...(m.docs.gitError ? [<Text key="git" color="error">{m.docs.gitError}</Text>] : []),
      ...listOf('edited', changed),
      ...groups.flatMap((g) => {
        const isOpen = m.open.includes(g.key)
        const moved = g.docs.filter(isEdited).length
        return [
          draw.heading(`g-${g.key}`, { icon: g.key.includes('arch') ? 'archive' : 'folder', title: g.title, count: `${g.docs.length}${moved ? ` · ${moved} ze zmianami` : ''}`, isOpen }, () => on.fold(g.key)),
          ...(isOpen ? listOf(g.key, g.docs) : []),
        ]
      }),
    ]
  }

  // ---------- Komendy ----------
  const commandsTab = (): RenderChildren[] => {
    const cell = (id: string, hue: string, name: string, note: string, icon: string) => ({ key: `cmd-${id}`, label: `${name}. ${note}`, icon, hue, name, note, press: () => on.strip({ kind: 'command', name: id }) })
    const own = (id: string, hue: string) => { const [name, note] = NAMES[id as keyof typeof NAMES]; return cell(id, hue, name ?? id, note ?? '', id.replace('relai-', '')) }
    // One group open at a time: all of them at once would pass the app's limit of a tab, and make it long
    const last = m.open.findLast((x) => x.startsWith('cmd:')) ?? 'cmd:work'
    const part = (id: string, title: string, icon: string, cells: ReturnType<typeof cell>[]) => {
      const isOpen = last === `cmd:${id}`
      return [draw.heading(`h-${id}`, { icon, title, count: String(cells.length), isOpen }, () => on.group(isOpen ? 'cmd:none' : `cmd:${id}`)), ...(isOpen ? [draw.grid(`grid-${id}`, cells)] : [])]
    }
    return [
      draw.heading('h-featured', { icon: 'done', title: 'Polecane teraz', count: String(FEATURED.length), isOpen: null }),
      draw.grid('grid-featured', FEATURED.map((id, i) => own(id, hueOf(i)))),
      ...GROUPS.flatMap((g) => { const [icon, hue] = GROUP_LOOK[g.id] ?? ['commands', 'teal']; return part(g.id, g.title, icon, g.commands.map((id) => own(id, hue))) }),
      ...part('mods', 'Mody', 'mods', MOD_FORMS.map((f) => cell(f.command, 'teal', f.title, f.purpose, MOD_ICON[f.command] ?? 'mods'))),
    ]
  }

  // ---------- all the icons, a page of 24 at a time: all of them would pass the app's limit of a tab ----------
  const iconsTab = (): RenderChildren[] => {
    const half = ICON_NAMES.length / 2
    const isSecond = m.open.includes('icons:2')
    const names = ICON_NAMES.slice(isSecond ? half : 0, isSecond ? undefined : half)
    const drawn = [names.slice(0, 12), names.slice(12)].map((part) => ({ said: part.map(([, n]) => n).join(', '), ...gallery(part, whole) }))
    return [
      draw.heading('h-icons', { icon: 'palette', title: 'Ikony panelu', count: `${isSecond ? '25–48' : '1–24'} z ${ICON_NAMES.length}`, isOpen: null }),
      <Box key="icons" flexDirection="column" flexShrink={0}>{drawn.map((d) => <Svg source={d.svg} alt={d.said} width={d.width} height={d.height} />)}</Box>,
      draw.acts('icons-page', [{ key: 'icons-more', label: isSecond ? 'Pierwsze 24' : 'Następne 24', icon: isSecond ? 'up' : 'down', role: 'main', press: () => on.fold('icons:2') }]),
    ]
  }

  const tabs = m.isDrawn
    ? draw.tabs(TABS.map(([t, words, icon, hue]) => ({ key: `tab-${t}`, label: words, words, icon, hue, isOn: t === m.tab && !isIcons, press: () => on.tab(t) })))
    : <Box key="tabs" flexDirection="row" gap={1}>{TABS.map(([t, words]) => <Button key={`tab-${t}`} onPress={() => on.tab(t)}>{words}</Button>)}</Box>
  const body = { now: nowTab, costs: costsTab, docs: docsTab, commands: commandsTab }
  return (
    <Box key="pane" flexDirection="column" gap={1} width={m.columns}>
      {tweak}
      {tabs}
      {m.isWorst ? [<Text key="worst" color="error">Dane najgorsze, wymyślone do pomiaru.</Text>] : []}
      {strip}
      {isIcons ? iconsTab() : body[m.tab]()}
    </Box>
  )
}
