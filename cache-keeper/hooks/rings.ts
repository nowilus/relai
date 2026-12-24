// The cache bar's six measures (docs/zasoby/PANEL_RELAI/STYL_PASKOW_CLAUDE.md §10): cache, limit 5 h, reset za, limit
// tygodnia, kontekst, sesja. On the bar a label and a value; the full words — line a and line b — in the tooltip of the
// measure's object. slurp-bar.ts draws them on the desktop (USPRAWNIENIA_PANELU E8, Aneks C), the terminal has its grid
// of glyphs below. Pure: no `$` here (P-023 pkt 10), so the band in register.tsx and the tests reach the same words.
//
// A fill is what is LEFT (1 % used → 99 % full), while the value beside it says what the app counts (the percent used,
// the tokens used), and for the context the way left to auto-compact; the tooltip says both. A fill comes from the very numbers the words show (the minutes left, the
// rounded percent), so the band's stamp — these words — decides every redraw (Z4).

import { BAND, BAR, KEY, RING, inkOf, leftColor } from './relai/theme.mjs'
import { pl, translator } from './relai/lang.mjs'
import { EN } from './relai/words-keeper-logic.mjs'
import { clock, minutes, tokens } from './fmt'
import { DEFAULT_THRESHOLD, dayText, sourceWords, type ThresholdSource } from './limit'

const tr = translator(EN)

export type MeasureName = 'cache' | 'five' | 'reset' | 'week' | 'ctx' | 'cost'
// fill 0..1: the share left; null draws an empty object (never a seeming zero).
// note: a small line under the value: the threshold of a limit that is not calm (WYGLAD_PANELU, Aneks D), and what is
// used up of the way to auto-compact
// minutes: to the reset, for the clock's hands
export type Measure = { name: MeasureName, fill: number | null, color: string, label: string, value: string, a: string, b: string, note?: string, minutes?: number }
export type Limit = { kind: string, percentUsed: number, resetsAt?: string }
export type CacheLook = { kind: string, left: number, ttlMin: number, isAssumed: boolean, rewrite: string, keptUntil: number }

export const MISSING = pl('brak danych')
const MIN = 60_000
const DAY = 24 * 60 * MIN
const FIVE_HOURS = 5 * 60 * MIN

/** The session's cost: the value in words ("$0.42", "brak danych"), `about` where it comes from. */
export const costMeasure = (value: string, about: string): Measure => ({ name: 'cost', fill: 1, color: BAR.segment.done, label: tr`sesja`, value, a: tr`Koszt sesji: ${value}`, b: about })

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const two = (n: number) => String(n).padStart(2, '0')
const missing = (name: MeasureName, label: string, a: string): Measure => ({ name, fill: null, color: RING.track, label, value: tr(MISSING), a, b: tr(MISSING) })

// The time left as the bar shows it: seconds in the last minute, else minutes
function leftText(left: number, tilde: string): { text: string, ms: number } {
  if (left < MIN) {
    const s = Math.max(1, Math.round(left / 1000))
    return { text: `${tilde}${s} s`, ms: s * 1000 }
  }
  const m = Math.round(left / MIN)
  return { text: `${tilde}${m} min`, ms: m * MIN }
}

// Cache: the time left of the TTL, emptying. The state's word stands inline only when it is news
// (stygnie, zimny, podtrzymany); cold is always clay. The card names the TTL, or the rewrite.
export function cacheMeasure(c: CacheLook): Measure {
  if (c.kind === 'unknown') return missing('cache', 'cache', 'cache')
  if (c.kind === 'cold') return { name: 'cache', fill: 0, color: leftColor(0, true), label: 'cache', value: tr`zimny`, a: tr`Zimny · od ${minutes(-c.left)}`, b: tr`zapis ≈ ${c.rewrite}` }
  const shown = leftText(Math.max(0, c.left), c.isAssumed ? '~' : '')
  const percent = (shown.ms / (c.ttlMin * MIN)) * 100
  const b = tr`TTL ${c.ttlMin} min${c.isAssumed ? tr` założony` : ''}`
  const look = { name: 'cache' as const, fill: clamp(percent / 100), color: leftColor(percent), label: 'cache', b }
  if (c.kind === 'kept') return { ...look, value: tr`podtrzymany do ${clock(c.keptUntil)}`, a: tr`Podtrzymany · do ${clock(c.keptUntil)}` }
  if (c.kind === 'cooling') return { ...look, value: tr`stygnie ${shown.text}`, a: tr`Stygnie · ${shown.text}` }
  return { ...look, value: shown.text, a: tr`Ciepły · ${shown.text}` }
}

