// relai-panel: the crew runs of the map (split out of pane-map.tsx in USPRAWNIENIA_PANELU E6): each run with its waves, its
// tasks as tiles that are picked by a press, what can be done with the picked ones, and the crew edited before the start.
// Merging and assigning is a view kept in the panel's own file; the files of a run change only through "Tak" on a card.
// No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { COMMAND_ICONS } from './core/icons-commands.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { FLOW, THEME } from './core/theme.mjs'
import { translator, pl } from './core/lang.mjs'
import { EN } from './core/words-map.mjs'
import { assignPicked, mergePicked, splitGroup, splitStage } from './core/flow.mjs'
import type { CrewRun, MapTask, Merges, TaskStatus } from './core/flow.mjs'
import { ROLES, RUNTIMES } from './core/decisions.mjs'
import type { Hue, PanelIcon } from './core/trail.mjs'
import type { MapData } from './data'
import { clip } from './fmt'
import type { MapCtx } from './pane-map'
import { NONE } from './pane-parts'
import type { Ctx, Parts } from './pane-parts'
import type { TrailCell } from './trail-draw'

const tr = translator(EN)

/** The words of FLOW.task (theme.mjs), said here in the project's language. */
export const TASK_WORDS: Readonly<Record<TaskStatus, string>> = { done: pl('gotowe'), running: pl('w toku'), failed: pl('nieudane'), pending: pl('czeka') }
export const nTasks = (n: number) => tr.count(n, 'zadanie', 'zadania', 'zadań')

const LOOK: Readonly<Record<TaskStatus, { icon: PanelIcon, hue: Hue }>> = {
  done: { icon: PANEL_ICONS.done!, hue: 'green' }, running: { icon: PANEL_ICONS.working!, hue: 'amber' },
  failed: { icon: PANEL_ICONS.error!, hue: 'clay' }, pending: { icon: PANEL_ICONS.doc!, hue: 'stone' },
}
const GRID_CELLS = 24 // tiles one drawing takes; with more it could pass the engine's limit of one drawing

