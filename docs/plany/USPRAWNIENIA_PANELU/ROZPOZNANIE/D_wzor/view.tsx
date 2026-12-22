// The pattern drawn: a header, one fixed strip for the card, the work and the result, then the tab.
// Variant A "Kartki": framed tiles with words. Variant B "Lista": rows with fading rules and small
// tiles with the name under the icon. No `$` here: every press comes in as a callback.
import type { Elements, RenderChildren } from 'claude-code'
import type { Strip, Tab, Variant } from '../types'
import { ICONS } from './core/icons.mjs'
import { RULE, twoTone } from './core/theme.mjs'
import { COMMANDS, GROUPS, STAGE, TABS, TILES, actOf } from './data'
import type { Command, Tile } from './data'
import { HEADINGS } from './headings'

export type Model = {
  el: Elements['desktop'] | Elements['terminal'] | Elements['vscode']
  isGui: boolean
  isMeasured: boolean
  columns: number
  variant: Variant
  tab: Tab
  strip: Strip
  form: string
  field: string
}
export type Press = {
  tab: (t: Tab) => void
  ask: (act: string) => void
  yes: () => void
  no: () => void
  dismiss: () => void
  go: () => void
  open: (command: string) => void
  type: (text: string) => void
}

const TWO_FROM = 54 // columns from which tiles with words stand two in a row
const SMALL_TILE = 12 // cells: the longest single word of a short name, "Humanizacja", fits
const GAP = 1

// a long path breaks after a folder, never inside a name
const pathLines = (value: string) => (value.includes('/work/') ? [value.slice(0, value.indexOf('/work/') + 6), value.slice(value.indexOf('/work/') + 6)] : [value])
const twoLines = (name: string) => {
  const at = name.indexOf(' ')
  return at < 0 || name.length <= 11 ? [name] : [name.slice(0, at), name.slice(at + 1)]
}

