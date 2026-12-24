// relai-panel: the open form of a command, above the tiles of "Komendy" (E2, E5; moved out of pane-commands.tsx in
// USPRAWNIENIA_PANELU E5): the options, the exact text that goes to the chat, then the button only when it can go out.
// A mod the session lacks has its install line instead, a way to copy it and what to do next (U12). No `$` here
// (P-023 pkt 10): register.tsx does each send.

import type { RenderChildren } from 'claude-code'
import { MOD_FORMS, buildCommand, isShown, modOf, valueOf } from './core/commands.mjs'
import type { Field, Form } from './core/commands.mjs'
import { copyText } from './core/decisions.mjs'
import type { CleanChoices } from './core/decisions.mjs'
import type { PlanState } from './core/plan-state.mjs'
import { NAMES, THEME } from './core/theme.mjs'
import type { PanelIcon } from './core/trail.mjs'
import type { PaneData, StagePick } from './data'
import { KEEPER } from './keeper-now'
import type { ChatMode } from './launch'
import { NONE } from './pane-parts'
import type { Ctx, Parts } from './pane-parts'

/** The session's commands, the active plan, the form's state, and the presses that send or change it. */
export type FormCtx = {
  data: PaneData
  plan: PlanState
  stagePick: StagePick
  picked: string
  values: Record<string, string>
  chat: ChatMode
  canNew: boolean // a new session only where the desktop app draws the pane (NOWA_SESJA)
  clean: CleanChoices | null
  keeperNow: (setting: string) => string // the cache keeper's setting as it stands (U22); '' when it is not known
  pick: (command: string) => void
  setValue: (key: string, v: string) => void
  setChat: (chat: ChatMode) => void
  prepareStage: (topic: string, stage: string, chat: ChatMode) => void
  copy: (text: string, next?: string) => void
  prepareCommand: (command: 'relai-update' | 'relai-models') => void
  sendCommand: (name: string, args: string, text: string) => void
  loadClean: () => void
  toggleClean: (id: string) => void
  prepareClean: (list: CleanChoices) => void
}

/** What a copied install line is good for: said beside it and after the copy. */
export const INSTALL_TODO = 'Wklej je w terminalu, w folderze tego projektu. Potem wpisz w czacie /reload-plugins i otwórz panel jeszcze raz komendą /relai-panel.'

const fieldKey = (command: string, key: string) => `${command}:${key}`

function formValues(all: Record<string, string>, form: Form): Record<string, string> {
  return Object.fromEntries(form.fields.flatMap((f) => {
    const v = all[fieldKey(form.command, f.key)]
    return v === undefined ? [] : [[f.key, v]]
  }))
}

