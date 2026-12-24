// A list of the trail look whose rows hold more than one press (NOWY_WYGLAD E4): the row itself, its own buttons beside it
// or under it, and what unfolds below. `list` of trail-draw.tsx has one press a row and nothing between two rows, so this
// one lays core/trail.mjs's drawing itself; the road runs on beside whatever stands under a row.
//
// One file, the same byte for byte in every mod that has such a list (core/panel/tests/mods-parity.test.js). The rules of
// the shape are those of trail-draw.tsx: nothing is revealed inside a Button, what is revealed has no key (P-094).

import type { Elements, RenderChildren } from 'claude-code'
import { LIST_ROWS, list } from './core/trail.mjs'
import { INK, blank, isPlain } from './core/trailkit.mjs'
import type { TrailHow, TrailRow } from './trail-draw'

/** A button or a drawing at a row's side, with the CSS px it takes; `isTall`: it is as tall as the row (LANE) by itself. */
export type Side = { w: number, el: RenderChildren, isTall?: boolean }
export type TrailStop = {
  key: string
  row: Omit<TrailRow, 'label' | 'press'>
  /** What a press on the row does, and its name for a reader that cannot see it. */
  label?: string
  press?: () => void
  /** The state's sign for the version in words: the drawn letters have none. */
  sign?: string
  sides: Side[]
  /** Said in words though the rest is drawn: a long list keeps the drawings of its first rows only. */
  isSaid?: boolean
  /** Text and cards below the row; the road goes on beside them. */
  under?: RenderChildren[]
}

/** CSS px a drawn row is tall (core/trail.mjs). */
export const LANE = 44
const LEFT = 40 // px to where a row's words begin
const ROAD = 18.5 // px to the middle of the road
const ROAD_TALL = 4000 // px: the engine takes 4096; the box over it cuts what is not needed
const GAP = 8
/** CSS px a row's drawing keeps beside its buttons; with less they go under it, for the whole list at once (DESIGN.md 6). */
export const ROW_LEAST = 180

type Table = Elements['desktop'] | Elements['terminal'] | Elements['vscode']
const TONE = { t: 'text', m: 'inactive', ok: 'success', bad: 'error', run: 'warning' } as const

const roadSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${LEFT}" height="${ROAD_TALL}"><style>:root{--road:#59647c}@media (prefers-color-scheme:light){:root{--road:#a7b0c0}}</style>`
  + `<g fill="none"><path d="M${ROAD} 0V${ROAD_TALL}" stroke="${INK}" stroke-width="8"/><path d="M${ROAD} 0V${ROAD_TALL}" stroke="var(--road)" stroke-width="5"/>`
  + `<path d="M${ROAD} 0V${ROAD_TALL}" stroke="#fff" stroke-opacity=".35" stroke-dasharray="2.6 3.2"/></g></svg>`

const wide = (s: TrailStop) => s.sides.reduce((sum, x) => sum + x.w + GAP, 0)
const isDrawable = (s: TrailStop) => !s.isSaid && isPlain([s.row.name, s.row.note, ...s.row.end.map((e) => e.words)])

