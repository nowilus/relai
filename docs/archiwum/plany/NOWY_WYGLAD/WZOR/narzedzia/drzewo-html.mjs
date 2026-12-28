// Prawdziwe drzewo moda jako strona: node drzewo-html.mjs <log testu> <html> [hover]
// Test wypisuje linie DRZEWO|<nazwa>|<json>. Wiersz przyjety jako 20 px, kolumna 7,5 px; przy "hover" kazdy obszar jest pod kursorem.
import { readFileSync, writeFileSync } from 'node:fs'
const [, , log, out, mode] = process.argv
const X = 7.5
const Y = 20
const isHover = mode === 'hover'
const len = (v, u) => (typeof v === 'number' ? `${v * u}px` : v)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const draw = (e, inScope = false) => {
  if (Array.isArray(e)) return e.map((x) => draw(x, inScope)).join('')
  if (typeof e === 'string' || typeof e === 'number') return esc(e)
  if (!e) return ''
  const p = { ...e.props, ...(isHover && inScope | Boolean(e.props?.key) ? e.hover ?? {} : {}) }
  const scope = inScope || Boolean(e.props?.key && e.type === 'Box' && String(e.props.key).endsWith('-h'))
  const kids = draw(e.children ?? [], scope)
  if (e.type === 'Svg') return `<img alt="" width="${p.width}" height="${p.height}" src="data:image/svg+xml;base64,${Buffer.from(p.source).toString('base64')}">`
  if (e.type === 'Text') return `<span>${kids}</span>`
  if (e.type === 'Button') return `<button>${kids}</button>`
  const css = [`display:${p.display ?? 'flex'}`, `flex-direction:${p.flexDirection ?? 'row'}`, `position:${p.position ?? 'relative'}`]
  if (p.top !== undefined) css.push(`top:${len(p.top, Y)}`)
  if (p.left !== undefined) css.push(`left:${len(p.left, X)}`)
  if (p.width !== undefined) css.push(`width:${len(p.width, X)}`)
  if (p.flexWrap) css.push(`flex-wrap:${p.flexWrap}`)
  if (p.flexShrink !== undefined) css.push(`flex-shrink:${p.flexShrink}`)
  if (p.overflow) css.push(`overflow:${p.overflow}`)
  if (p.gap || p.rowGap) css.push(`row-gap:${(p.rowGap ?? p.gap) * 8}px`)
  if (p.gap || p.columnGap) css.push(`column-gap:${(p.columnGap ?? p.gap) * X}px`)
  return `<div style="${css.join(';')}">${kids}</div>`
}
const trees = readFileSync(log, 'utf8').split('\n').filter((l) => l.startsWith('DRZEWO|')).map((l) => { const [, name, ...rest] = l.split('|'); return { name, tree: JSON.parse(rest.join('|')) } })
writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>:root{color-scheme:light dark}body{background:light-dark(#fff,#141414);color:light-dark(#222,#ccc);font:13px sans-serif;margin:12px;display:flex;gap:28px;align-items:flex-start}img{display:block}button{all:unset;display:block}</style>${trees.map((t) => `<div><small>${t.name}</small>${draw(t.tree)}</div>`).join('')}`)
process.stdout.write(`${trees.length} drzew\n`)
