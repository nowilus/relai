// The shared grid of the RelAI bars above the prompt (BAND, BAR; docs/zasoby/PANEL_RELAI/
// STYL_PASKOW_CLAUDE.md §5): the plan bar (relai-panel) and the cache bar (relai-cache-keeper) draw
// their card with this one function where nothing is drawn; relai-progress (the agents' bar) takes the rule and the
// order from here. The progress bar went away in USPRAWNIENIA_PANELU E8 (D-96).
//
// One file, three copies byte for byte (AUDYT_MODOW Z6): a plugin imports only from its own folder
// (P-017 pkt 1), and core/panel/tests/mods-parity.test.js fails when a copy drifts. No `$` here
// (P-023 pkt 10): the caller passes the element table it resolved. No theme import either — the
// core's copy is ./core/ in two plugins and ./relai/ in the third — so the caller passes BAR_LOOK
// and the drawing of the path too.

import type { Elements, RenderChildren, RenderElement } from 'claude-code'

// Every surface's table carries Box and Text, which is all the card draws with
type AnyTable = Elements[keyof Elements]

// The thin line between two bars, drawn by hand (pathRule in core/panel/pathrule.mjs): an image Svg for the bar's width, in
// both palettes by `prefers-color-scheme` (P-042)
export type Rule = { width: number, height: number, alt: string, svg: string }

// What the card takes of BAR_LOOK (core/panel/theme.mjs): the grid and the text in theme keys
export type Grid = { labelColumn: number, figureColumn: number, narrow: number, text: string, muted: string }

// A bar's own label (BAND.panel, BAND.cache); the bar draws it in the muted key
export type Look = { label: string }

// The figure on the right edge: the value in bold, then its unit
export type Figure = readonly [string, string]

// The label column, the middle, the figure on the right edge (plan WYGLAD_PANELU, E1: variant 3b,
// accepted 2026-10-14): no surface and no frame — every color is a theme key, so the desktop
// repaints the bar with the app's appearance; the rule between bars is barRule's, below.
// Below grid.narrow columns the label and the figure go on top. `align` sets where the label and
// the figure stand beside a middle of more than one row. No Box here has a `width` around anything
// that may hold `next(e)` (P-017 pkt 2): only the label column is fixed, and it holds the label
// alone. Keys sit on Box: the engine keeps a Box's key and drops a Text's (P-017 pkt 4).
export function barCard(el: AnyTable, grid: Grid, isGui: boolean, columns: number, key: string, look: Look, middle: RenderChildren, figure: Figure | null, align: 'center' | 'flex-start' = 'center') {
  const { Box, Text } = el
  const label = <Text bold color={grid.muted}>{look.label}</Text>
  const figureText = figure ? [<Text key="value" bold color={grid.text}>{figure[0]}</Text>, <Text key="unit" color={grid.muted}>{' ' + figure[1]}</Text>] : []
  const card = columns < grid.narrow
    ? (
      <Box key="card" flexDirection="column" paddingX={1}>
        <Box key="head" flexDirection="row" flexWrap="wrap" justifyContent="space-between" columnGap={2}>
          <Box key="label">{label}</Box>
          {figure ? <Box key="figure" flexDirection="row">{figureText}</Box> : null}
        </Box>
        <Box key="middle" flexDirection="column">{middle}</Box>
      </Box>
    )
    : (
      <Box key="card" flexDirection="row" alignItems={align} columnGap={2} paddingX={1}>
        <Box key="label" width={grid.labelColumn} flexShrink={0}>{label}</Box>
        <Box key="middle" flexDirection="column" flexGrow={1} flexShrink={1}>{middle}</Box>
        <Box key="figure" minWidth={grid.figureColumn} flexShrink={0} flexDirection="row" justifyContent="flex-end">{figureText}</Box>
      </Box>
    )
  return <Box key={key} flexDirection="column">{card}</Box>
}

// Between two RelAI bars, each of its own plugin, a thin uneven line (Łukasz, 2026-12-23; a fading hairline before): never above
// the first bar nor under the last, above the engine's own row (Łukasz, 2026-10-14: "niepotrzebna jest ta przestrzen
// nadmiarowa nad paskiem plan"). A surface of words draws none: its rows count.
const PX_PER_COLUMN = 7.5
/** Rows of air over the path and under it. */
const PATH_AIR = 0.25
type DrawPath = (px: number, seed: number) => Rule