// When a window resets, in local time: today the hour, tomorrow "jutro", later the date
export function resetText(iso: string | undefined, now: number): string {
  const at = iso ? Date.parse(iso) : NaN
  if (!Number.isFinite(at)) return tr`reset nieznany`
  const midnight = (ts: number) => { const d = new Date(ts); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() }
  const days = Math.round((midnight(at) - midnight(now)) / DAY)
  if (days <= 0) return tr`reset ${clock(at)}`
  if (days === 1) return tr`reset jutro ${clock(at)}`
  return tr`reset ${`${dayText(at)} ${clock(at)}`}`
}

// A plan limit: the value is the percent used, the battery what is left of it. From the threshold
// up (limit.ts, LIMIT_CHECKPOINT E1) the fill is clay whatever is left; a missing figure stays bare.
// A battery that is not calm (mustard or clay) says under its label from which threshold, and whose
// (Aneks D: "próg 90 % · ta sesja"); a calm one says nothing there.
export function limitMeasure(name: 'five' | 'week', label: string, window: string, limit: Limit | undefined, now: number, threshold: number = DEFAULT_THRESHOLD, source: ThresholdSource = 'domyślny'): Measure { // pl:read
  if (!limit || !Number.isFinite(limit.percentUsed)) return missing(name, label, label)
  const used = Math.round(limit.percentUsed)
  const left = Math.max(0, 100 - used)
  const color = used >= threshold ? BAND.cache.color : leftColor(left)
  return {
    name, fill: clamp(left / 100), color, label, value: tr`${used} %`,
    a: tr`${used} % · ${window}`, b: tr`zużyte ${used} % · zostało ${left} % · ${resetText(limit.resetsAt, now)} · próg ${threshold} %`,
    ...(color === BAR.segment.done ? {} : { note: tr`próg ${threshold} % · ${sourceWords(source)}` }),
  }
}

// A span of time as the brief writes it: "12 min", "1 h 06 min"
function span(ms: number): string {
  const m = Math.max(1, Math.round(ms / MIN))
  return m >= 60 ? `${Math.floor(m / 60)} h ${two(m % 60)} min` : `${m} min`
}

// The time to the 5-hour window's reset, draining over the window; always sage — a reset coming
// is no alarm. No reset time, or one already past: an empty battery, never "0 min".
export function resetMeasure(limit: Limit | undefined, now: number): Measure {
  const at = limit?.resetsAt ? Date.parse(limit.resetsAt) : NaN
  if (!Number.isFinite(at) || at <= now) return missing('reset', tr`reset za`, tr`Reset limitu 5 h`)
  const left = span(at - now)
  return { name: 'reset', fill: clamp((at - now) / FIVE_HOURS), color: BAR.segment.done, label: tr`reset za`, value: left, minutes: Math.max(1, Math.round((at - now) / MIN)), a: tr`Reset limitu 5 h za ${left}`, b: resetText(limit?.resetsAt, now) }
}

// A window in round units as the brief writes it: 1M, 200k
export function windowText(n: number): string {
  if (n >= 1e6 && n % 1e6 === 0) return `${n / 1e6}M`
  if (n >= 1e3 && n % 1e3 === 0) return `${n / 1e3}k`
  return tokens(n)
}

