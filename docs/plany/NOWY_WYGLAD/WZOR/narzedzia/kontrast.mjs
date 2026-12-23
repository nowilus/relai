// Kontrast slow na podlozach odmian: node kontrast.mjs <mod>. Prog 4,5 : 1; wypisuje tylko ponizej progu i najnizszy.
import { pathToFileURL } from 'node:url'
const K = await import(pathToFileURL(`${process.argv[2]}/hooks/kit.mjs`).href)
const lum = (hex) => { const v = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c) : hex.slice(1).match(/../g); const [r, g, b] = v.map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const mix = (over, base, k) => `#${[0, 1, 2].map((i) => Math.round(parseInt(over.slice(1 + i * 2, 3 + i * 2), 16) * k + parseInt(base.slice(1 + i * 2, 3 + i * 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('')}`
const css = K.styleOf(['t', 'm', 'run', 'ok', 'bad', 'here', 'paper', 'pm', 'glass', 'sign', 'card2'].map((k) => `var(--${k})`).join(' '))
const read = (part) => Object.fromEntries([...part.matchAll(/--(\w+):(#[0-9a-f]+)/g)].map((m) => [m[1], m[2]]))
const [dark, light] = css.split('@media').map(read)
const PANE = { ciemny: '#141414', jasny: '#ffffff' }
const low = []
let count = 0
let min = [99, '']
for (const [mode, vars] of [['ciemny', dark], ['jasny', light]]) for (const isBright of [true, false]) for (const look of ['shelf', 'notes', 'signs', 'vials', 'trail']) for (const hue of Object.keys(K.HUES)) {
  const val = (c) => (c.startsWith('var') ? vars[c.slice(6, -1)] : c)
  const [, b, deep] = K.HUES[hue]
  const paper = isBright ? '#fdf1d3' : vars.paper
  const grounds = { shelf: { panel: PANE[mode] }, trail: { panel: PANE[mode] }, notes: { kartka: paper, zakreslacz: mix(b, paper, isBright ? 0.6 : 0.42) }, signs: { deska: isBright ? K.PAINT[hue] : vars.sign }, vials: { szklo: vars.glass, plyn: K.LIQUID[hue] } }[look]
  const inks = K.inks(look, hue, isBright)
  for (const [ink, c] of Object.entries(inks)) for (const [ground, g] of Object.entries(grounds)) {
    if (ground === 'zakreslacz' && ink !== 't') continue
    const r = ratio(val(c), g)
    count += 1
    if (r < min[0]) min = [r, `${mode} ${look} ${hue} ${ink} na ${ground}`]
    if (r < 4.5) low.push(`${r.toFixed(2)} ${mode} ${isBright ? 'zywe' : 'spokojne'} ${look} ${hue} ${ink} na ${ground}`)
  }
}
process.stdout.write(`${count} par, ponizej 4,5: ${low.length}, najnizszy ${min[0].toFixed(2)} (${min[1]})\n${low.join('\n')}\n`)