export function drawer(c: Ctx, p: Parts, s: FormCtx, form: Form, look: { icon: PanelIcon, hint: string }): RenderChildren {
  const { el, isGui } = c
  const { Box, Text, Input, Select } = el
  const command = form.command
  const close = () => p.act('close', 'Zamknij', 'no', 'calm', () => s.pick(command))
  const title = MOD_FORMS.find((f) => f.command === command)?.title ?? NAMES[command]?.[0] ?? command
  const framed = (edge: string, items: RenderChildren[]) => (
    <Box key="form" flexDirection="column" rowGap={isGui ? 1 : 0}>
      {p.draw.heading('form-title', { icon: look.icon, title, count: p.isStacked && command.length > 14 ? '' : `/${command}`, isOpen: null })}
      <Box key="form-body" flexDirection="column" gap={isGui ? 1 : 0} paddingX={isGui && !p.isStacked ? 2 : 1} paddingY={isGui ? 1 : 0}
        borderStyle="round" borderColor={edge} backgroundColor={THEME.cardOn}>
        {items}
      </Box>
    </Box>
  )

  const name = s.data.names[command] ?? null
  const mod = modOf(command)
  // Copying sends nothing, so the decision of 2026-12-03 (no "Wyślij" for a missing mod) stands
  if (mod && name === null) {
    return framed(THEME.accent, [
      <Box key="install-what"><Text color={THEME.title}>{`Tę komendę daje mod „${mod.title}”, a w tej sesji go nie ma. ${mod.what}`}</Text></Box>,
      <Box key="install" flexDirection="column"><Text color={THEME.mark}>{mod.install}</Text></Box>,
      <Box key="install-next"><Text color={THEME.body}>{`Skopiuj polecenie. ${INSTALL_TODO}`}</Text></Box>,
      <Box key="actions" flexDirection="row" flexWrap="wrap" gap={1}>
        {p.act('copy-install', 'Kopiuj polecenie', 'list', 'main', () => s.copy(mod.install, INSTALL_TODO))}
        {close()}
      </Box>,
    ])
  }

  // UX accepted 2026-10-12: the new session first and the default on the desktop
  const chats: { value: ChatMode, label: string }[] = [
    ...(s.canNew ? [{ value: 'new' as const, label: 'nowa — otwiera się obok i tam pyta o start' }] : []),
    { value: 'fresh', label: 'świeża — /clear po „Tak”, potem etap' },
    { value: 'current', label: 'ta — etap w tej sesji' },
  ]
  const current = formValues(s.values, form)
  const fieldEl = (f: Field) => {
    const k = fieldKey(command, f.key)
    if (f.kind === 'choice') {
      return (
        <Select key={`f-${f.key}`} label={f.label + ': '} value={valueOf(f, current) || NONE}
          options={f.options.map((o) => ({ value: o.value || NONE, label: o.label }))}
          onSelect={(v) => s.setValue(k, v === NONE ? '' : v)} />
      )
    }
    return (
      <Input key={`f-${f.key}`} label={f.label + ': '} value={current[f.key] ?? ''}
        placeholder={f.kind === 'path' ? 'ścieżka' : f.placeholder ?? f.patternHint ?? ''}
        onInput={(v) => s.setValue(k, v)}
        onSubmit={(v) => s.setValue(k, v)} />
    )
  }

  const built = buildCommand(form, current, name ?? command)
  const fields = form.fields.filter((f) => isShown(f, current)).map(fieldEl)
  const isNow = command === KEEPER ? s.keeperNow(current.setting ?? '') : ''
  // E5: these commands start work or change the project, so the form prepares a card
  // instead of sending; /relai-clean keeps its report send and gains the list of groups
  const isStage = command === 'relai-stage'
  const isCarded = isStage || command === 'relai-update' || command === 'relai-models'
  // An empty form starts the stage the tile recommends: a plan run here before the active one
  // when that runs in another tool
  const isEmpty = isStage && !current.topic && !current.stage
  const ready = isEmpty && s.stagePick.kind === 'plan' ? s.stagePick : null
  const copyWhat = ready ? copyText(`docs/plany/${ready.plan}/STATUS.md`, ready.stage.id)
    : isEmpty && s.plan.kind === 'ok' && s.plan.stage ? copyText(s.plan.statusPath, s.plan.stage.id) : built.text
  const actions = isStage
    ? [p.act('prepare', 'Przygotuj start', 'play', 'main', () => s.prepareStage(ready?.plan ?? current.topic ?? '', ready?.stage.id ?? current.stage ?? '', s.chat), undefined, true),
        p.act('copy', 'Kopiuj prompt', 'list', 'calm', () => s.copy(copyWhat))] // no "✓" on the label: the strip knows whether the clipboard took it
    : isCarded
      ? [p.act('prepare', 'Przygotuj', 'play', 'main', () => s.prepareCommand(command as 'relai-update' | 'relai-models'), undefined, true)]
      : [p.act('send', 'Wyślij do czatu', 'push', 'main', () => s.sendCommand(name ?? command, built.args, built.text), '✓ Wysłano')]

  return framed(p.flashBorder(isCarded ? 'prepare' : 'send', THEME.accent), [
    ...(look.hint ? [<Box key="form-hint"><Text color={THEME.mark}>{look.hint}</Text></Box>] : []),
    ...(fields.length ? fields : [<Text key="no-options" color={THEME.body}>{isCarded ? 'Ta komenda nie ma opcji — przygotuj kartę i potwierdź.' : 'Ta komenda nie ma opcji — wystarczy ją wysłać.'}</Text>]),
    ...(isNow ? [<Box key="form-now" flexDirection="column"><Text color={THEME.body}>{`Teraz ustawione: ${isNow}`}</Text></Box>] : []),
    ...(isStage ? [<Select key="f-chat" label="Sesja: " value={s.chat} options={chats}
      onSelect={(v) => s.setChat(chats.find((o) => o.value === v)?.value ?? 'fresh')} />] : []),
    <Box key="preview" flexDirection="column">{p.well('preview-well', isCarded ? `${built.text} — po „Tak” na karcie` : built.text, true)}</Box>,
    ...(built.errors.length ? [<Box key="errors"><Text color={THEME.accentText}>{'⚠ ' + built.errors.join(' · ')}</Text></Box>] : []),
    ...(built.isOk && name !== null ? [] : [<Box key="no-send"><Text color={THEME.body}>{name === null ? 'Komenda niedostępna w tej sesji — nic nie zostanie wysłane.' : 'Popraw opcje, żeby wysłać.'}</Text></Box>]),
    <Box key="actions" flexDirection="row" flexWrap="wrap" gap={1}>
      {built.isOk && name !== null ? actions : []}
      {close()}
    </Box>,
    ...(command === 'relai-clean' && name !== null ? [cleanBlock(c, p, s)] : []),
  ])
}

