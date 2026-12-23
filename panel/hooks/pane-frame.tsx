// relai-panel: the pane put together — the tabs, the strip under them, the sheet with the open tab, and
// what stands there when a tab is too heavy to draw or its drawing failed (USPRAWNIENIA_PANELU E4). A low
// picture may stand between the strip and the sheet later (NOWY_WYGLAD). No `$` here (P-023 pkt 10).

import type { RenderChildren, RenderNode } from 'claude-code'
import type { PanelView } from '../types'
import { THEME } from './core/theme.mjs'
import { isDrawable, parts } from './pane-parts'
import type { Parts, Table } from './pane-parts'
import { OLDEST } from './since'
import { retone } from './skin'

const NO_RELAI = 'Plugin relai nie jest zainstalowany w tej sesji — panel pokazuje formularze, ale niczego nie wyśle.'
const HEAVY = 'Rozwiniętych sekcji jest za dużo, żeby aplikacja narysowała tę zakładkę. Zwiń je i rozwiń tylko to, czego potrzebujesz.'

export type Whole = {
  tab: PanelView
  choose: (v: PanelView) => void
  hasRelai: boolean
  strip: RenderChildren // the question, the work or the result (pane-strip.tsx)
  top: RenderChildren // "Teraz", on the commands tab; null on the others
  body: RenderChildren
  foldAll: () => void
}

export function wholePane(el: Table, p: Parts, w: Whole): RenderNode {
  const { Box, Text } = el
  const paneOf = (isFilled: boolean) => (
    <Box key="relai-pane" flexDirection="column" gap={1}>
      <Box key="pane-head" flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={2}>
        {p.heading('hero', THEME.accent)}
        {p.tabs(w.tab, w.choose)}
      </Box>
      {w.hasRelai ? [] : [<Box key="no-relai"><Text color={THEME.mark}>{NO_RELAI}</Text></Box>]}
      {w.strip}
      {p.sheet('pane-sheet', p.ruled('pane', [...(w.top ? [w.top] : []), <Box key="body" flexDirection="column" gap={1}>{w.body}</Box>]), isFilled)}
    </Box>
  ) as RenderNode
  // Both appearances of the app (WYGLAD_PANELU E3): texts and frames in theme keys, drawings two-tone.
  // The filled sheet draws its tab twice (P-044); a tab so heavy that the two would pass what the
  // desktop draws (DRAW_LIMIT, P-023 pkt 7) stands in the sheet's frame alone, never vanishes.
  const whole = retone(paneOf(true)) as RenderNode
  if (isDrawable(whole)) return whole
  const frame = retone(paneOf(false)) as RenderNode
  if (isDrawable(frame)) return frame
  // So much unfolded that even the frame alone passes what the desktop draws (E4, live 2026-10-15:
  // every fold of the map open, a blank pane after each reload, the folds being kept): the tabs
  // and one way back instead of nothing
  return retone(
    <Box key="relai-pane" flexDirection="column" gap={1}>
      {p.tabs(w.tab, w.choose)}
      {w.strip}
      <Box key="pane-heavy" flexDirection="column" gap={1}>
        <Text color={THEME.mark}>{HEAVY}</Text>
        {p.btn('fold-all', 'Zwiń wszystko', 'primary', w.foldAll)}
      </Box>
    </Box>,
  ) as RenderNode
}

export type Broken = { isGui: boolean, columns: number, tab: PanelView, choose: (v: PanelView) => void, why: string }

// A drawing that threw or overran its budget: the pane says so and keeps its tabs (Z3)
export function brokenPane(el: Table, b: Broken): RenderNode {
  const { Box, Text } = el
  const p = parts({ el, Svg: null, can: OLDEST, isGui: b.isGui, width: Math.max(30, b.columns), flashed: '', flash: () => undefined,
    isUnfolded: (_key, byDefault) => byDefault, fold: () => undefined })
  return retone(
    <Box key="relai-pane" flexDirection="column" gap={1}>
      {p.tabs(b.tab, b.choose)}
      <Box key="pane-error"><Text color={THEME.accentText}>{`⚠ Panel nie narysował tej zakładki: ${b.why}. Wybierz inną zakładkę albo otwórz /relai-panel ponownie.`}</Text></Box>
    </Box>,
  ) as RenderNode
}
