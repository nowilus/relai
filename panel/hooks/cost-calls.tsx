// relai-panel: "Wywołania w czasie" of "Koszty" (E3): one column a request, the scale in grid lines, a card of the request
// under the pointer; past MAX_COLUMNS requests neighbours share a column. Moved out of pane-costs.tsx in USPRAWNIENIA_PANELU
// E6 without a change of what it shows. No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { MAX_COLUMNS, bucketRanges, hoverColumns, hoverHeight, niceStep, spark } from './core/charts.mjs'
import { pl, translator } from './core/lang.mjs'
import type { TurnCost } from './core/measure.mjs'
import { COST_COLORS, THEME } from './core/theme.mjs'
import { EN } from './core/words-costs.mjs'
import type { CallCost } from './data'
import { clock, tokens, usd } from './fmt'
import { CATS } from './pane-parts'
import type { Ctx, Parts } from './pane-parts'

const CHART_COLUMNS = 40 // a column's card weighs ~1.4 k characters
const PLOT = 120
const tr = translator(EN)
type Part = (typeof CATS)[number][0]
const IN_CARD: Record<Part, string> = { input: pl('nowy tekst'), cacheRead: pl('z pamięci'), cacheWrite: pl('zapis pamięci'), output: pl('odpowiedzi') } // the card is narrow

export const whoOf = (x: { agent: string | null, kind?: string }) => (x.kind === 'compact' ? tr`skracanie rozmowy` : x.agent === null ? tr`główna rozmowa` : `agent ${x.agent.slice(0, 8)}`)
export const peakOf = (calls: readonly CallCost[]) => calls.reduce<CallCost | undefined>((best, x) => (x.usd !== null && x.usd > (best?.usd ?? -1) ? x : best), undefined)

// The columns: a request each, or neighbours summed with how many they are
function pointsOf(p: Parts, calls: CallCost[], ranges: [number, number][]) {
  return ranges.map(([a, b]) => {
    const group = calls.slice(a, b + 1)
    const priced = group.filter((x) => x.usd !== null)
    const sum = (k: Part) => group.reduce((all, x) => all + (x[k] ?? 0), 0)
    const sumUsd = (k: Part) => group.reduce((all, x) => all + (x.parts ? x.parts[k] : 0), 0)
    const value = priced.length ? priced.reduce((all, x) => all + (x.usd ?? 0), 0) : null
    const [from, to] = [clock(group[0]!.at), clock(group.at(-1)!.at)]
    return {
      value,
      head: group.length === 1 ? `${from} · ${whoOf(group[0]!)}` : `${from === to ? from : `${from}–${to}`} · ${p.nCalls(group.length)}`,
      figure: p.money(value) + (priced.length < group.length && value !== null ? tr` (częściowo)` : ''),
      rows: CATS.map(([k, , color]) => ({ color, label: tr(IN_CARD[k]), value: `${tokens(sum(k))} · ${priced.length ? usd(sumUsd(k)) : '—'}` })),
    }
  })
}

export function callsSection(c: Ctx, p: Parts, series: TurnCost[], calls: CallCost[]): RenderChildren[] {
  const { Box, Text } = c.el
  const { Svg } = c
  const peak = peakOf(calls)
  const ranges = bucketRanges(calls.length, calls.length <= MAX_COLUMNS ? MAX_COLUMNS : CHART_COLUMNS) as [number, number][]
  const perColumn = Math.max(1, ...ranges.map(([a, b]) => b - a + 1))
  const points = pointsOf(p, calls, ranges)
  const mark = points.reduce((best, pt, i) => ((pt.value ?? -1) > (points[best]?.value ?? -1) ? i : best), 0)
  const step = niceStep(Math.max(0, ...points.map((pt) => pt.value ?? 0)))
  const lastFew = calls.slice(-p.barCols)
  return [
    <Box key="cost-turns" flexDirection="column" gap={c.isGui ? 1 : 0}>
      <Box key="cost-turns-chart" flexDirection="column">
        {Svg
          ? <Svg key="cost-turns-svg" isInteractive height={hoverHeight(PLOT)} alt={tr`${p.nCalls(calls.length)} w czasie; najwyższe ${peak ? p.money(peak.usd) : tr`brak`}`}
              source={hoverColumns(points, { color: COST_COLORS.cacheWrite, markColor: THEME.mark, track: THEME.lineOff, grid: THEME.line, background: THEME.card, card: THEME.cardOn, line: THEME.line, text: THEME.title, muted: THEME.body, mark, height: PLOT, step })} />
          : <Text key="cost-turns-spark" color={THEME.mark}>{spark(lastFew.map((x) => x.usd))}</Text>}
        {Svg || !lastFew.length ? [] : [<Text key="cost-turns-axis" color={THEME.body}>{tr`${clock(lastFew[0]!.at)} → ${clock(lastFew.at(-1)!.at)} · najwyższy słupek ${p.money(peak?.usd ?? null)}`}</Text>]}
      </Box>
      {p.line('cost-turns-peak', peak ? tr`Najwyższe ${p.money(peak.usd)} o ${clock(peak.at)} (${whoOf(peak)})${Svg ? tr` · najedź na słupek po szczegóły` : ''}` : calls.length ? tr`Żadne wywołanie nie ma ceny w cenniku.` : tr`Brak wywołań.`)}
      {p.line('cost-turns-last', tr`${p.nCalls(calls.length)} w ${series.length} ${tr.noun(series.length, 'turze', 'turach', 'turach')}${Svg && perColumn > 1 ? tr` · jeden słupek to do ${perColumn} kolejnych wywołań` : ''}.`)}
    </Box>,
  ]
}
