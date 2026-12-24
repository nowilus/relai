// relai-panel: the "Komendy" tab (E2, E8, E5; in the trail look since USPRAWNIENIA_PANELU E5, DESIGN.md 4.1b). From the
// top: the scene (the workshop, the recommended command in front), the open form, "Polecane teraz", the three groups and
// the mods as fields of tiles, each tile pressed anywhere on it (U14). One group is open at a time: all of them at once
// would pass what the desktop draws of a tab. The form stands above the tiles, whoever opened it; the forms themselves
// are reckoned in ./core/commands.mjs and drawn by command-form.tsx. Nothing reaches the chat but on a press of its
// button. No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { COMMAND_ICONS } from './core/icons-commands.mjs'
import { MOD_ICONS } from './core/icons-mods.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { MOD_FORMS, formOf } from './core/commands.mjs'
import { pl, translator } from './core/lang.mjs'
import type { PlanState } from './core/plan-state.mjs'
import { sceneCommands } from './core/scene-commands.mjs'
import { FEATURED, GROUPS, MOD_ICON_NAMES, NAMES, iconName } from './core/theme.mjs'
import type { Hue, PanelIcon } from './core/trail.mjs'
import { EN as COMMAND_WORDS } from './core/words-commands.mjs'
import { EN as FORM_WORDS } from './core/words-command-form.mjs'
import { EN as THEME_WORDS } from './core/words-theme.mjs'
import { drawer } from './command-form'
import type { FormCtx } from './command-form'
import type { StagePick } from './data'
import type { Ctx, Parts, TabView } from './pane-parts'
import type { TrailCell } from './trail-draw'

const tr = translator(COMMAND_WORDS, THEME_WORDS, FORM_WORDS)

// What the recommended stage says under its name: the plan and stage the band shows — or, while the active plan runs in
// another tool, a plan run here, else why there is none (2026-10-25)
function stageHint(plan: PlanState, pick: StagePick): string {
  if (pick.kind === 'plan') return `${pick.plan} · ${pick.stage.id} ${pick.stage.name}`
  if (pick.kind === 'elsewhere') return tr`aktywny plan ${pick.plan} prowadzony w ${pick.tool} — tu brak planu do uruchomienia`
  if (plan.kind !== 'ok') return ''
  return plan.stage ? `${plan.plan} · ${plan.stage.id} ${plan.stage.name}` : tr`${plan.plan} · wszystkie etapy zamknięte`
}

/** What the tab needs beyond its form: which group stands open, and the press that opens another. */
export type CommandsCtx = FormCtx & { group: GroupId | '', openGroup: (id: GroupId | '') => void }

const HUES: readonly Hue[] = ['amber', 'teal', 'clay']
/** The groups under "Polecane teraz": their icon and colour, and the word under their tools in the scene. */
const LOOK = {
  work: { icon: PANEL_ICONS.working!, hue: 'amber', label: pl('Praca') }, know: { icon: PANEL_ICONS.lifebuoy!, hue: 'blue', label: pl('Wiedza') },
  care: { icon: COMMAND_ICONS.security!, hue: 'green', label: pl('Porządek') }, mods: { icon: MOD_ICONS.mods!, hue: 'teal', label: pl('Mody') },
} as const satisfies Readonly<Record<string, { icon: PanelIcon, hue: Hue, label: string }>>
export type GroupId = keyof typeof LOOK
const isGroup = (id: string): id is GroupId => id in LOOK

const NARROW = 270 // px: under it a heading holds a title of 20 letters and nothing beside it
const LONG_TITLE = 20

/** The fold of a group, kept with the pane's other folds. */
export const GROUP_FOLD = 'cmd:'
/** The group open now: the first one until the person has turned any. */
export function openGroupOf(folds: Readonly<Record<string, boolean>>): GroupId | '' {
  const kept = Object.entries(folds).filter(([k]) => k.startsWith(GROUP_FOLD))
  if (!kept.length) return 'work'
  const id = kept.find(([, isOpen]) => isOpen)?.[0].slice(GROUP_FOLD.length) ?? ''
  return isGroup(id) ? id : ''
}
/** The folds with that group open and every other one closed; '' closes all. */
export const foldsWith = (id: GroupId | ''): Record<string, boolean> =>
  Object.fromEntries((Object.keys(LOOK) as GroupId[]).map((g) => [GROUP_FOLD + g, g === id]))

/** A command's own drawing: a RelAI command's, or its mod's. */
export const iconOf = (command: string): PanelIcon => COMMAND_ICONS[iconName(command)] ?? MOD_ICONS[MOD_ICON_NAMES[command] ?? ''] ?? PANEL_ICONS.commands!