/** What stands under the heading "Przebiegi załogi". */
export function crewRuns(c: Ctx, p: Parts, md: MapData, s: MapCtx): RenderChildren[] {
  const { Box, Text, Input, Select } = c.el
  const { draw, act, line, money } = p
  const gap = c.isGui ? 1 : 0

  const factsOf = (run: CrewRun, t: MapTask) => {
    const cost = md.tasks.find((x) => x.run === run.run && x.id === t.id)?.group
    const stage = splitStage(t.stage)
    return [t.id, tr(TASK_WORDS[t.status]), t.deps.length ? tr`po: ${t.deps.join(', ')}` : '', stage ? tr`etap ${stage.stage}` : '',
      cost && cost.records > 0 ? money(cost.usd) + (cost.isPartial ? tr` (częściowo)` : '') : ''].filter(Boolean).join(' · ')
  }
  const taskCell = (run: CrewRun, t: MapTask): TrailCell => {
    const id = `${run.run}/${t.id}`
    const isPicked = s.chosen.includes(id)
    const note = `${isPicked ? `${tr`zaznaczone`} · ` : ''}${factsOf(run, t)}`
    return {
      key: `pick-${id}`, label: isPicked ? tr`Odznacz: ${t.name}. ${note}` : tr`Zaznacz: ${t.name}. ${note}`, icon: LOOK[t.status].icon, hue: isPicked ? 'blue' : LOOK[t.status].hue,
      name: t.name, note, press: () => s.togglePick(id),
    }
  }
  // In words the name wraps beside its button: a native button keeps its label on one line
  const inWords = (t: TrailCell, isPicked: boolean) => (
    <Box key={`${t.key}-row`} flexDirection="row" paddingX={1}>
      {p.textAndAct(`${t.key}-main`,
        <Box key="words" flexDirection="column" flexGrow={1} flexShrink={1}>
          <Text bold color={THEME.title}>{t.name}</Text>
          <Text color={THEME.body}>{t.note}</Text>
        </Box>, p.btn(t.key, isPicked ? tr`Odznacz` : tr`Zaznacz`, 'secondary', t.press))}
    </Box>
  )
  // A merged task lists the tasks it holds, each still readable, and can be taken apart again
  const groupOf = (run: CrewRun, t: MapTask) => {
    const id = `${run.run}/${t.id}`
    return (
      <Box key={`task-${id}`} flexDirection="column" gap={gap} paddingX={1}>
        {t.members.length > 1 ? [<Box key="members" flexDirection="column">
          <Text color={THEME.body}>{tr`${t.id} łączy:`}</Text>
          {t.members.map((x) => <Text key={x.id} color={FLOW.task[x.status].color}>{`↳ ${x.id} · ${x.name} · ${FLOW.task[x.status].mark} ${tr(TASK_WORDS[x.status])}`}</Text>)}
        </Box>] : []}
        <Box key="act" flexDirection="row">
          {act(`split-${id}`, t.members.length > 1 ? tr`Rozdziel ${t.id}` : tr`Usuń przypisanie ${t.id}`, 'no', 'calm', () => { void s.saveMerges(md.merges, splitGroup(md.merges, t.id)) })}
        </Box>
      </Box>
    )
  }
  const tasks = (run: CrewRun, all: readonly MapTask[], key: string) => [
    ...(c.isDrawn ? Array.from({ length: Math.ceil(all.length / GRID_CELLS) }, (_, i) => (
      <Box key={`${key}-${i}`} flexDirection="column">{draw.grid(`${key}-grid-${i}`, all.slice(i * GRID_CELLS, (i + 1) * GRID_CELLS).map((t) => taskCell(run, t)))}</Box>
    )) : all.map((t) => inWords(taskCell(run, t), s.chosen.includes(`${run.run}/${t.id}`)))),
    ...all.filter((t) => t.isGroup).map((t) => groupOf(run, t)),
  ]

  // What the person can do with the tasks picked in a run: merge them, give them a stage
  const pickedActs = (run: CrewRun): RenderChildren[] => {
    const mine = s.chosen.filter((x) => x.startsWith(run.run + '/')).map((x) => x.slice(run.run.length + 1))
    if (!mine.length) return []
    const active = md.nodes.find((n) => n.place === 'active')
    const clear = () => s.clearPicks(run.run)
    const apply = (m: Merges) => { void s.saveMerges(md.merges, m).then((isSaved) => (isSaved ? clear() : undefined)) }
    return [
      <Box key={`run-act-${run.run}`} flexDirection="column" gap={gap} paddingX={1} borderStyle="round" borderColor={THEME.accent} backgroundColor={THEME.cardOn}>
        <Text bold color={THEME.title}>{tr`Zaznaczone: ${mine.join(', ')}`}</Text>
        {/* a tile cuts a long name; picked, the task says it whole */}
        {c.isDrawn ? run.waves.flatMap((w) => w.tasks).filter((t) => mine.includes(t.id)).map((t) => <Text key={`whole-${t.id}`} color={THEME.body}>{`${t.name} · ${factsOf(run, t)}`}</Text>) : []}
        <Box key={`run-btn-${run.run}`} flexDirection="row" flexWrap="wrap" gap={1}>
          {mine.length >= 2 ? act(`merge-${run.run}`, tr`Scal zaznaczone`, 'plus', 'main', () => apply(mergePicked(md.merges, run.run, mine))) : []}
          {act(`unpick-${run.run}`, tr`Wyczyść`, 'no', 'calm', () => { void clear() })}
        </Box>
        {active ? [<Select key={`assign-${run.run}`} label={tr`Przypisz do etapu: `} value={NONE}
          options={[{ value: NONE, label: tr`— wybierz —` }, { value: '-', label: tr`bez etapu` }, ...active.stages.map((x) => ({ value: `${active.name}/${x.id}`, label: `${x.id} · ${clip(x.name, 40)}` }))]}
          onSelect={(v) => { if (v !== NONE) apply(assignPicked(md.merges, run.run, mine, v === '-' ? null : v)) }} />] : []}
        <Text color={THEME.body}>{tr`Scalenie i przypisanie zapisują się w pliku panelu; pliki przebiegu zostają nietknięte.`}</Text>
      </Box>,
    ]
  }

  // The crew before "zaczynamy" (E5, 1c): role, tool and model of each task, from closed lists;
  // the waves follow the draft. Only a run without manifest.json opens; "Zatwierdź" makes the card
  const crewEditor = (run: string) => {
    const draft = s.drafts[run]
    if (!draft) return <Box key={`crew-edit-${run}`} flexDirection="row">{act(`crew-open-${run}`, tr`Edytuj skład`, 'list', 'calm', () => s.editCrew(run))}</Box>
    const change = (id: string, key: 'role' | 'runtime' | 'model', v: string) => s.editTask(run, id, key, v)
    const choice = (kept: string, all: readonly string[]) => [...(kept ? [] : [{ value: NONE, label: tr`— wybierz —` }]), ...all.map((x) => ({ value: x, label: x }))]
    return (
      <Box key={`crew-edit-${run}`} flexDirection="column" gap={gap} paddingX={1} borderStyle="round" borderColor={THEME.accent} backgroundColor={THEME.cardOn}>
        <Text bold color={THEME.title}>{tr`Skład przed startem · ${nTasks(draft.tasks.length)}`}</Text>
        {draft.tasks.map((t) => (
          <Box key={`crew-t-${run}-${t.id}`} flexDirection="column">
            <Text bold color={THEME.mark}>{`${t.id} · ${t.title || tr`bez tytułu`}`}</Text>
            <Select key={`crew-role-${run}-${t.id}`} label={tr`rola: `} value={t.role || NONE} options={choice(t.role, ROLES)}
              onSelect={(v) => { if (v !== NONE) change(t.id, 'role', v) }} />
            <Select key={`crew-rt-${run}-${t.id}`} label={tr`narzędzie: `} value={t.runtime || NONE} options={choice(t.runtime, RUNTIMES)}
              onSelect={(v) => { if (v !== NONE) change(t.id, 'runtime', v) }} />
            <Input key={`crew-model-${run}-${t.id}`} label="model: " value={t.model} placeholder={tr`np. opus, puste = domyślny`}
              onInput={(v) => change(t.id, 'model', v.trim())} /* kept at each letter, as every form field (C1-15) */
              onSubmit={(v) => change(t.id, 'model', v.trim())} />
          </Box>
        ))}
        <Box key={`crew-act-${run}`} flexDirection="row" flexWrap="wrap" gap={1}>
          {act(`crew-ok-${run}`, tr`Zatwierdź skład`, 'yes', 'main', () => s.confirmCrew(run))}
          {act(`crew-drop-${run}`, tr`Porzuć zmiany`, 'no', 'calm', () => s.dropDraft(run))}
        </Box>
        <Text color={THEME.body}>{tr`Plik zadania.json zapisze się dopiero po „Tak” na karcie.`}</Text>
      </Box>
    )
  }

  const runCard = (run: CrewRun) => {
    const count = run.waves.reduce((sum, w) => sum + w.tasks.reduce((n, t) => n + Math.max(1, t.members.length), 0), 0)
    return (
      <Box key={`run-${run.run}`} flexDirection="column" gap={gap}>
        <Box key={`run-head-${run.run}`} flexDirection="column">
          {draw.heading(`run-title-${run.run}`, { icon: COMMAND_ICONS.crew!, title: tr`Przebieg ${run.run}`, count: '', isOpen: null })}
          <Text color={run.error ? THEME.accentText : THEME.body}>{run.error || `${nTasks(count)} · ${tr.count(run.waves.length, 'fala', 'fale', 'fal')}`}</Text>
        </Box>
        {run.waves.map((w) => (
          <Box key={`wave-${run.run}-${w.n}`} flexDirection="column">
            <Text bold color={THEME.mark}>{w.isParallel ? tr`Fala ${w.n} · równolegle` : tr`Fala ${w.n} · pojedynczo`}</Text>
            {tasks(run, w.tasks, `wave-tasks-${run.run}-${w.n}`)}
          </Box>
        ))}
        {run.conflicts.length ? [line(`run-conf-${run.run}`, tr`Wspólne pliki: ${run.conflicts.map((x) => tr`${x.second} czeka na ${x.first}`).join('; ')}`)] : []}
        {pickedActs(run)}
        {crewEditor(run.run)}
      </Box>
    )
  }

  if (!md.runs.length) return [line('crew-none', tr`Brak przebiegów /relai-crew w tym projekcie. Pojawią się tu z .claude/relai/work/CREW/.`)]
  return [line('crew-about', tr`Fale i zależności z zadania.json, stan z manifest.json. Zaznacz zadania, żeby je scalić albo przypisać do etapu.`), ...md.runs.map(runCard)]
}
