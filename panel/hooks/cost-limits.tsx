// relai-panel: the plan limits on "Koszty" (LIMIT_CHECKPOINT E4, Aneks B and E; the trail look, USPRAWNIENIA_PANELU E6): a
// window's use on a ruler with the warning as a notch, and buttons of values, the current one marked. A value runs
// relai-cache-keeper's own command, whose card asks the scope: nothing is written before it. No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { pl, translator } from './core/lang.mjs'
import type { SOURCE_WORDS } from './core/limit-threshold.mjs'
import { THEME } from './core/theme.mjs'
import { EN } from './core/words-limits.mjs'
import { RULER_HEIGHT, presetsFor, rulerSvg, usedWords, type LimitWindow } from './limit-ruler'
import type { Ctx, Parts } from './pane-parts'

export type { LimitWindow }
// The two thresholds as the panel core reads them (./core/limit-threshold.mjs)
export type LimitRows = Readonly<Record<LimitWindow, { value: number, source: keyof typeof SOURCE_WORDS }>>
/** What a window has used now, in whole percent, and when it starts anew in words; null and '' when it is not known. */
export type LimitNow = Readonly<Record<LimitWindow, { used: number | null, resets: string }>>
export type LimitsCtx = { rows: LimitRows | null, now: LimitNow, change: (window: LimitWindow, value?: number) => void } // no value: the keeper asks the number

const tr = translator(EN)
/** Polish here: tr() of words-limits (or of the module that shows one) says it in the project's language. */
export const LIMIT_NAME: Readonly<Record<LimitWindow, string>> = { five: pl('Limit 5 godzin'), week: pl('Limit tygodnia') }
const SET_WHERE: Readonly<Record<keyof typeof SOURCE_WORDS, string>> = {
  sesja: pl('ustawione dla tej sesji'), projekt: pl('ustawione dla tego projektu'), globalnie: pl('ustawione dla wszystkich projektów'), 'domyślny': pl('wartość domyślna'), // pl:read — the key is the core's, only the words are said
}

export function limitsSection(c: Ctx, p: Parts, s: LimitsCtx, rows: LimitRows): RenderChildren[] {
  const { Box, Text } = c.el
  const { Svg } = c
  const act = (key: string, label: string, isOn: boolean, press: () => void) => (c.isDrawn
    ? p.act(key, label, isOn ? 'yes' : 'clock', isOn ? 'main' : 'calm', press)
    : p.btn(key, isOn ? `● ${label}` : label, 'secondary', press))
  const one = (w: LimitWindow) => {
    const { value, source } = rows[w]
    const { used, resets } = s.now[w]
    const words = usedWords(used, value)
    return (
      <Box key={`cost-limit-${w}`} flexDirection="column" gap={c.isGui ? 1 : 0}>
        <Box key={`cost-limit-${w}-name`} flexDirection="column">
          <Text bold color={THEME.title}>{tr(LIMIT_NAME[w])}</Text>
          <Text color={THEME.body}>{tr`Ostrzeżenie przy ${value} % (${tr(SET_WHERE[source])})${resets ? tr`, limit ${resets}` : ''}.`}</Text>
        </Box>
        {Svg
          ? <Box key={`cost-limit-${w}-gauge`} flexDirection="column"><Svg key={`cost-limit-${w}-ruler`} isInteractive height={RULER_HEIGHT} alt={tr`${tr(LIMIT_NAME[w])}: ostrzeżenie przy ${value} %, ${words}`} source={rulerSvg(used, value)} /></Box>
          : <Text key={`cost-limit-${w}-words`} color={THEME.body}>{words}</Text>}
        <Box key={`cost-limit-${w}-act`} flexDirection="row" flexWrap="wrap" columnGap={c.isDrawn ? 2 : 1} rowGap={c.isGui ? 1 : 0}>
          {presetsFor(w, value).map((v) => act(`limit-set-${w}-${v}`, tr`${v} %`, v === value, () => s.change(w, v)))}
          {c.isDrawn ? p.act(`limit-change-${w}`, tr`Inna…`, 'plus', 'calm', () => s.change(w)) : p.btn(`limit-change-${w}`, tr`Inna…`, 'secondary', () => s.change(w))}
        </Box>
      </Box>
    )
  }
  return [
    <Box key="cost-limit" flexDirection="column" gap={c.isGui ? 1 : 0}>
      {one('five')}
      {one('week')}
    </Box>,
  ]
}
