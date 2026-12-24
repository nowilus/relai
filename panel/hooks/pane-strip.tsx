// relai-panel: the strip under the tabs (USPRAWNIENIA_PANELU E4) — the one place for a question, the work
// that follows it and its result, the same on every tab. Łukasz, 2026-12-22, about the line that stood
// under the sheet: "gdybym nie wiedział, że tam się ma coś pojawić, to bym tam nigdy nie zajrzał".
// It cannot be pinned (a Box scrolls by itself in the terminal only), so what is said here also
// scrolls the pane to its start (register.tsx). A result stays until "Schowaj" or the next action.
//
// No `$` here (P-023 pkt 10): register.tsx passes the element table, the values and what a press does.

import type { RenderChildren } from 'claude-code'
import type { Card } from './core/decisions.mjs'
import { pl, translator } from './core/lang.mjs'
import { THEME } from './core/theme.mjs'
import { EN } from './core/words-frame.mjs'
import type { Ctx, Parts, Said } from './pane-parts'

export type StripState = {
  card: Card | null // waiting for "Tak" or "Nie"
  decide: (said: 'tak' | 'nie') => void
  said: Said
  dismiss: () => void
  showSession: (session: string) => void
}

const tr = translator(EN)

const IDLE = pl('Tu zobaczysz pytanie przed zmianą i wynik każdego kliknięcia.')
const ICON = { work: 'working', ok: 'done', info: 'lifebuoy', error: 'error' } as const
const HEAD = { work: pl('Pracuję nad tym'), ok: pl('Zrobione'), info: pl('Informacja'), error: pl('Nie udało się') } as const
const SIGN = { work: '', ok: '✓ ', info: '', error: '✗ ' } as const
const COLOR = { work: THEME.title, ok: THEME.ok, info: THEME.title, error: THEME.accentText } as const
const EDGE = { work: THEME.line, ok: THEME.ok, info: THEME.line, error: THEME.accentText } as const

const cut = (): Said => ({
  kind: 'error', text: tr`Nie wiem, czy się udało: panel przeładował się w trakcie pracy.`,
  next: tr`Sprawdź czat i listę sesji, zanim naciśniesz jeszcze raz.`,
})

/** The said line as it is drawn: work this module is not doing was cut off by a reload, and would stand for ever. */
export const asSaid = (kept: Said, working: string): Said => (kept.kind === 'work' && kept.text !== working ? cut() : kept)

export function strip(c: Ctx, p: Parts, s: StripState): RenderChildren {
  const { Box, Text } = c.el
  const { said } = s
  const saidBox = () => (
    <Box key="strip-said" flexDirection="column" gap={c.isGui ? 1 : 0}>
      {p.stripHead('strip', ICON[said.kind], tr(HEAD[said.kind]))}
      <Box key="strip-body" flexDirection="column" gap={c.isGui ? 1 : 0} paddingX={c.isGui && !p.isStacked ? 2 : 1} paddingY={c.isGui ? 1 : 0}
        borderStyle="round" borderColor={EDGE[said.kind]}>
        <Box key="strip-words" flexDirection="column">
          <Box key="sent"><Text {...p.look('strong')} color={COLOR[said.kind]}>{SIGN[said.kind] + said.text}</Text></Box>
          {said.next ? [<Box key="sent-next"><Text color={THEME.title}>{said.next}</Text></Box>] : []}
        </Box>
        {said.kind === 'work' ? [] : [
          <Box key="strip-act" flexDirection="row" flexWrap="wrap" gap={1}>
            {said.session ? p.act('strip-session', tr`Otwórz obok`, 'beside', 'main', () => s.showSession(said.session ?? '')) : []}
            {p.act('strip-hide', tr`Schowaj`, 'no', 'calm', s.dismiss)}
          </Box>,
        ]}
      </Box>
    </Box>
  )
  const isIdle = s.card === null && !said.text
  return (
    <Box key="strip" flexDirection="column" gap={c.isGui ? 1 : 0} {...(isIdle ? { paddingX: 1 } : {})}>
      {isIdle ? [<Text key="strip-idle" color={THEME.body}>{tr(IDLE)}</Text>] : []}
      {s.card ? [p.confirmCard(s.card, s.decide)] : []}
      {said.text ? [saidBox()] : []}
    </Box>
  )
}

/** What a press on a card that no longer waits leaves (UP3): a line already there matters more; under the work still
 *  going it is the second line. */
export function answered(s: Said): Said {
  const text = tr`Ta karta jest już nieaktualna, to kliknięcie nic nie wysłało.`
  return s.kind === 'work' ? { ...s, next: text } : s.text ? s : { text, kind: 'info' }
}