// The context. With the engine's auto-compact threshold (`compactAt`, tokens) everything is the way left to it: the fill,
// the value and the colour; empty means it runs now, and the note says how much is used of how much. Łukasz 2026-12-23,
// choosing among three: a jar of the whole window with an arrow at it stood half full a step before compaction. No
// threshold reported: the tokens used and their share of the window, the fill the share still free.
export function contextMeasure(used: number, window: number, compactAt = 0): Measure {
  if (!(used > 0)) return missing('ctx', tr`kontekst`, tr`kontekst`)
  const words = tokens(used)
  if (!(window > 0)) return { name: 'ctx', fill: null, color: RING.track, label: tr`kontekst`, value: words, a: tr`${words} · kontekst`, b: tr(MISSING) }
  const pct = Math.round(Math.min(1, used / window) * 100)
  const free = 100 - pct
  const a = tr`${words} · kontekst`
  const b = tr`zużyte ${words} z ${windowText(window)} · wolne ${free} %`
  if (!(compactAt > 0 && compactAt <= window)) return { name: 'ctx', fill: clamp(free / 100), color: leftColor(free), label: tr`kontekst`, value: tr`${words} · ${pct} %`, a, b }
  const left = Math.max(0, compactAt - used)
  const share = left > 0 ? Math.max(1, Math.round((left / compactAt) * 100)) : 0
  return {
    name: 'ctx', fill: clamp(share / 100), color: leftColor(share), label: tr`do compactu`, value: left > 0 ? tr`${tokens(left)} · ${share} %` : tr`zaraz`,
    note: tr`zajęte ${words} z ${tokens(compactAt)}`, a, b: tr`${b} · auto-compact przy ${tokens(compactAt)} · ${Math.round((compactAt / window) * 100)} %`,
  }
}

// Where compaction runs, as Claude Code 2.1.295 reckons it (read in the app's binary 2026-10-15):
// the breakdown's `autoCompactThreshold` is the effective window less a 13k buffer and leaves
// CLAUDE_AUTOCOMPACT_PCT_OVERRIDE out, while compaction takes min(floor(effective × pct / 100),
// effective − 13k) for a pct in (0, 100]. Live: 967k on the bar, compaction at 637k with 65 %.
const COMPACT_BUFFER = 13_000
export function compactThreshold(engine: number, pctOverride: string | undefined): number {
  if (!(engine > 0)) return 0
  const pct = pctOverride === undefined ? NaN : parseFloat(pctOverride)
  if (!(pct > 0 && pct <= 100)) return engine
  return Math.min(Math.floor((engine + COMPACT_BUFFER) * (pct / 100)), engine)
}

// ---------- the terminal ----------

// ◔ ◑ ◕ ● by the share left; ○ for an empty battery
export function measureGlyph(fill: number | null): string {
  if (!fill || fill <= 0) return '○'
  if (fill < 0.375) return '◔'
  if (fill < 0.625) return '◑'
  if (fill < 0.875) return '◕'
  return '●'
}

// The glyph's color as a theme key (WYGLAD_PANELU E1): the state's key; an empty battery's track
// would vanish on the bar, so it takes the muted key
const GLYPH_KEY: Readonly<Record<string, string>> = { done: KEY.done, running: KEY.running, failed: KEY.failed, track: KEY.muted, muted: KEY.muted }
export const glyphColor = (m: Measure): string => GLYPH_KEY[inkOf(m.color)] ?? KEY.muted

// The terminal's grid (ZGLOSZENIA E3, #2, variant A, Łukasz 2026-10-26): a glyph, the label and the
// value per measure, no line b — the reset and the threshold are in /cache. Columns of one width:
// the widest "glyph label value" and the gap, as many as fit the middle's cells, at most three.
// Counted in terminal cells, never in pixels (P-024); a glyph ◔ ◑ ◕ ● ○ is East Asian "ambiguous"
// and takes one cell in conhost (measured at 80 and 120 columns, 2026-10-26) — a terminal set to
// wide ambiguous glyphs draws it in two. A cell wider than the middle: one column,
// whose label wraps under the glyph while the value keeps its width.
export const TERM = Object.freeze({ gap: 2, maxCols: 3 })

const cells = (s: string) => [...s].length
export const termCellWidth = (m: Measure): number => cells(measureGlyph(m.fill)) + 1 + cells(m.label) + 1 + cells(m.value)

export function termColumns(measures: readonly Measure[], middle: number): { cols: number, width: number } {
  const width = Math.max(0, ...measures.map(termCellWidth))
  const fit = Math.floor((middle + TERM.gap) / (width + TERM.gap))
  return { cols: Math.max(1, Math.min(TERM.maxCols, measures.length, fit)), width }
}

export function termRows(measures: readonly Measure[], middle: number): Measure[][] {
  const { cols } = termColumns(measures, middle)
  return measures.reduce<Measure[][]>((rows, m, i) => (i % cols ? [...rows.slice(0, -1), [...(rows.at(-1) ?? []), m]] : [...rows, [m]]), [])
}
