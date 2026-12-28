// relai-mods: the cockpit in the trail look (NOWY_WYGLAD E4; DESIGN.md 4.1b), on the desktop that holds drawings in
// buttons. The same data, keys and presses as the cockpit of words in views.tsx, which stays for the terminal, VS Code,
// an older app and a list too long to draw. No `$` here (P-017): the view carries what a press does.

import type { RenderChildren } from 'claude-code'
import { STATE_WORD, headerOf } from './inventory'
import type { Item } from './inventory'
import { FILTERS, SCOPE_KEY, isQueued, itemKey, lockOf, pageOf, pendingText, projectLabel, rowLockWord, scopeFacts, scopeStateWord, scopeWant, switchWord, visible } from './cockpit'
import type { Page } from './cockpit'
import { ENTRIES_KEY, askedOf, entriesFacts, entriesWords } from './entries'
import { KEY, flipSvg, lockAlt, lockedSvg } from './look'
import { GROUPS, breakable, details, isChosen, isOnRow, nameOf, tailOf } from './views'
import type { View } from './views'
import { MOD_ICONS } from './core/icons-mods.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { MOD_ICON_NAMES } from './core/theme.mjs'
import type { Hue, PanelIcon } from './core/trail.mjs'
import { trailDraw } from './trail-draw'
import type { TrailHow } from './trail-draw'
import { pick } from './trail-how'
import { trailRows } from './trail-rows'
import type { TrailStop } from './trail-rows'

/** px the frame of the decision card takes: its line and a cell of margin on both sides. */
const FRAME_PX = 32

/** Plugins of RelAI that open no pane of their own name. */
const OWN_ICONS: Readonly<Record<string, PanelIcon>> = { relai: PANEL_ICONS.core!, 'relai-panel': PANEL_ICONS.commands!, 'relai-progress': MOD_ICONS.agents! }
const KIND_ICON: Readonly<Record<Item['kind'], PanelIcon>> = { mod: MOD_ICONS.mods!, plugin: PANEL_ICONS.archive!, hook: PANEL_ICONS.calls! }
const KIND_HUE: Readonly<Record<Item['kind'], Hue>> = { mod: 'amber', plugin: 'blue', hook: 'clay' }

const iconOf = (i: Item): PanelIcon => {
  const name = nameOf(i)
  return (i.kind === 'hook' ? undefined : OWN_ICONS[name] ?? MOD_ICONS[MOD_ICON_NAMES[name] ?? '']) ?? KIND_ICON[i.kind]
}

// The row's second line: a change under way (the switch itself turns only when the CLI is done), off said in a word, why
// there is no switch, whose project, when it fires
const noteOf = (v: View, i: Item): string => [
  isQueued(v.queue, itemKey(i)) ? 'przełączam…' : '',
  isOnRow(i) || i.kind === 'hook' ? '' : STATE_WORD[i.state],
  i.kind === 'hook' ? '' : projectLabel(i, v.cwd),
  tailOf(i),
  lockOf(i) ? rowLockWord(i) : '',
].filter(Boolean).join(' · ')

// In a row the switch stands without its word: the letters of forty of them took the tree past its budget. The second
// line of the row says what is off, the button's name says what a press does, the details say both
function flip(v: View, i: Item, at: 'row' | 'detail') {
  const { Button } = v.el
  const Svg = v.Svg!
  const hasWord = at === 'detail'
  const k = itemKey(i)
  const lock = lockOf(i)
  if (lock) {
    const d = lockedSvg(hasWord)
    return { w: d.width, isTall: !hasWord, el: <Svg key={`${at}-lock-${k}`} source={d.svg} alt={lockAlt(lock)} width={d.width} height={d.height} /> }
  }
  if (i.kind === 'hook') return { w: 0, el: null }
  const isBusy = isQueued(v.queue, k)
  const word = isBusy ? '…' : switchWord(i.state)
  const want = i.state !== 'on'
  const d = flipSvg(i.state, word, hasWord)
  return {
    w: d.width,
    isTall: !hasWord,
    el: <Button key={`flip-${at}-${k}`} plain label={`${word} ${nameOf(i)}`} onPress={() => { if (!isBusy) v.onPress(k, want) }}><Svg source={d.svg} alt={word} width={d.width} height={d.height} /></Button>,
  }
}

