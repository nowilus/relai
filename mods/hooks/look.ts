// relai-mods: the cockpit's drawings and theme keys — pure, no $ (P-017). Every color of a Box or
// Text is a theme key (P-042, P-044); every drawing carries both palettes of the core's INK and
// switches by prefers-color-scheme, with the rules of only the inks it paints (DESIGN.md §8).

import { measure } from './core/drawntext.mjs'
import { INK, KEY, RULE } from './core/theme.mjs'
import { pen } from './core/trailkit.mjs'
import type { PluginState } from './inventory'

export { KEY, RULE }

/** The kind labels' keys (plan, section 5): mod in clay, hook in suggestion, plugin muted, project in mustard. */
export const KIND_KEY = { mod: 'claude', hook: 'suggestion', plugin: 'inactive', project: 'warning' } as const

type Ink = keyof typeof INK.dark

// fill and stroke rules of the given inks, dark by default, light under the media query
function inkRules(fills: Ink[], strokes: Ink[]): string {
  const rules = (p: Record<string, string>) =>
    fills.map((k) => `.f-${k}{fill:${p[k]}}`).join('') + strokes.map((k) => `.s-${k}{stroke:${p[k]}}`).join('')
  return `<style>${rules(INK.dark)}@media (prefers-color-scheme: light){${rules(INK.light)}}</style>`
}

export const SWITCH = { width: 30, height: 16 } as const

/** The switch's look: a track and a knob, green and right when on, grey and left when off. Not pressable (Annex C). */
export function switchSvg(state: PluginState): string {
  const isOn = state === 'on'
  const track = isOn ? 'done' : 'track'
  const knob = isOn ? 'card' : 'muted'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="16" viewBox="0 0 30 16">${inkRules([track, knob], [])}`
    + `<rect x="1" y="1" width="28" height="14" rx="7" class="f-${track}"/>`
    + `<circle cx="${isOn ? 22 : 8}" cy="8" r="5" class="f-${knob}"/></svg>`
}

export const switchAlt = (state: PluginState): string => (state === 'on' ? 'przełącznik: włączony' : 'przełącznik: wyłączony')

export const LOCK = { width: 12, height: 14 } as const

/** The lock in place of a switch: a shackle and a body in outline, the muted ink. */
export function lockSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="14" viewBox="0 0 12 14">${inkRules([], ['muted'])}`
    + '<path d="M3.5 6V4.2a2.5 2.5 0 0 1 5 0V6" fill="none" stroke-width="1.4" class="s-muted"/>'
    + '<rect x="1.5" y="6" width="9" height="7" rx="1.5" fill="none" stroke-width="1.4" class="s-muted"/></svg>'
}

export const lockAlt = (reason: string): string => `kłódka: ${reason}`

// ---------- the trail view (NOWY_WYGLAD E4) ----------

const FLIP = { height: 24, font: 11.5, gap: 7 } as const
/** In a row the drawing is as tall as the row, so the whole of it presses and the tree needs no boxes to centre it. */
const ROW_FLIP = { height: 44, top: 11 } as const
/** One width for both words of a switch, so the switches of a list stand in one column. */
const FLIP_WORDS = Math.ceil(Math.max(measure('Włącz', FLIP.font), measure('Wyłącz', FLIP.font)))

type Drawn = { svg: string, width: number, height: number }
const inside = (svg: string, x: number, y: number) => svg.replace('<svg ', `<svg x="${x}" y="${y}" `)

/** The switch as one drawing for a button: its word, where there is room for it, then the track with the knob. */
export function flipSvg(state: PluginState, word: string, hasWord: boolean): Drawn {
  const p = pen()
  const at = hasWord ? FLIP_WORDS + FLIP.gap : 0
  const width = at + SWITCH.width
  const said = hasWord ? p.say(word, FLIP.font, FLIP_WORDS, 16, 'var(--t)', { at: 'end' }) : ''
  const height = hasWord ? FLIP.height : ROW_FLIP.height
  return { svg: p.done(width, height, said + inside(switchSvg(state), at, hasWord ? 4 : ROW_FLIP.top)), width, height }
}

/** The lock where the switch would stand, in the same column. */
export function lockedSvg(hasWord: boolean): Drawn {
  const width = (hasWord ? FLIP_WORDS + FLIP.gap : 0) + SWITCH.width
  const height = hasWord ? FLIP.height : ROW_FLIP.height
  return { svg: pen().done(width, height, inside(lockSvg(), width - (SWITCH.width + LOCK.width) / 2, hasWord ? 5 : ROW_FLIP.top + 1)), width, height }
}
