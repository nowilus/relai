// relai-panel: the pieces the parts of "Koszty" share (USPRAWNIENIA_PANELU E6): a part under its milestone, one of a kind open,
// tiles and a list with their words where nothing is drawn, the bound of a list and the line of what it leaves out.
// No `$` here (P-023 pkt 10).

import type { RenderChildren } from 'claude-code'
import { pl, translator } from './core/lang.mjs'
import type { Group } from './core/measure.mjs'
import type { Hue, PanelIcon } from './core/trail.mjs'
import { EN } from './core/words-costs.mjs'
import { tokens, usd } from './fmt'
import type { Ctx, Parts } from './pane-parts'
import type { TrailRow, TrailTile } from './trail-draw'

/** Rows of one list: the most expensive, the rest in one line with its sum (AUDYT_MODOW Z3; the tab's budget). */
export const CARDS = 12

const tr = translator(EN)

const HUE_CYCLE = ['amber', 'teal', 'blue', 'green', 'clay'] as const
export const hueOf = (i: number): Hue => HUE_CYCLE[i % HUE_CYCLE.length] ?? 'amber'

/** The four categories of a cost in words a person knows, each with the short name the chart's cards use. */
export const PART_NAMES = [
  ['input', pl('Nowy tekst dla Claude'), pl('wejście')],
  ['cacheRead', pl('Tekst z pamięci podręcznej'), pl('odczyt cache')],
  ['cacheWrite', pl('Zapis do pamięci podręcznej'), pl('zapis cache')],
  ['output', pl('Odpowiedzi Claude'), pl('wyjście')],
] as const

/** Dearest first; past CARDS the rest is one sentence. */
export function topOf<T>(items: readonly T[], usdOf: (x: T) => number | null): { shown: T[], rest: T[] } {
  const sorted = [...items].sort((a, b) => (usdOf(b) ?? 0) - (usdOf(a) ?? 0))
  return { shown: sorted.slice(0, CARDS), rest: sorted.slice(CARDS) }
}
export function restWords(rest: readonly { usd: number | null }[]): string {
  const sum = rest.reduce((all, g) => all + (g.usd ?? 0), 0)
  return tr`… jeszcze ${rest.length} razem ${usd(sum)}${rest.some((g) => g.usd === null) ? tr` (częściowo)` : ''}. Lista pokazuje ${CARDS} najdroższych.`
}

/** What is open of things that open one at a time, kept in $.state as "<prefix><id>"; none was touched yet: `first`. */
export function openOf<T extends string>(c: Ctx, prefix: string, ids: readonly T[], first: T): T | null {
  const isUntouched = ids.every((id) => c.isUnfolded(prefix + id, true) && !c.isUnfolded(prefix + id, false))
  return isUntouched ? first : ids.find((id) => c.isUnfolded(prefix + id, false)) ?? null
}
/** The folds with only `id` open; null closes them all. */
export const foldsFor = (prefix: string, ids: readonly string[], id: string | null): Record<string, boolean> => Object.fromEntries(ids.map((x) => [prefix + x, x === id]))

/** "częściowo" stands first: a narrow row cuts its end, and a part taken for the whole would lie. */
export const callsAndShare = (share: string | null, g: Group, calls: string) => `${g.isPartial && share !== null ? tr`częściowo · ` : ''}${share === null ? '' : tr`${share} sesji · `}${calls}`

export function costParts(c: Ctx, p: Parts) {
  const { Box, Text } = c.el
  // Words with their control under them: a Button of the terminal and of VS Code keeps its label on one line
  const inWords = (key: string, said: string, act: RenderChildren) => (
    <Box key={`${key}-row`} flexDirection="row" flexWrap="wrap" columnGap={1}><Text>{said}</Text>{act}</Box>
  )
  return {
    /** A part of the tab: its milestone with the key number, and what it holds when it is the open one. */
    part: (id: string, icon: PanelIcon, title: string, count: string, isOpen: boolean, press: () => void, content: () => RenderChildren[]) => (
      <Box key={`costs-${id}`} flexDirection="column" gap={c.isGui ? 1 : 0}>
        {p.draw.heading(`fold-costs:${id}`, { icon, title, count, isOpen }, press)}
        {isOpen ? content() : []}
      </Box>
    ),

    /** One of a few: the chosen one marked by its sign, in words by a dot as well (DESIGN.md 7). */
    choice: <T extends string>(key: string, all: readonly { id: T, label: string }[], chosen: T, choose: (id: T) => void) => (
      <Box key={key} flexDirection="row" flexWrap="wrap" columnGap={c.isDrawn ? 2 : 1} rowGap={c.isGui ? 1 : 0}>
        {all.map(({ id, label }) => (c.isDrawn
          ? p.act(`${key}-${id}`, label, id === chosen ? 'yes' : 'list', id === chosen ? 'main' : 'calm', () => choose(id))
          : p.btn(`${key}-${id}`, id === chosen ? `● ${label}` : label, 'secondary', () => choose(id))))}
      </Box>
    ),

    tiles: (key: string, all: TrailTile[]) => (c.isDrawn ? p.draw.tiles(key, all) : (
      <Box key={key} flexDirection="column">{all.map((t) => inWords(t.key, `${t.label}: ${t.value}${t.note ? `. ${t.note}` : ''}`, []))}</Box>
    )),

    list: (key: string, rows: TrailRow[]) => (c.isDrawn ? p.draw.list(key, rows) : (
      <Box key={key} flexDirection="column">
        {rows.map((r, i) => inWords(`${key}-${i}`, [r.name, r.note, ...r.end.map((e) => e.words)].filter(Boolean).join(' · '),
          r.press ? p.btn(`${key}-${i}`, r.isOpen ? tr`Zwiń` : tr`Z czego`, 'secondary', r.press) : []))}
      </Box>
    )),

    /** The four categories of one group, tokens and dollars, in one paragraph. */
    partWords: (key: string, g: Group) => (
      <Box key={key} flexDirection="column">
        <Text bold>{tr`${g.label}, z czego:`}</Text>
        {PART_NAMES.map(([k, name]) => <Text key={k} color="inactive">{`${tr(name)}: ${tokens(g[k])} ${g[k] < 1000 ? tr.noun(g[k], 'token', 'tokeny', 'tokenów') : tr`tokenów`}${g.usd === null ? '' : ` · ${usd(g.parts[k])}`}`}</Text>)}
      </Box>
    ),
  }
}
export type CostParts = ReturnType<typeof costParts>