function stopOf(v: View, i: Item): TrailStop {
  const { Box, Text } = v.el
  const k = itemKey(i)
  const isOpen = isChosen(v, i)
  const err = v.errors[k]
  return {
    key: `pick-${k}`,
    row: { icon: iconOf(i), hue: isOnRow(i) ? KIND_HUE[i.kind] : 'stone', name: nameOf(i), note: noteOf(v, i), end: [], share: null, isOpen },
    label: `${isOpen ? 'Zwiń' : 'Rozwiń'}: ${nameOf(i)}`,
    press: () => v.onPick(k),
    sides: [flip(v, i, 'row')],
    under: [
      ...(err ? [<Text key="err" color={KEY.failed}>{err}</Text>] : []),
      // The details of the words' cockpit, long paths in text that can be copied; the lock says its whole reason there
      ...(isOpen ? [<Box key="open" flexDirection="row">{details(v, i, 1, (x) => (
        <Box key="d-flip" flexDirection="row" columnGap={1} alignItems="center">
          {flip(v, x, 'detail').el}
          {lockOf(x) ? <Text key="d-lock" color={KEY.muted}>{lockOf(x)}</Text> : null}
        </Box>
      ))}</Box>] : []),
    ],
  }
}

type Kit = ReturnType<typeof trailDraw>

// The rows of a group before and after those that stand, each a press away
function pager(v: View, k: Kit, kind: string, count: number, at: Page): RenderChildren[] {
  if (at.last === 0) return []
  const size = at.page < at.last ? at.to - at.from : at.from / at.page
  const turn = (page: number, word: string, icon: 'up' | 'down') => ({
    key: `page-${kind}-${icon}`, label: `${word}: ${page * size + 1}–${Math.min(count, (page + 1) * size)} z ${count}`, icon, role: 'calm' as const, press: () => v.onPage(kind, page),
  })
  return [k.acts(`pager-${kind}`, [
    ...(at.page > 0 ? [turn(at.page - 1, 'Poprzednie', 'up')] : []),
    ...(at.page < at.last ? [turn(at.page + 1, 'Następne', 'down')] : []),
  ])]
}

function pendingCard(v: View, k: Kit): RenderChildren[] {
  const { Text } = v.el
  if (v.pending <= 0) return []
  return [
    k.card('pending', {
      icon: PANEL_ICONS.working!, hue: 'amber', eyebrow: 'Czeka na przeładowanie', title: pendingText(v.pending), note: '', tone: 'run',
      acts: [{ key: 'reload', label: 'Przeładuj', icon: 'again', role: 'main', press: v.onReload }],
    }),
    ...(v.note ? [<Text key="note" color={KEY.text}>{v.note}</Text>] : []),
  ]
}

// What waits on the person's decision is the one thing with a frame (DESIGN.md 4.1)
type Decision = { name: string, eyebrow: string, facts: Array<[string, string]>, question: string, yes: string, no: string, onDecide: (isYes: boolean) => void }

function decisionCard(v: View, how: TrailHow, d: Decision) {
  const { Box, Text } = v.el
  const k = trailDraw(v.el as Parameters<typeof trailDraw>[0], { ...how, px: how.px - FRAME_PX })
  return (
    <Box key={`${d.name}-card`} flexDirection="column" paddingX={1} rowGap={1} borderStyle="round" borderColor={KEY.accent}>
      {/* What a yes changes stands before the buttons that say it */}
      <Box key="facts" flexDirection="column">
        {d.facts.map(([label, value], n) => <Text key={`${d.name}-fact-${n}`} color={KEY.text}><Text color={KEY.muted}>{label}: </Text>{breakable(v, value)}</Text>)}
      </Box>
      {k.card(`${d.name}-ask`, {
        icon: PANEL_ICONS.question!, hue: 'amber', eyebrow: d.eyebrow, title: d.question, note: '', tone: 'm',
        acts: [
          { key: `${d.name}-yes`, label: d.yes, icon: 'yes', role: 'main', press: () => d.onDecide(true) },
          { key: `${d.name}-no`, label: d.no, icon: 'no', role: 'stop', press: () => d.onDecide(false) },
        ],
      })}
    </Box>
  )
}