export function commandsTab(c: Ctx, p: Parts, s: CommandsCtx): TabView {
  const { Box } = c.el
  const { draw } = p
  const { names } = s.data
  const isOff = (command: string) => (names[command] ?? null) === null

  // A tile: pressed anywhere it opens its form, pressed again it closes it. A command the session lacks is dimmed and
  // still opens: its form says why it cannot be sent, a missing mod's how to get it (U12)
  const cell = (command: string, hue: Hue, name: string, purpose: string, off: string): TrailCell => {
    const isOpen = command === s.picked
    const note = isOff(command) ? off : purpose
    return {
      key: `cmd-${command}`, label: `${isOpen ? tr`Zamknij` : tr`Otwórz`}: ${name} (/${command}). ${note}`,
      icon: iconOf(command), hue: isOff(command) ? 'stone' : hue, name, note, press: () => s.pick(command),
    }
  }
  const own = (command: string, hue: Hue) => {
    const [name, purpose] = NAMES[command] ?? [command, '']
    const hint = command === 'relai-stage' ? stageHint(s.plan, s.stagePick) : ''
    return cell(command, hue, tr(name ?? command), hint || (purpose ? tr(purpose) : ''), tr`Niedostępna w tej sesji`)
  }
  const field = (key: string, cells: TrailCell[]) => <Box key={key} flexDirection="column">{draw.grid(`${key}-grid`, cells)}</Box>

  const group = (id: GroupId, full: string, count: string, cells: () => TrailCell[]): RenderChildren => {
    const isOpen = s.group === id
    const said = tr(full)
    const title = p.px < NARROW && said.length > LONG_TITLE ? tr(LOOK[id].label) : said // never cut
    return (
      <Box key={`group-${id}`} flexDirection="column" rowGap={c.isGui ? 1 : 0}>
        {draw.heading(`fold-${GROUP_FOLD}${id}`, { icon: LOOK[id].icon, title, count, isOpen }, () => s.openGroup(isOpen ? '' : id))}
        {isOpen ? [field(`group-${id}-cells`, cells())] : []}
      </Box>
    )
  }

  const tool = (command: string) => ({ icon: iconOf(command), isOff: isOff(command) })
  const [first = 'relai-stage', ...others] = FEATURED
  const listed = MOD_FORMS.filter((f) => !isOff(f.command)).length
  const total = FEATURED.length + GROUPS.reduce((n, g) => n + g.commands.length, 0)
  const featured = isOff(first) ? null : { icon: iconOf(first), name: tr(NAMES[first]?.[0] ?? first), hue: 'amber' as const }
  const racks = [...GROUPS.filter((g) => isGroup(g.id)).map((g, i) => ({ label: tr(LOOK[g.id as GroupId].label), tools: [...g.commands, ...(i === 0 ? others : [])].map(tool) })),
    { label: tr(LOOK.mods.label), tools: MOD_FORMS.map((f) => tool(f.command)) }]
  // Full to the brim (the mods unfolded with the light under the pointer, a form open), the workshop lends its racks, the
  // mods' first: they stand open right below, and the tab does not jump by a scene's height
  const workshop = (most: number) => racks.map((_, lent) => racks.slice(0, racks.length - lent)).reduce<ReturnType<typeof sceneCommands>>((made, groups) => made ?? sceneCommands({ px: p.px, most, featured, groups }), null)
  const scene = (most: number): RenderChildren[] => draw.scene(
    workshop(most),
    tr`${tr.count(total, 'komenda', 'komendy', 'komend')} RelAI i ${tr.count(MOD_FORMS.length, 'komenda', 'komendy', 'komend')} modów, z tego ${listed} do użycia w tej sesji.`)

  const form = s.picked ? formOf(s.picked) : undefined
  return {
    scene,
    body: [
      ...(form ? [<Box key="form-top" flexDirection="column">{drawer(c, p, s, form, { icon: iconOf(form.command), hint: form.command === 'relai-stage' ? stageHint(s.plan, s.stagePick) : '' })}</Box>] : []),
      <Box key="group-featured" flexDirection="column" rowGap={c.isGui ? 1 : 0}>
        {draw.heading('featured', { icon: PANEL_ICONS.done!, title: tr`Polecane teraz`, count: '', isOpen: null })}
        {field('group-featured-cells', FEATURED.map((command, i) => own(command, HUES[i % HUES.length] ?? 'amber')))}
      </Box>,
      ...GROUPS.flatMap((g) => (isGroup(g.id) ? [group(g.id, g.title, String(g.commands.length), () => g.commands.map((command) => own(command, LOOK[g.id as GroupId].hue)))] : [])),
      group('mods', pl('Mody'), tr`${MOD_FORMS.length} · ${listed} w tej sesji`, () => MOD_FORMS.map((f) => cell(f.command, LOOK.mods.hue, tr(f.title), tr(f.purpose), tr`Nie masz tego moda. Otwórz, żeby go dodać`))),
    ],
  }
}