// /relai-clean's groups: loaded through the one fixed process, none picked at the start, the
// protected ones apart with their reason; "Przygotuj sprzątanie" makes the card
function cleanBlock(c: Ctx, p: Parts, s: FormCtx): RenderChildren {
  const { Box, Text } = c.el
  const { clean } = s
  const gap = c.isGui ? 1 : 0
  if (clean === null) {
    return (
      <Box key="clean" flexDirection="column" gap={gap}>
        <Text color={THEME.body}>Lista grup do wyboru: raport narzędzia sprzątania, bez kasowania.</Text>
        <Box key="clean-load" flexDirection="row">{p.act('clean-load', 'Wczytaj listę', 'list', 'calm', () => s.loadClean())}</Box>
      </Box>
    )
  }
  const nPicked = clean.groups.filter((g) => g.isPicked).length
  return (
    <Box key="clean" flexDirection="column" gap={gap}>
      {/* "Nothing to clean" only after a report that was read: a failed one says so and stays (C1-10) */}
      {clean.error
        ? <Text bold color={THEME.accentText}>{`⚠ Nie wczytano listy: ${clean.error}`}</Text>
        : <Text bold color={THEME.title}>{clean.groups.length ? `Grupy do wyboru · zaznaczone ${nPicked} z ${clean.groups.length}` : 'Raport pusty — nie ma czego sprzątać.'}</Text>}
      {clean.groups.map((g) => (
        <Box key={`clean-${g.id}`} flexDirection="row" alignItems="center" columnGap={1} paddingX={1}
          {...p.frame(g.isPicked)} borderColor={p.flashBorder(`clean-pick-${g.id}`, g.isPicked ? THEME.accent : THEME.line)} backgroundColor={g.isPicked ? THEME.cardOn : THEME.card}>
          <Text bold color={g.isPicked ? THEME.accentText : THEME.body}>{g.isPicked ? '☒' : '☐'}</Text>
          <Box key={`clean-t-${g.id}`} flexDirection="column" flexGrow={1} flexShrink={1}>
            <Text color={THEME.title}>{g.name}</Text>
            <Text color={THEME.body}>{`${g.count} poz. · ${(g.bytes / 1048576).toFixed(2).replace('.', ',')} MB`}</Text>
          </Box>
          {/* The surface's own button: the list may be long, and a drawing in each row passes what the desktop draws at 18 rows */}
          {p.btn(`clean-pick-${g.id}`, g.isPicked ? 'Odznacz' : 'Zaznacz', 'secondary', () => s.toggleClean(g.id))}
        </Box>
      ))}
      {clean.kept.length ? [<Text key="clean-kept-h" bold color={THEME.mark}>Chronione — poza wyborem</Text>,
        ...clean.kept.map((k, i) => <Text key={`clean-kept-${i}`} color={THEME.body}>{`🔒 ${k.path} · ${k.reason}`}</Text>)] : []}
      <Box key="clean-act" flexDirection="row" flexWrap="wrap" gap={1}>
        {nPicked ? p.act('clean-prepare', 'Przygotuj sprzątanie', 'bin', 'main', () => s.prepareClean(clean)) : []}
        {p.act('clean-reload', 'Wczytaj ponownie', 'again', 'calm', () => s.loadClean())}
      </Box>
    </Box>
  )
}
