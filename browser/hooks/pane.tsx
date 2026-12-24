// relai-browser: the pane in the trail look (NOWY_WYGLAD E4; docs/zasoby/PANEL_RELAI/DESIGN.md, 4.1b). One definition for
// every surface: trail-draw.tsx says each piece in words where nothing can be drawn. No `$` here (P-017).
import type { Elements } from 'claude-code'
import type { BrowserShrink } from '../types'
import { MOD_ICONS } from './core/icons-mods.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import { trailDraw } from './trail-draw'
import type { TrailHow, TrailRow } from './trail-draw'

/** CSS px under which the tokens go below the sizes: side by side both would be cut. */
const NARROW = 320

/** `room`: how many of the newest pictures the pane has place for. */
export type BrowserPane = { list: readonly BrowserShrink[], why: string, room: number }

export function drawPane(el: Elements['desktop'] | Elements['terminal'] | Elements['vscode'], how: TrailHow, p: BrowserPane) {
  const { Box, Text } = el
  const k = trailDraw(el, how)
  const saved = p.list.reduce((n, r) => n + (r.before - r.after), 0)
  const shown = p.list.slice(-p.room)
  const most = Math.max(1, ...shown.map((r) => r.before - r.after))
  // The arrow is not among the drawn letters
  const to = how.isDrawn ? 'to' : '→'
  const row = (r: BrowserShrink): TrailRow => {
    const isShrunk = r.outcome === 'shrunk'
    const name = `${r.w}x${r.h}${isShrunk ? ` ${to} ${r.nw}x${r.nh}` : ''}`
    const tokens = isShrunk ? `${r.before} ${to} ${r.after} tok` : ''
    const isBelow = how.isDrawn && how.px < NARROW
    return {
      icon: PANEL_ICONS.page!, hue: isShrunk ? 'green' : 'stone', name, label: name,
      note: `${how.isDrawn ? '' : isShrunk ? '✓ ' : '· '}${r.outcome}${isBelow && tokens ? ` · ${tokens}` : ''}`,
      end: tokens && !isBelow ? [{ words: tokens, tone: 't' }] : [],
      // The way gone is the share of the largest saving
      share: isShrunk ? (r.before - r.after) / most : null,
    }
  }
  return (
    <Box key="layout" flexDirection="column" paddingX={1} rowGap={1}>
      {k.card('state', { icon: MOD_ICONS.browser!, hue: p.why ? 'stone' : 'blue', eyebrow: 'RelAI mod', title: 'RelAI Browser', note: 'Pictures reach Claude smaller', tone: 'm', acts: [] })}
      {p.why !== '' ? <Text key="why" color="warning">● {p.why}</Text> : null}
      {k.tiles('sums', [
        { key: 'pictures', icon: PANEL_ICONS.page!, hue: 'blue', label: 'Pictures', value: String(p.list.length), note: 'this chat', go: '' },
        { key: 'saved', icon: PANEL_ICONS.savings!, hue: 'green', label: 'Tokens saved', value: `~${saved}`, note: 'estimate', go: '' },
      ])}
      {p.list.length === 0 ? <Text key="none" color="inactive">No pictures yet.</Text> : null}
      {shown.length ? k.heading('list~h', { icon: PANEL_ICONS.page!, title: 'Pictures', count: String(shown.length), isOpen: null }) : null}
      {shown.length ? k.list('list', shown.map(row)) : null}
    </Box>
  )
}