// The install entries of folders that no longer exist (LEKKA_INSTALACJA E2), as entriesSection of views.tsx
function entriesSection(v: View, how: TrailHow, k: Kit): RenderChildren[] {
  const { Text } = v.el
  const e = v.entries
  const err = v.errors[ENTRIES_KEY]
  const said = [
    ...(v.entriesNote ? [<Text key="entries-note" color={KEY.done}>{breakable(v, v.entriesNote)}</Text>] : []),
    ...(err ? [<Text key="entries-err" color={KEY.failed}>{breakable(v, err)}</Text>] : []),
  ]
  if (!e || !e.dead.length) return said
  const words = entriesWords(e)
  const isBusy = isQueued(v.queue, ENTRIES_KEY)
  const isAsked = askedOf(e, v.entriesAsk).length > 0
  return [
    k.card('entries', {
      icon: PANEL_ICONS.archive!, hue: 'stone', eyebrow: words.eyebrow, title: words.title, note: '', tone: 'm',
      acts: [{ key: 'entries-clean', label: isBusy ? '…' : words.clean, icon: 'list', role: 'calm', press: () => { if (!isBusy && !isAsked) v.onEntriesAsk(e.dead.map((f) => f.key)) } }],
    }),
    ...(isAsked ? [decisionCard(v, how, { name: 'entries', eyebrow: words.eyebrow, ...entriesFacts(e, v.entriesAsk), yes: words.yes, no: words.no, onDecide: v.onEntriesDecide })] : []),
    ...said,
  ]
}

function scopeSection(v: View, how: TrailHow, k: Kit): RenderChildren[] {
  const { Text } = v.el
  const row = v.scope
  if (!row) return []
  const want = scopeWant(row)
  const isBusy = isQueued(v.queue, SCOPE_KEY)
  const err = v.errors[SCOPE_KEY]
  return [
    k.card('scope', {
      icon: PANEL_ICONS.core!, hue: row.isLocalOn ? 'green' : 'stone', eyebrow: 'RelAI w tym projekcie',
      // The sign before the state is not among the drawn letters; the hue and the word say it
      title: scopeStateWord(row).replace(/^\S\s/, ''), note: '', tone: 'm',
      acts: [{ key: 'scope-flip', label: isBusy ? '…' : want ? 'Włącz' : 'Wyłącz', icon: want ? 'play' : 'halt', role: 'calm', press: () => { if (!isBusy && !v.ask) v.onAsk(want) } }],
    }),
    ...(v.ask ? [decisionCard(v, how, {
      name: 'scope', eyebrow: 'Twoja decyzja', ...scopeFacts(row, v.ask === 'on'), yes: 'Tak', no: 'Nie', onDecide: (isYes) => v.onDecide(isYes, v.ask === 'on'),
    })] : []),
    ...(err ? [<Text key="scope-err" color={KEY.failed}>{err}</Text>] : []),
  ]
}

export function trailCockpit(v: View, how: TrailHow): RenderChildren {
  const { Box, Text, Input } = v.el
  const k = trailDraw(v.el as Parameters<typeof trailDraw>[0], how)
  const groups = GROUPS.map(([kind, word]) => ({ kind, word, rows: v.shown.filter((i) => i.kind === kind) })).filter((g) => g.rows.length)
  return (
    <Box key="cockpit" flexDirection="column" rowGap={1}>
      {k.card('head', { icon: MOD_ICONS.mods!, hue: 'blue', eyebrow: 'RelAI Mods', title: headerOf(v.inv), note: '', tone: 'm', acts: [] })}
      {v.inv.problem ? <Text key="problem" color={KEY.failed}>{v.inv.problem}</Text> : null}
      {pendingCard(v, k)}
      {scopeSection(v, how, k)}
      {entriesSection(v, how, k)}
      <Input key="query" label="Szukaj" placeholder="nazwa, opis, zdarzenie" value={v.query} onInput={(q) => v.onQuery(q)} onSubmit={(q) => v.onQuery(q)} />
      {k.acts('filters', FILTERS.map(([f, word]) => pick(how, {
        key: `filter-${f}`, label: `${word} ${visible(v.inv.items, f, '').length}`, isOn: f === v.filter, icon: 'list', press: () => v.onFilter(f),
      })))}
      {groups.map(({ kind, word, rows }) => {
        const count = kind === 'hook' ? `${rows.length} · tylko podgląd` : `${rows.filter(isOnRow).length}/${rows.length} włączone`
        const at = pageOf(rows.length, v.shown.length, groups.length, v.pages[kind] ?? 0)
        return (
          <Box key={`group-${kind}`} flexDirection="column" rowGap={1}>
            {k.heading(`group-head-${kind}`, { icon: KIND_ICON[kind], title: word, count, isOpen: null })}
            {trailRows(v.el as Parameters<typeof trailRows>[0], how, `list-${kind}`, rows.slice(at.from, at.to).map((i) => stopOf(v, i)))}
            {pager(v, k, kind, rows.length, at)}
          </Box>
        )
      })}
      {v.shown.length ? null : <Text key="none" color={KEY.muted}>Nic nie pasuje.</Text>}
    </Box>
  )
}
