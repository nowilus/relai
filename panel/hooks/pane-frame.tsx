// relai-panel: the pane put together — the tabs, the strip under them, the open tab, and what stands
// there when a tab is too heavy to draw or its drawing failed (USPRAWNIENIA_PANELU E4). Every tab stands on the pane itself
// with its scene on top (E5, E6). No `$` here (P-023 pkt 10).

import type { RenderChildren, RenderNode } from 'claude-code'
import type { PanelView } from '../types'
import { pl, translator } from './core/lang.mjs'
import { THEME } from './core/theme.mjs'
import { EN } from './core/words-frame.mjs'
import { DRAW_CHARS, isDrawable, parts } from './pane-parts'
import type { Parts, TabView, Table } from './pane-parts'
import { OLDEST } from './since'
import { retone } from './skin'

const tr = translator(EN)

// In both languages: a folder without RelAI has none of its own (plan, section 8)
export const NOT_RELAI = 'Ten folder nie jest projektem RelAI, więc panel nie ma czego pokazać — napisz „zacznijmy projekt”, żeby go zainicjować. ' // pl:read
  + 'This folder is not a RelAI project, so the panel has nothing to show: write “start project” to set it up.'
const NO_RELAI = pl('Plugin relai nie jest zainstalowany w tej sesji — panel pokazuje formularze, ale niczego nie wyśle.')
const HEAVY = pl('Rozwiniętych sekcji jest za dużo, żeby aplikacja narysowała tę zakładkę. Zwiń je i rozwiń tylko to, czego potrzebujesz.')

export type Whole = {
  tab: PanelView
  choose: (v: PanelView) => void
  hasRelai: boolean
  strip: RenderChildren // the question, the work or the result (pane-strip.tsx)
  body: RenderChildren
  scene: TabView['scene'] // made last, with the characters the rest leaves (pane-parts.tsx, TabView)
  lean?: TabView['lean'] // the body in words, when the drawn one does not fit (a card waiting over an open document)
  foldAll: () => void
}

// What is left free of the tab's characters: the tree says more about a drawing than its markup alone, and the engine adds
// 1 to 1.5 thousand to the tree it is given (measured by the tester of E6)
const SPARE = 2_000
const isFree = (tree: RenderNode) => isDrawable(tree) && JSON.stringify(tree).length <= DRAW_CHARS - SPARE

export function wholePane(el: Table, p: Parts, w: Whole, isDrawn: boolean): RenderNode {
  const { Box, Text } = el
  // The drawn tabs take the whole width, and the app's own bar names the pane: its heading stays with the tabs in words
  const head = () => [
    <Box key="pane-head" flexDirection={isDrawn ? 'column' : 'row'} {...(isDrawn ? {} : { flexWrap: 'wrap', alignItems: 'center', columnGap: 2 } as const)}>
      {isDrawn ? [] : [p.heading('hero', THEME.accent)]}
      {p.tabs(w.tab, w.choose)}
    </Box>,
    ...(w.hasRelai ? [] : [<Box key="no-relai"><Text color={THEME.mark}>{tr(NO_RELAI)}</Text></Box>]),
    w.strip,
  ]
  // The scene gives way first (DESIGN.md 4.1b): it is made last,
  // with what the rest leaves of the tab's characters, and a tab that does not fit with it stands without it
  const trail = (scene: RenderChildren[], body = w.body) => retone(
    <Box key="relai-pane" flexDirection="column" gap={1}>
      {head()}
      {scene}
      <Box key="body" flexDirection="column" gap={1}>{body}</Box>
    </Box>,
  ) as RenderNode
  const bare = trail([])
  const whole = trail(w.scene(DRAW_CHARS - JSON.stringify(bare).length - 2 * SPARE))
  if (isFree(whole)) return whole
  if (isFree(bare)) return bare
  const light = w.lean ? trail([], w.lean()) : null
  if (light && isFree(light)) return light
  // So much unfolded that even the tab without its scene passes what the desktop draws (E4, live 2026-10-15:
  // every fold of the map open, a blank pane after each reload, the folds being kept): the tabs
  // and one way back instead of nothing
  return retone(
    <Box key="relai-pane" flexDirection="column" gap={1}>
      {p.tabs(w.tab, w.choose)}
      {w.strip}
      <Box key="pane-heavy" flexDirection="column" gap={1}>
        <Text color={THEME.mark}>{tr(HEAVY)}</Text>
        {p.btn('fold-all', tr`Zwiń wszystko`, 'primary', w.foldAll)}
      </Box>
    </Box>,
  ) as RenderNode
}

export type Broken = { isGui: boolean, columns: number, tab: PanelView, choose: (v: PanelView) => void, why: string }

// A drawing that threw or overran its budget: the pane says so and keeps its tabs (Z3)
export function brokenPane(el: Table, b: Broken): RenderNode {
  const { Box, Text } = el
  const p = parts({ el, Svg: null, isDrawn: false, can: OLDEST, isGui: b.isGui, width: Math.max(30, b.columns), flashed: '', flash: () => undefined,
    isUnfolded: (_key, byDefault) => byDefault, fold: () => undefined })
  return retone(
    <Box key="relai-pane" flexDirection="column" gap={1}>
      {p.tabs(b.tab, b.choose)}
      <Box key="pane-error"><Text color={THEME.accentText}>{tr`⚠ Panel nie narysował tej zakładki: ${b.why}. Wybierz inną zakładkę albo otwórz /relai-panel ponownie.`}</Text></Box>
    </Box>,
  ) as RenderNode
}
