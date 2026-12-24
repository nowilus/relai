// Test-only: what a drawn pane of the trail look holds, weighs and how far right it reaches (NOWY_WYGLAD E4). The same
// file in every mod with such a pane (core/panel/tests/mods-parity.test.js).

import type { TestBody } from 'claude-code/testing'
import { holdsDrawing } from './bar-draw'
import { wordsOf } from './drawn-fixture'
import { PX_PER_COLUMN } from './trail-draw'

type Node = { type?: string, props?: Record<string, unknown>, children?: unknown[], hover?: unknown }

/** Whether the engine under test takes a drawing in a button: a pane must be drawn exactly where it does (2.1.295 does not). */
export async function holdsHere($: Parameters<TestBody>[0], on: Parameters<TestBody>[1], plugin: string): Promise<boolean> {
  let isHeld = false
  on('ui.render', { component: 'Pane', requestId: 'trail-probe' }, ($, e) => {
    const el = $.ui.resolve(e)
    isHeld = holdsDrawing(el)
    return el.Text({ children: 'probe' } as never)
  })
  const props = { title: 'probe', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 10 }, view: {} }
  const ui = await $.ui.mount({ plugin, component: 'Pane', requestId: 'trail-probe', surface: 'desktop', props } as never)
  await ui.unmount()
  return isHeld
}

const isNode = (n: unknown): n is Node => typeof n === 'object' && n !== null && !Array.isArray(n)

/** Every element of a tree, depth first. */
export function walk(node: unknown): Node[] {
  if (Array.isArray(node)) return node.flatMap(walk)
  return isNode(node) ? [node, ...walk(node.children ?? [])] : []
}
const keyOf = (n: Node) => String((n as { key?: unknown }).key ?? n.props?.key ?? '')

/** The keys of every button, sorted: what the person can press. */
export const buttonsOf = (tree: unknown): string[] => walk(tree).filter((n) => n.type === 'Button').map(keyOf).sort()

/** What the person reads, in one line; signs and spaces do not count. */
export const readOf = (tree: unknown): string => wordsOf(tree).split(/\s+/).join(' ')

/** The three budgets of DESIGN.md 9: characters of the tree, its weight, its largest drawing. */
export function budgetOf(tree: unknown): { chars: number, weight: number, svg: number } {
  const all = walk(tree)
  const svgs = all.filter((n) => n.type === 'Svg').map((n) => String(n.props?.source ?? '').length)
  return { chars: JSON.stringify(tree).length, weight: all.length + svgs.filter((n) => n > 200).length * 4, svg: Math.max(0, ...svgs) }
}

const num = (v: unknown) => (typeof v === 'number' ? v : 0)

/**
 * CSS px a tree needs at the least: drawings side by side add up, a row that wraps needs its widest child, text gives way.
 * What the pointer moves is left out, a box with a zero base counts what is in it.
 */
export function needsPx(node: unknown): number {
  if (Array.isArray(node)) return Math.max(0, ...node.map(needsPx))
  if (!isNode(node)) return 0
  const p = node.props ?? {}
  if (node.type === 'Svg') return num(p.width)
  if (node.type === 'Text') return 0
  const kids = (node.children ?? []).flat(9).filter(isNode)
  const inner = kids.filter((k) => k.props?.position !== 'absolute').map(needsPx)
  const over = kids.filter((k) => k.props?.position === 'absolute').map((k) => num(k.props?.left) * PX_PER_COLUMN + needsPx(k))
  const isLine = (p.flexDirection ?? 'row') === 'row' && !p.flexWrap && node.type === 'Box'
  const gap = num(p.columnGap ?? p.gap) * PX_PER_COLUMN
  const line = isLine ? inner.reduce((a, b) => a + b, 0) + gap * Math.max(0, inner.length - 1) : Math.max(0, ...inner)
  const own = (num(p.paddingX) * 2 + num(p.paddingLeft) + (p.borderStyle ? 2 : 0)) * PX_PER_COLUMN
  return Math.max(line, ...over) + own
}