/** The path by itself; null where nothing is drawn. */
function barPath(el: AnyTable, isGui: boolean, columns: number, draw: DrawPath, seed: number) {
  if (!isGui || !('Svg' in el)) return null
  const { Box, Svg } = el
  const rule = draw((columns - 2) * PX_PER_COLUMN, seed)
  return <Box key={`rule-${seed}`} flexDirection="column" alignItems="center"><Svg source={rule.svg} alt={rule.alt} width={rule.width} height={rule.height} /></Box>
}

/** The path under a bar that sees the bar beneath it: only before Claude Code 2.1.323, which has no stackBars. */
export function barRule(el: AnyTable, isGui: boolean, columns: number, draw: DrawPath, below: RenderChildren, seed: number) {
  return isBar(below) ? barPath(el, isGui, columns, draw, seed) : null
}

// A RelAI bar: the outermost Box every RelAI plugin draws above the prompt has a key beginning
// with "relai-" (its card's key, or its wrapper's when something stands beneath it)
/** The RelAI bars top to bottom (Łukasz, E10), whatever order the plugins loaded in: the plan, the agents, the cache. */
const BAR_RANK: Readonly<Record<string, number>> = { 'relai-panel': 0, 'relai-progress': 1, 'relai-cache-keeper': 2 }

/**
 * The band's rows with the RelAI bars in BAR_RANK order, in the places RelAI rows held; every other
 * row stays where the engine put it. The same row objects (the engine compares a rewrite by value);
 * idempotent, so each bar mod may apply it (Aneks E.10).
 */
export function orderRelai<T extends { plugin: string }>(rows: readonly T[]): T[] {
  const places = rows.map((r, i) => (r.plugin in BAR_RANK ? i : -1)).filter((i) => i >= 0)
  const bars = places.map((i) => rows[i]!).sort((a, b) => BAR_RANK[a.plugin]! - BAR_RANK[b.plugin]!)
  const out = [...rows]
  places.forEach((at, k) => { out[at] = bars[k]! })
  return out
}

const isRelai = (row: { plugin: string } | undefined) => typeof row?.plugin === 'string' && row.plugin.startsWith('relai-')

/**
 * The band's arrangement (AbovePromptList, 2.1.323+): its rows in order, a path between two RelAI bars. The app parts the
 * rows it stacks itself by an air and a hairline of its own, so a path at the foot of a bar stood off the middle beside a
 * second line (live 2026-12-23). Here the rows are stacked in parts, `next` once a part, and the path is what parts them.
 * Every RelAI mod may ask for it: the first one heard cuts the band, the ones beneath it get parts with nothing to cut.
 */
export async function stackBars<T extends { plugin: string }>(el: AnyTable, isGui: boolean, columns: number, draw: DrawPath, rows: readonly T[], next: (rows: T[]) => Promise<RenderElement>): Promise<RenderElement> {
  const ordered = orderRelai(rows)
  const cuts = isGui && 'Svg' in el ? ordered.flatMap((row, i) => (isRelai(row) && isRelai(ordered[i + 1]) ? [i + 1] : [])) : []
  if (!cuts.length) return next(ordered)
  const { Box } = el
  const parts: RenderChildren[] = []
  for (const [k, to] of [...cuts, ordered.length].entries()) {
    if (k) parts.push(barPath(el, isGui, columns, draw, 1 + (BAR_RANK[ordered[cuts[k - 1]! - 1]!.plugin] ?? 2 + k)))
    parts.push(await next(ordered.slice(k ? cuts[k - 1] : 0, to)))
  }
  return <Box key="relai-bars" flexDirection="column" rowGap={PATH_AIR}>{parts}</Box>
}

export function isBar(node: RenderChildren): boolean {
  if (!node || typeof node !== 'object' || Array.isArray(node)) return false
  const key = (node as { props?: { key?: unknown } }).props?.key
  return typeof key === 'string' && key.startsWith('relai-')
}
