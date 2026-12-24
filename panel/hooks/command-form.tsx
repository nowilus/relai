// relai-panel: the open form of a command, above the tiles of "Komendy" (E2, E5; moved out of pane-commands.tsx in
// USPRAWNIENIA_PANELU E5): the options, the exact text that goes to the chat, then the button only when it can go out.
// A mod the session lacks has its install line instead, a way to copy it and what to do next (U12). No `$` here
// (P-023 pkt 10): register.tsx does each send.

import type { RenderChildren } from 'claude-code'
import { MOD_FORMS, buildCommand, isShown, modOf, valueOf } from './core/commands.mjs'
import type { Field, Form } from './core/commands.mjs'
import { copyText } from './core/decisions.mjs'
import { decimal, pl, translator } from './core/lang.mjs'
import type { CleanChoices } from './core/decisions.mjs'
import type { PlanState } from './core/plan-state.mjs'
import { NAMES, THEME } from './core/theme.mjs'
import { EN as COMMAND_WORDS } from './core/words-commands.mjs'
import { EN as FORM_WORDS } from './core/words-command-form.mjs'
import { EN as THEME_WORDS } from './core/words-theme.mjs'
import type { PanelIcon } from './core/trail.mjs'
import type { PaneData, StagePick } from './data'
import { KEEPER } from './keeper-now'
import type { ChatMode } from './launch'
import { NONE } from './pane-parts'
import type { Ctx, Parts } from './pane-parts'

