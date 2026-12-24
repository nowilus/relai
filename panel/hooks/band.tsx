// relai-panel: the plan bar above the prompt as text (BAND, E9), in the shared grid of the RelAI bars: the terminal's and
// the mobile apps'. A surface that draws gets plan-bar.tsx since USPRAWNIENIA_PANELU E8 (Aneks C).
//
// Split out of register.tsx in E7 without a change of behavior; no `$` here (P-023 pkt 10):
// register.tsx resolves the element table and passes the plan and, while one waits, the
// confirmation card with the answer that runs it (AUDYT_MODOW Z1, brief v2); while the session's
// work is not chosen, the press that opens the pane on that choice (Z13).

import type { Elements, RenderChildren } from 'claude-code'
import { unitWords } from './focus'
import type { Work } from './focus'
import { translator } from './core/lang.mjs'
import { EN } from './core/words-bar.mjs'
import type { Card } from './core/decisions.mjs'
import { cardTitle, hasWarning } from './core/decisions.mjs'
import { BAND, BAR_LOOK, CHIP_KEY, KEY } from './core/theme.mjs'
import { barCard } from './bar-card'
import { ASKING } from './next-step'
import type { ActionKey, Step } from './next-step'
import { statusWords } from './core/plan-state.mjs'

const tr = translator(EN)

// Every surface's table carries Box, Text and Button, which is all a bar draws with
type AnyTable = Elements[keyof Elements]

// The card itself — label column, middle, figure, soft background — is the shared grid of the
// two bars (bar-card.tsx, the same file in relai-cache-keeper, Z6).

// The plan bar (brief v2 §2): one row — the plan and its stage, the stage's status, the stage's
// name truncated before the figure column — and on the right how many stages are closed. The
// session's cost is not here: it stands once, in the cache bar. No plan, or one that cannot be
// read, in words. A second row only while a confirmation card waits (brief v2 §1): the pane's own
// card (R4, D-35) — its title, "Tak", "Nie" — answered the same way as in the pane; it creates no
// consent of its own and goes when the card is answered.
// A card with a warning among its facts is not confirmed here, where they do not show: the row has
// "Zobacz" (`see` opens the pane, which draws the card on top) and "Nie" (USPRAWNIENIA_PANELU E1).
export type Waiting = { card: Card, decide: (said: 'tak' | 'nie') => void, see: () => void }

// What it draws is the session's work (Z12, Aneks A): its focus — a stage of a plan, a packet of a
// thread card — else the active plan; when the active plan is another one, a quiet mention of it
// stands last, and a session the active plan does not count as its own (its stages run in another
// tool) says so instead of borrowing the plan.
// A session whose work is not chosen (Z13, Aneks B, decided 2026-10-11: always the button) gets the
// second row with "Wybierz pracę…"; the press opens the pane on that choice (register.tsx holds `$`).
// One second row at most: a waiting card keeps it, and the sentence then stands in the first row.
// The row is the one next step (next-step.ts, USPRAWNIENIA_PANELU E8); the session's subagents have a
// bar of their own, relai-progress's.
export type NextRow = { step: Step, press: (key: ActionKey) => unknown }

// "Panel" (E4, U11) closes the second row, or the first when there is no other: a native button is taller than a line
// of text, so it never makes a row of its own.
export function band(el: AnyTable, isGui: boolean, columns: number, w: Work, onPane: () => unknown, waiting: Waiting | null = null, next: NextRow | null = null) {
  const { Box, Text, Button } = el
  const pane = <Box key="to-pane" flexShrink={0}><Button key="band-pane" label="Panel" variant="primary" onPress={onPane} /></Box>
  const p = w.plan
  const isPicking = !waiting && next?.step.kind === 'pick'
  const second = waiting ? [cardRow(el, isGui, waiting, pane)] : next ? [nextRow(el, isGui, next, pane)] : []
  const last = second.length ? [] : [pane]
  const mention = w.mention ? [<Text key="mention" color={KEY.muted} wrap="truncate">{w.mention}</Text>] : []
  if (p.kind !== 'ok') {
    const words = w.isAsking ? askingWords(w, isPicking)
      : w.focus?.kind === 'outside' ? tr`ta sesja: poza planem`
        : p.kind === 'none' ? tr`brak aktywnego planu` : tr`plan nieznany: ${p.reason}`
    const said = words ? [<Text key="words" bold color={KEY.text} wrap="truncate">{words}</Text>] : []
    return barCard(el, BAR_LOOK, isGui, columns, 'relai-band-frame', BAND.panel, [<Box key="plan" flexDirection="row" alignItems="center" columnGap={2}>{said}{mention}{last}</Box>, ...second], null)
  }
  const isBranch = w.unit === 'paczek'
  const title = p.stage ? `${p.plan} · ${p.stage.id}` : p.plan
  const status = isBranch ? tr`odnoga` : statusWords(p.stage ? p.stage.status : (p.planStatus ?? 'status nieznany'))
  const middle = [
    <Box key="plan" flexDirection="row" alignItems="center" columnGap={2}>
      {/* The plan and its status never break inside (E4, live 2026-10-15: "W / TOKU" in a narrow
          column); the stage name gives way on a base of zero (P-043 pkt 6) */}
      <Box key="plan-title" flexShrink={0}><Text bold color={KEY.text}>{title}</Text></Box>
      <Box key="plan-status" flexShrink={0}><Text bold color={KEY.running}>{status}</Text></Box>
      {p.stage ? [<Box key="plan-stage" width={0} flexGrow={1}><Text key="stage" color={KEY.muted} wrap="truncate">{p.stage.name}</Text></Box>] : []}
      {mention}
      {last}
    </Box>,
    ...second,
  ]
  return barCard(el, BAR_LOOK, isGui, columns, 'relai-band-frame', BAND.panel, middle, [`${p.closed}/${p.stages}`, unitWords(w.unit)])
}