export function view(m: Model, on: Press) {
  const { Box, Text, Button, Input } = m.el
  const Svg = m.isGui && 'Svg' in m.el ? m.el.Svg : null
  const isA = m.variant === 'A'
  const width = m.columns

  const heading = (text: string, size: 18 | 26) => {
    const art = HEADINGS[`${text}@${size}`]
    if (Svg && art) return <Box flexShrink={0}><Svg key={`h-${text}-${size}`} source={art.svg} alt={art.text} width={art.width} height={art.height} /></Box>
    return <Text weight="semibold" color="warning">{text}</Text>
  }
  const icon = (name: string, px: number) => {
    const source = ICONS[name]
    if (Svg && source) return <Box flexShrink={0}><Svg source={twoTone(source)} alt={name} width={px} height={px} /></Box>
    return <Box flexShrink={0}><Text color="warning">●</Text></Box>
  }
  const rule = (key: string) => (Svg ? <Box key={key}><Svg source={RULE.svg} alt="linia" height={RULE.height} /></Box> : <Box key={key} />)
  const small = (text: string, color: 'inactive' | 'warning' | 'success' | 'error' = 'inactive') => <Text size="footnote" color={color}>{text}</Text>

  const lines = (n: number) => (m.isMeasured ? {} : { maxLines: n })
  const tile = (key: string, label: string, press: () => void, inner: RenderChildren) => (m.isMeasured
    ? <Box key={key}>{inner}</Box>
    : <Button key={key} label={label} plain onPress={press}>{inner}</Button>)

  // ---------- the strip ----------
  const strip = () => {
    if (m.strip.kind === 'idle') return <Box key="strip" paddingX={1}>{small('Tu zobaczysz pytanie przed zmianą i wynik każdego kliknięcia.')}</Box>
    const act = actOf(m.strip.act, m.field)
    const frame = (color: 'warning' | 'success' | 'error' | 'promptBorder', children: RenderChildren) => (
      <Box key="strip" flexDirection="column" rowGap="xs" borderStyle="round" borderColor={color} paddingX={1} paddingY="xs">{children}</Box>
    )
    if (m.strip.kind === 'card') {
      return frame('warning', [
        heading('Do potwierdzenia', 18),
        <Text key="title" size="heading" weight="semibold">{act.title}</Text>,
        ...act.facts.map(([label, value]) => (
          <Box key={`fact-${label}`} flexDirection={width < TWO_FROM ? 'column' : 'row'} columnGap={2}>
            <Box width={width < TWO_FROM ? '100%' : 16} flexShrink={0}>{small(label)}</Box>
            <Box flexShrink={1} flexDirection="column">{(width < TWO_FROM ? pathLines(value) : [value]).map((part) => <Text key={part}>{part}</Text>)}</Box>
          </Box>
        )),
        ...(act.warn ? [<Text key="warn" color="error">{`⚠ ${act.warn}`}</Text>] : []),
        <Text key="after">{act.after}</Text>,
        <Box key="answers" flexDirection="row" flexWrap="wrap" columnGap={1} rowGap="xs">
          <Button key="yes" label={act.yes} variant="primary" onPress={on.yes} />
          <Button key="no" label="Nie, zostaw" onPress={on.no} />
        </Box>,
      ])
    }
    if (m.strip.kind === 'work') return frame('promptBorder', [heading('Pracuję nad tym', 18), <Text key="work" weight="semibold">{act.work}</Text>])
    const isDone = m.strip.kind === 'done'
    return frame(isDone ? 'success' : 'error', [
      heading(isDone ? 'Zrobione' : 'Nie udało się', 18),
      <Text key="said" weight="semibold" color={isDone ? 'success' : 'error'}>{`${isDone ? '✓' : '✗'} ${isDone ? act.done : act.fail}`}</Text>,
      <Text key="next">{isDone ? act.next : act.failNext}</Text>,
      <Box key="answers" flexDirection="row" flexWrap="wrap" columnGap={1} rowGap="xs">
        {isDone && act.isGoing ? [
          <Button key="go-split" label="Otwórz obok" variant="primary" onPress={() => on.go()} />,
        ] : []}
        {isDone ? [] : [<Button key="again" label="Spróbuj jeszcze raz" variant="primary" onPress={on.yes} />]}
        <Button key="ok" label="Schowaj" onPress={on.dismiss} />
      </Box>,
    ])
  }

  // ---------- "Teraz" ----------
  const steps = () => {
    const w = 100 / STAGE.all
    const marks = Array.from({ length: STAGE.all }, (_, i) => `<rect x="${(i * w + 0.6).toFixed(2)}%" y="2" width="${(w - 1.2).toFixed(2)}%" height="6" rx="3" class="${i < STAGE.done ? 'd' : i === STAGE.done ? 'n' : 'w'}"/>`).join('')
    const css = '.d{fill:#8fad93}.n{fill:none;stroke:#d9a134;stroke-width:1.6}.w{fill:none;stroke:#6b655b;stroke-width:1.2}@media (prefers-color-scheme:light){.d{fill:#4f7a57}.n{stroke:#9a6a12}.w{stroke:#a59d8f}}'
    if (!Svg) return <Text>{'█'.repeat(STAGE.done) + '░'.repeat(STAGE.all - STAGE.done)}</Text>
    return <Box key="steps"><Svg source={`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="10"><style>${css}</style>${marks}</svg>`} alt={`${STAGE.done} z ${STAGE.all} etapów zamkniętych`} height={10} /></Box>
  }
  const isAsked = m.strip.kind !== 'idle' && (m.strip.act === 'stage' || m.strip.act === 'relai-stage')
  const stage = () => (
    <Box key="stage" flexDirection="column" rowGap="xs" {...(isA ? { borderStyle: 'round', borderColor: 'subtle' as const, paddingX: 1, paddingY: 'xs' as const } : { paddingX: 1 })}>
      {small(`${STAGE.plan} · ${STAGE.place}`)}
      <Text size="title" weight="semibold">{`${STAGE.id} · ${STAGE.name}`}</Text>
      {small(isAsked && m.strip.kind === 'done' ? '✓ uruchomiony w nowej sesji' : `● ${STAGE.status}`, isAsked && m.strip.kind === 'done' ? 'success' : 'warning')}
      {steps()}
      <Text>{STAGE.next}</Text>
      {isAsked ? [] : [<Box key="stage-acts" flexDirection="row" flexWrap="wrap" columnGap={1} rowGap="xs">
        <Button key="start" label={`Uruchom etap ${STAGE.id}…`} variant="primary" onPress={() => on.ask('stage')} />
        <Button key="pick" label="Zmień pracę…" onPress={() => on.tab('map')} />
      </Box>]}
    </Box>
  )
  const perRow = width >= TWO_FROM ? 2 : 1
  const tileWidth = Math.floor((width - GAP * (perRow - 1)) / perRow)
  const nowTile = (t: Tile) => tile(`tile-${t.label}`, `${t.label}: ${t.value}. Otwórz ${t.to}`, () => on.tab(t.tab),
      <Box key={`tile-in-${t.label}`} width={tileWidth} flexDirection="row" columnGap={1} alignItems="center" borderStyle="round" borderColor="promptBorder" paddingX={1} paddingY="xs" hover={{ backgroundColor: 'promptBorder', borderColor: 'warning' }}>
        {icon(t.icon, 32)}
        <Box flexDirection="column" flexGrow={1} width={0}>
          {small(t.label)}
          <Text size="title" weight="semibold" tabular>{t.value}</Text>
          <Text size="footnote" color="inactive" {...lines(1)}>{t.line}</Text>
          {small(`${t.to} →`, 'warning')}
        </Box>
      </Box>)
  const nowRow = (t: Tile) => tile(`row-${t.label}`, `${t.label}: ${t.value}. Otwórz ${t.to}`, () => on.tab(t.tab),
      <Box key={`row-in-${t.label}`} width={width} flexDirection="row" columnGap={1} alignItems="center" paddingX={1} paddingY="xs" hover={{ backgroundColor: 'promptBorder' }}>
        {icon(t.icon, 24)}
        <Box flexDirection="column" flexGrow={1} width={0}><Text weight="semibold" {...lines(1)}>{t.label}</Text><Text size="footnote" color="inactive" {...lines(1)}>{t.line}</Text></Box>
        <Box flexShrink={0} flexDirection="column" alignItems="flex-end"><Text size="heading" weight="semibold" tabular>{t.value}</Text>{width < TWO_FROM ? [] : [small(`${t.to} →`, 'warning')]}</Box>
      </Box>)
  const nowTab = () => (isA
    ? [stage(), <Box key="tiles" flexDirection="row" flexWrap="wrap" columnGap={GAP} rowGap={GAP}>{TILES.map(nowTile)}</Box>]
    : [stage(), <Box key="rows" flexDirection="column">{TILES.flatMap((t) => [rule(`rule-${t.label}`), nowRow(t)])}</Box>])

  // ---------- "Komendy" ----------
  const form = () => {
    const c = COMMANDS.find((x) => x.id === m.form)
    if (!c) return []
    const isMissing = c.mod === 'off'
    return [
      <Box key="form" flexDirection="column" rowGap="xs" borderStyle="round" borderColor="claude" paddingX={1} paddingY="xs">
        <Box key="form-head" flexDirection="row" columnGap={1} alignItems="center">{icon(c.icon, 32)}<Box flexGrow={1} width={0} flexDirection="column"><Text size="heading" weight="semibold">{c.name}</Text>{small(c.about)}</Box></Box>
        {isMissing
          ? [<Text key="how">{`Zainstalujesz go poleceniem: claude plugin install ${c.id}@relai`}</Text>]
          : [
            ...(c.hint ? [<Input key="field" value={m.field} placeholder={c.hint} submitLabel="Wyślij do czatu" onInput={(text) => on.type(text)} onSubmit={() => on.ask(c.id)} />] : []),
            <Box key="goes">{small(`Do czatu pójdzie: /${c.id}${m.field ? ` ${m.field}` : ''}`)}</Box>,
          ]}
        <Box key="form-acts" flexDirection="row" flexWrap="wrap" columnGap={1} rowGap="xs">
          {c.hint ? [] : [<Button key="send" label={isMissing ? 'Kopiuj polecenie' : c.id === 'relai-stage' ? 'Uruchom etap…' : 'Wyślij do czatu'} variant="primary" onPress={() => on.ask(c.id)} />]}
          <Button key="close" label="Zamknij" onPress={() => on.open('')} />
        </Box>
      </Box>,
    ]
  }
  const wordTile = (c: Command) => tile(`cmd-${c.id}`, c.name, () => on.open(c.id),
      <Box key={`cmd-in-${c.id}`} width={tileWidth} flexDirection="row" columnGap={1} alignItems="center" borderStyle="round" borderColor={m.form === c.id ? 'claude' : 'promptBorder'} paddingX={1} paddingY="xs" hover={{ backgroundColor: 'promptBorder', borderColor: 'warning' }}>
        {icon(c.icon, 28)}
        <Box flexDirection="column" flexGrow={1} width={0}>
          <Text weight="semibold" {...lines(1)} {...(c.mod === 'off' ? { color: 'inactive' as const } : {})}>{c.name}</Text>
          <Text size="footnote" color="inactive" {...lines(1)}>{c.about}</Text>
        </Box>
      </Box>)
  const smallPerRow = Math.max(2, Math.floor((width + GAP) / (SMALL_TILE + GAP)))
  const smallWidth = Math.floor((width - GAP * (smallPerRow - 1)) / smallPerRow)
  const pictureTile = (c: Command) => tile(`cmd-${c.id}`, c.name, () => on.open(c.id),
      <Box key={`cmd-in-${c.id}`} width={smallWidth} height={5} flexDirection="column" alignItems="center" justifyContent="center" rowGap="xs" borderStyle="round" borderColor={m.form === c.id ? 'claude' : 'promptBorder'} hover={{ backgroundColor: 'promptBorder', borderColor: 'warning' }}>
        {icon(c.icon, 32)}
        <Box key={`name-${c.id}`} flexDirection="column" alignItems="center">{twoLines(c.short ?? c.name).map((part) => <Text key={part} size="footnote" weight="semibold" {...(c.mod === 'off' ? { color: 'inactive' as const } : {})}>{part}</Text>)}</Box>
      </Box>)
  const commandsTab = () => [
    ...form(),
    ...GROUPS.flatMap((g, i) => [
      ...(i > 0 && !isA ? [rule(`rule-${g.id}`)] : []),
      <Box key={`group-${g.id}`} flexDirection="column" rowGap="xs">
        {heading(g.title, 18)}
        <Box key={`grid-${g.id}`} flexDirection="row" flexWrap="wrap" columnGap={GAP} rowGap={isA ? 'xs' : GAP}>{g.commands.map(isA ? wordTile : pictureTile)}</Box>
      </Box>,
    ]),
  ]

  const later = () => [<Box key="later" flexDirection="column" rowGap="xs" paddingX={1}><Text size="heading" weight="semibold">{TABS.find(([t]) => t === m.tab)?.[1] ?? ''}</Text><Text>Tej zakładki wzór nie pokazuje. Zmienimy ją w etapie E6.</Text></Box>]
  const body = m.tab === 'now' ? nowTab() : m.tab === 'commands' ? commandsTab() : later()
  return (
    <Box key="wzor" flexDirection="column" rowGap={1} width={width}>
      {heading('Panel RelAI', 26)}
      <Box key="tabs" flexDirection="row" flexWrap="wrap" columnGap="xs" rowGap="xs">
        {TABS.map(([t, name]) => <Button key={`tab-${t}`} label={name} variant={m.tab === t ? 'primary' : 'secondary'} onPress={() => on.tab(t)} />)}
      </Box>
      {strip()}
      {body}
    </Box>
  )
}