const tr = translator(COMMAND_WORDS, THEME_WORDS, FORM_WORDS)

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
const INSTALL_TODO = pl('Wklej je w terminalu, w folderze tego projektu. Potem wpisz w czacie /reload-plugins i otwórz panel jeszcze raz komendą /relai-panel.')
export const installTodo = () => tr(INSTALL_TODO)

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
  const close = () => p.act('close', tr`Zamknij`, 'no', 'calm', () => s.pick(command))
  const title = tr(MOD_FORMS.find((f) => f.command === command)?.title ?? NAMES[command]?.[0] ?? command)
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
      <Box key="install-what"><Text color={THEME.title}>{tr`Tę komendę daje mod „${tr(mod.title)}”, a w tej sesji go nie ma. ${tr(mod.what)}`}</Text></Box>,
      <Box key="install" flexDirection="column"><Text color={THEME.mark}>{mod.install}</Text></Box>,
      <Box key="install-next"><Text color={THEME.body}>{tr`Skopiuj polecenie. ${installTodo()}`}</Text></Box>,
      <Box key="actions" flexDirection="row" flexWrap="wrap" gap={1}>
        {p.act('copy-install', tr`Kopiuj polecenie`, 'list', 'main', () => s.copy(mod.install, installTodo()))}
        {close()}
      </Box>,
    ])
  }

  // UX accepted 2026-10-12: the new session first and the default on the desktop
  const chats: { value: ChatMode, label: string }[] = [
    ...(s.canNew ? [{ value: 'new' as const, label: tr`nowa — otwiera się obok i tam pyta o start` }] : []),
    { value: 'fresh', label: tr`świeża — /clear po „Tak”, potem etap` },
    { value: 'current', label: tr`ta — etap w tej sesji` },
  ]
  const current = formValues(s.values, form)
  const fieldEl = (f: Field) => {
    const k = fieldKey(command, f.key)
    if (f.kind === 'choice') {
      return (
        <Select key={`f-${f.key}`} label={tr(f.label) + ': '} value={valueOf(f, current) || NONE}
          options={f.options.map((o) => ({ value: o.value || NONE, label: tr(o.label) }))}
          onSelect={(v) => s.setValue(k, v === NONE ? '' : v)} />
      )
    }
    const hint = f.placeholder ?? f.patternHint
    return (
      <Input key={`f-${f.key}`} label={tr(f.label) + ': '} value={current[f.key] ?? ''}
        placeholder={f.kind === 'path' ? tr`ścieżka` : hint ? tr(hint) : ''}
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
    ? [p.act('prepare', tr`Przygotuj start`, 'play', 'main', () => s.prepareStage(ready?.plan ?? current.topic ?? '', ready?.stage.id ?? current.stage ?? '', s.chat), undefined, true),
        p.act('copy', tr`Kopiuj prompt`, 'list', 'calm', () => s.copy(copyWhat))] // no "✓" on the label: the strip knows whether the clipboard took it
    : isCarded
      ? [p.act('prepare', tr`Przygotuj`, 'play', 'main', () => s.prepareCommand(command as 'relai-update' | 'relai-models'), undefined, true)]
      : [p.act('send', tr`Wyślij do czatu`, 'push', 'main', () => s.sendCommand(name ?? command, built.args, built.text), tr`✓ Wysłano`)]

  return framed(p.flashBorder(isCarded ? 'prepare' : 'send', THEME.accent), [
    ...(look.hint ? [<Box key="form-hint"><Text color={THEME.mark}>{look.hint}</Text></Box>] : []),
    ...(fields.length ? fields : [<Text key="no-options" color={THEME.body}>{isCarded ? tr`Ta komenda nie ma opcji — przygotuj kartę i potwierdź.` : tr`Ta komenda nie ma opcji — wystarczy ją wysłać.`}</Text>]),
    ...(isNow ? [<Box key="form-now" flexDirection="column"><Text color={THEME.body}>{tr`Teraz ustawione: ${isNow}`}</Text></Box>] : []),
    ...(isStage ? [<Select key="f-chat" label={tr`Sesja: `} value={s.chat} options={chats}
      onSelect={(v) => s.setChat(chats.find((o) => o.value === v)?.value ?? 'fresh')} />] : []),
    <Box key="preview" flexDirection="column">{p.well('preview-well', isCarded ? tr`${built.text} — po „Tak” na karcie` : built.text, true)}</Box>,
    ...(built.errors.length ? [<Box key="errors"><Text color={THEME.accentText}>{'⚠ ' + built.errors.join(' · ')}</Text></Box>] : []),
    ...(built.isOk && name !== null ? [] : [<Box key="no-send"><Text color={THEME.body}>{name === null ? tr`Komenda niedostępna w tej sesji — nic nie zostanie wysłane.` : tr`Popraw opcje, żeby wysłać.`}</Text></Box>]),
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
        <Text color={THEME.body}>{tr`Lista grup do wyboru: raport narzędzia sprzątania, bez kasowania.`}</Text>
        <Box key="clean-load" flexDirection="row">{p.act('clean-load', tr`Wczytaj listę`, 'list', 'calm', () => s.loadClean())}</Box>
      </Box>
    )
  }
  const nPicked = clean.groups.filter((g) => g.isPicked).length
  return (
    <Box key="clean" flexDirection="column" gap={gap}>
      {/* "Nothing to clean" only after a report that was read: a failed one says so and stays (C1-10) */}
      {clean.error
        ? <Text bold color={THEME.accentText}>{tr`⚠ Nie wczytano listy: ${clean.error}`}</Text>
        : <Text bold color={THEME.title}>{clean.groups.length ? tr`Grupy do wyboru · zaznaczone ${nPicked} z ${clean.groups.length}` : tr`Raport pusty — nie ma czego sprzątać.`}</Text>}
      {clean.groups.map((g) => (
        <Box key={`clean-${g.id}`} flexDirection="row" alignItems="center" columnGap={1} paddingX={1}
          {...p.frame(g.isPicked)} borderColor={p.flashBorder(`clean-pick-${g.id}`, g.isPicked ? THEME.accent : THEME.line)} backgroundColor={g.isPicked ? THEME.cardOn : THEME.card}>
          <Text bold color={g.isPicked ? THEME.accentText : THEME.body}>{g.isPicked ? '☒' : '☐'}</Text>
          <Box key={`clean-t-${g.id}`} flexDirection="column" flexGrow={1} flexShrink={1}>
            <Text color={THEME.title}>{g.name}</Text>
            <Text color={THEME.body}>{`${tr.count(g.count, 'poz.', 'poz.', 'poz.')} · ${decimal((g.bytes / 1048576).toFixed(2))} MB`}</Text>
          </Box>
          {/* The surface's own button: the list may be long, and a drawing in each row passes what the desktop draws at 18 rows */}
          {p.btn(`clean-pick-${g.id}`, g.isPicked ? tr`Odznacz` : tr`Zaznacz`, 'secondary', () => s.toggleClean(g.id))}
        </Box>
      ))}
      {clean.kept.length ? [<Text key="clean-kept-h" bold color={THEME.mark}>{tr`Chronione — poza wyborem`}</Text>,
        ...clean.kept.map((k, i) => <Text key={`clean-kept-${i}`} color={THEME.body}>{`🔒 ${k.path} · ${k.reason}`}</Text>)] : []}
      <Box key="clean-act" flexDirection="row" flexWrap="wrap" gap={1}>
        {nPicked ? p.act('clean-prepare', tr`Przygotuj sprzątanie`, 'bin', 'main', () => s.prepareClean(clean)) : []}
        {p.act('clean-reload', tr`Wczytaj ponownie`, 'again', 'calm', () => s.loadClean())}
      </Box>
    </Box>
  )
}