// The first row of a session asking for its work: the sentence when no second row says it (a card
// waiting holds the row); else a focus that ended (a closed or missing card) in its own words, the
// mention of the active plan after it — or the mention alone. Never the same sentence twice in one
// bar: the chip beneath says it.
export function askingWords(w: Work, isPicking: boolean): string {
  if (!isPicking) return tr(ASKING)
  return w.focus ? w.label : ''
}

const TONE = { info: KEY.text, ok: KEY.done, error: KEY.failed } as const

// The next step's row (Z13, E8): its words and the native buttons, "Wybierz pracę…" first while the
// work is not chosen. What a press came to stands here too, never at the pane's end. It wraps rather
// than overflow — the words by the word, a truncated line would push the row out (P-043 pkt 6) — and
// keeps one cell off the row above on the desktop, as the card's row does (P-021 pkt 6). Gaps are
// numbers: 2.1.295 refuses the whole bar over a named one ("xs")
function nextRow(el: AnyTable, isGui: boolean, n: NextRow, pane: RenderChildren) {
  const { Box, Text, Button } = el
  const isPick = n.step.kind === 'pick'
  const color = isPick && n.step.tone === 'info' ? CHIP_KEY.info : TONE[n.step.tone]
  return (
    <Box key={isPick ? 'band-focus' : 'band-next'} flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={2} {...(isGui ? { marginTop: 1, rowGap: 0.5 } : {})}>
      <Box key={isPick ? 'band-focus-chip' : 'band-next-words'} flexShrink={1}>
        <Text bold={isPick || n.step.tone !== 'info'} color={color}>{n.step.words}</Text>
      </Box>
      {n.step.actions.map((a) => <Box key={`band-${a.key}-box`} flexShrink={0}><Button key={`band-${a.key}`} label={a.label} variant="primary" onPress={() => n.press(a.key)} /></Box>)}
      {pane}
    </Box>
  )
}

// Buttons (WYGLAD_PANELU E1, button round 2, Łukasz chose C5): a row's first action is the native
// primary, and so are the others (Łukasz chose "Oba jako primary": the native secondary is as tall but sinks
// into the dark bar; a `plain` one read as text) — the desktop ignores a label's color, and a frame
// around a native button stays a button in a frame (P-042).
// The card's row: a chip with its title, "Tak" (primary) and "Nie", the one sentence of R4. It
// wraps rather than overflow a narrow bar; the native Button is taller than a line of text, so on
// the desktop the row keeps one cell off the row above (P-021 pkt 6).
/** What stands beside a waiting card's answers. */
export function hintOf(card: Card): string {
  if (hasWarning(card)) return tr`karta ma ostrzeżenie — „Tak” jest w panelu`
  return card.state === 'second' ? tr`drugi krok — nic nie idzie dalej bez „Tak”` : tr`nic nie idzie do czatu bez „Tak”`
}

function cardRow(el: AnyTable, isGui: boolean, w: Waiting, pane: RenderChildren) {
  const { Box, Text, Button } = el
  const isWarned = hasWarning(w.card)
  const hint = hintOf(w.card)
  return (
    <Box key="band-confirm" flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={2} {...(isGui ? { marginTop: 1 } : {})}>
      <Box key="band-chip" flexShrink={1}>
        <Text bold color={CHIP_KEY.warn} wrap="truncate">{tr`Karta czeka: ${cardTitle(w.card.title)}`}</Text>
      </Box>
      {isWarned
        ? <Button key="band-see" label={tr`Zobacz`} variant="primary" onPress={w.see} />
        : <Button key="band-yes" label={tr`Tak`} variant="primary" onPress={() => w.decide('tak')} />}
      <Button key="band-no" label={tr`Nie`} variant="primary" onPress={() => w.decide('nie')} />
      <Text color={KEY.muted} wrap="truncate">{hint}</Text>
      {pane}
    </Box>
  )
}
