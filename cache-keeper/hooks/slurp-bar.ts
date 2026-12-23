// The cache bar on the desktop (USPRAWNIENIA_PANELU E8, Aneks C): the measures of rings.ts as the drawn objects of
// relai/slurps.mjs in one row (relai/objectrow.mjs). Pure, as rings.ts.

import { objectRow } from './relai/objectrow.mjs'
import { alarmClock, coin, objectWidth, slurp, stopwatch, type Tone } from './relai/slurps.mjs'
import { inkOf } from './relai/theme.mjs'
import type { Measure } from './rings'

/** The state of a measure as the liquids know it: calm, worth a look, close to the end, no figure. */
export function toneOf(m: Measure): Tone {
  if (m.fill === null) return 'none'
  const ink = inkOf(m.color)
  return ink === 'failed' ? 'bad' : ink === 'running' ? 'mid' : 'ok'
}

function drawingOf(m: Measure): string {
  const tone = toneOf(m)
  if (m.name === 'cache') return stopwatch(m.fill, tone)
  if (m.name === 'reset') return alarmClock(m.fill === null ? null : m.minutes ?? 0)
  if (m.name === 'cost') return coin()
  return slurp(m.name, m.fill, tone, m.mark ?? null)
}

/** The bar's drawing: one interactive Svg over the whole width. */
export function slurpBar(measures: readonly Measure[], maxPx: number): { svg: string, alt: string, height: number } {
  const row = objectRow(measures.map((m) => ({
    key: m.name, drawing: drawingOf(m), width: objectWidth(m.name), label: m.label, value: m.value, tone: toneOf(m), title: `${m.a}\n${m.b}`, ...(m.note ? { note: m.note } : {}),
  })), maxPx)
  return { ...row, alt: measures.map((m) => `${m.a}, ${m.b}${m.note ? `, ${m.note}` : ''}`).join('; ') }
}
