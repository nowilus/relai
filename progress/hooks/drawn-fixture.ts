// Test-only: reads the words back out of a drawing. The bars draw their words as outlines of letters (drawntext.mjs), so
// a test that asks "what does the person read" has to turn the outlines into letters again.
import type { RenderNode } from 'claude-code'
import { CAP, LETTERS } from './core/letters.mjs'

const CAP_SHARE = 0.7
/** What a word's group carries (a class, a fill), its words, and its size in CSS px. */
export type Drawn = { attrs: string, words: string, px: number }

const FACE = LETTERS as Readonly<Record<string, readonly [string, number]>>
const CHAR_OF = new Map(Object.entries(FACE).filter(([, [outline]]) => outline).map(([c, [outline]]) => [outline, c] as const).reverse())
const SPACE = FACE[' ']![1]

/** Every run of words of a drawing, in its order. */
export function drawnWords(svg: string): Drawn[] {
  return [...svg.matchAll(/<g ([^>]*?) ?transform="translate\([^)]*\) scale\(([\d.]+) -[\d.]+\)">((?:<path transform="translate\([\d.]+\)" d="[^"]*"\/>)*)<\/g>/g)].map(([, attrs = '', scale, body = '']) => {
    let at = 0
    let words = ''
    for (const [, x, outline = ''] of body.matchAll(/translate\(([\d.]+)\)" d="([^"]*)"/g)) {
      const c = CHAR_OF.get(outline) ?? '?'
      words += ' '.repeat(Math.max(0, Math.round((Number(x) - at) / SPACE))) + c
      at = Number(x) + (FACE[c]?.[1] ?? 0)
    }
    return { attrs, words, px: Math.round(((Number(scale) * CAP) / CAP_SHARE) * 10) / 10 }
  })
}

/** Every run of words of a drawing of the trail (trailkit.mjs): there each letter is written once and used by reference. */
export function trailWords(svg: string): string[] {
  const own = svg.replaceAll("'", '"')
  const charOf = new Map([...own.matchAll(/<path id="(g\d+)" d="([^"]*)"\/>/g)].map(([, id = '', d = '']) => [id, CHAR_OF.get(d) ?? '?'] as const))
  return [...own.matchAll(/<g fill="[^"]*" transform="translate\([^)]*\) scale\([\d.]+ -[\d.]+\)">((?:<use href="#g\d+" x="\d+"\/>)*)<\/g>/g)].map(([, body = '']) => {
    let at = 0
    let words = ''
    for (const [, id = '', x] of body.matchAll(/href="#(g\d+)" x="(\d+)"/g)) {
      const c = charOf.get(id) ?? '?'
      words += ' '.repeat(Math.max(0, Math.round((Number(x) - at) / SPACE))) + c
      at = Number(x) + (FACE[c]?.[1] ?? 0)
    }
    return words
  })
}

/**
 * An older app (2.1.295) refuses a drawing in a button, so its desktop keeps the bar of words: a test of the road has
 * nothing to read there. The strict test of the road ("the plan bar, calm", band.test.ts) does not ask this.
 */
export async function isBarOfWords(ui: { find: (q: { key: string }) => Promise<unknown> }): Promise<boolean> {
  return (await ui.find({ key: 'plan-status' })) !== undefined && (await ui.find({ key: 'road' })) === undefined && (await ui.find({ key: 'plan' })) !== undefined
}

type Tree = string | { type?: string, props?: Record<string, unknown>, children?: readonly unknown[] }
/** What the person reads in a tree without pointing: its texts and the words of its drawings; never an alt or a title. */
export function wordsOf(node: unknown): string {
  if (node === undefined || node === null) return ''
  if (typeof node === 'string') return node
  const n = node as Exclude<Tree, string>
  if (n.type === 'Svg') return [...drawnWords(String(n.props?.source ?? '')).map((d) => d.words), ...trailWords(String(n.props?.source ?? ''))].join(' ')
  const inside = (n.children ?? []).map(wordsOf)
  if (n.type === 'Button' && !n.children?.length) return String(n.props?.label ?? '')
  return n.type === 'Text' ? inside.join('') : inside.filter(Boolean).join(' ')
}

/** What a tile says: the whole sentence of a drawn one is its button's label; in words it stands in the row beside the button. */
export async function tileSays(ui: { find: (q: { key: string }) => Promise<unknown> }, key: string): Promise<string> {
  const label = String(((await ui.find({ key })) as { props?: { label?: string } } | undefined)?.props?.label ?? '')
  return label.includes(': ') ? label : wordsOf(await ui.find({ key: `${key}-row` }))
}

/** The cells a drawn button takes, its drawing's width; null for a native one, sized by its label. */
export function drawnCells(node: RenderNode): number | null {
  if (typeof node === 'string') return null
  const art = ((node as { children?: RenderNode[] }).children ?? []).find((k) => typeof k !== 'string' && k.type === 'Svg')
  return art && typeof art !== 'string' ? Number((art.props as { width?: number }).width ?? 0) / 7.5 : null
}