export function trailRows(el: Table, how: TrailHow, key: string, stops: readonly TrailStop[]): RenderChildren {
  const { Box, Text, Button } = el
  const Svg = how.isDrawn && 'Svg' in el ? el.Svg : null
  const aside = Math.max(0, ...stops.map(wide))
  const isBeside = how.px - aside >= ROW_LEAST
  const w = isBeside ? how.px - aside : how.px
  const last = stops.length - 1

  const empty = (at: string, width: number, tall: number) => (Svg ? <Svg key={at} source={blank(width, tall)} alt="" width={width} height={tall} /> : null)
  const sidesOf = (s: TrailStop) => s.sides.map((x, i) => <Box key={`s${i}`} flexShrink={0}>{x.el}</Box>)

  // Beside the road from this stop to the next one; the last stop has none
  const below = (s: TrailStop, at: number, kids: RenderChildren[]) => (
    <Box key={`${s.key}~u`} flexDirection="row">
      {Svg && at < last ? <Box key="road" position="absolute" top={0} bottom={0} left={0} overflow="hidden" flexDirection="column"><Svg key="way" source={roadSvg} alt="" width={LEFT} height={ROAD_TALL} /></Box> : null}
      {Svg ? <Box key="in" flexShrink={0}>{empty('gap', LEFT, 1)}</Box> : null}
      <Box key="what" flexDirection="column" flexGrow={1} width={0} rowGap={1} paddingBottom={at < last ? 1 : 0}>{kids}</Box>
    </Box>
  )

  /** A row in the surface's own text: no drawing here, or a name the face lacks. */
  const inWords = (s: TrailStop, at: number) => {
    const said = [s.row.name, s.row.note].filter(Boolean).join(' · ')
    const kids = [
      s.press
        ? <Button key={s.key} plain label={[said, ...s.row.end.map((e) => e.words)].join(' · ')} onPress={s.press} />
        : <Text key="said"><Text color="text">{s.sign ? `${s.sign} ` : ''}{said}</Text>{s.row.end.map((e) => <Text color={TONE[e.tone]}>{` · ${e.words}`}</Text>)}</Text>,
      ...(s.sides.length ? [<Box key="sides" flexDirection="row" flexWrap="wrap" columnGap={1} rowGap={1}>{sidesOf(s)}</Box>] : []),
      ...(s.under ?? []),
    ]
    return Svg ? below(s, at, kids) : <Box key={`${s.key}~u`} flexDirection="column">{kids}</Box>
  }

  // Rows that follow each other with nothing between them share a drawing; past the engine's limit it is halved
  const part = (from: number, some: readonly TrailStop[]): RenderChildren[] => {
    const [first] = some
    if (!first) return []
    const d = some.length > LIST_ROWS || first.isSaid ? null : list(w, some.map((s) => s.row), { isStart: from === 0, isEnd: from + some.length - 1 === last })
    if (!d || !Svg) {
      if (some.length < 2) return [inWords(first, from)]
      const half = Math.min(LIST_ROWS, Math.ceil(some.length / 2))
      return [...part(from, some.slice(0, half)), ...part(from + half, some.slice(half))]
    }
    const said = some.map((s) => [s.row.name, s.row.note, ...s.row.end.map((e) => e.words)].filter(Boolean).join(', ')).join('. ')
    return [
      <Box key={`${first.key}~p`} flexDirection="row" flexShrink={0}>
        <Box key="rows" flexDirection="column" flexShrink={0}>
          <Svg key="art" source={d.svg} alt={said} width={w} height={d.height} />
          <Box position="absolute" top={0} left={0} flexDirection="column">
            {some.map((s, i) => (
              <Box key={`${s.key}-h`} flexShrink={0}>
                {empty('size', w, LANE)}
                {how.isLit && s.press ? <Box position="absolute" top={0} left={0} display="none" hover={{ display: 'flex' }}><Svg source={d.auras[i] ?? blank(w, LANE)} alt="" width={w} height={LANE} /></Box> : null}
                {s.press ? <Box position="absolute" top={0} left={0}><Button key={s.key} plain label={s.label ?? s.row.name} onPress={s.press}>{empty('hot', w, LANE)}</Button></Box> : null}
              </Box>
            ))}
          </Box>
        </Box>
        {isBeside && aside > 0 ? empty('beside', GAP - 1, 1) : null /* the lane beside takes the px left */}
        {isBeside && aside > 0 ? (
          <Box key="sides" flexDirection="column" flexShrink={0}>
            {some.map((s) => (s.sides.length === 1 && s.sides[0]?.isTall ? s.sides[0].el : (
              <Box key={`${s.key}~s`} flexDirection="row" flexShrink={0}>
                {empty('lane', 1, LANE)}
                <Box key="col" flexDirection="column" flexShrink={0}>{empty('drop', 1, 6)}<Box key="row" flexDirection="row" flexShrink={0}>{sidesOf(s).flatMap((x, k) => (k ? [empty(`g${k}`, GAP, 1), x] : [x]))}</Box></Box>
              </Box>
            )))}
          </Box>
        ) : null}
      </Box>,
      ...(first.under?.length || (!isBeside && first.sides.length) ? [below(first, from, [
        ...(!isBeside && first.sides.length ? [<Box key="sides" flexDirection="row" flexWrap="wrap" columnGap={1} rowGap={1}>{sidesOf(first)}</Box>] : []),
        ...(first.under ?? []),
      ])] : []),
    ]
  }

  // A stop with something under it, or with a letter the face lacks, stands alone
  const isAlone = (s: TrailStop) => !Svg || Boolean(s.under?.length) || (!isBeside && s.sides.length > 0) || !isDrawable(s)
  const parts = stops.reduce<{ from: number, some: TrailStop[] }[]>((all, s, i) => {
    const open = all.at(-1)
    const before = open?.some.at(-1)
    return open && before && !isAlone(s) && !isAlone(before)
      ? [...all.slice(0, -1), { from: open.from, some: [...open.some, s] }]
      : [...all, { from: i, some: [s] }]
  }, [])
  return <Box key={key} flexDirection="column" rowGap={Svg ? 0 : 1}>{parts.flatMap((p) => part(p.from, p.some))}</Box>
}
