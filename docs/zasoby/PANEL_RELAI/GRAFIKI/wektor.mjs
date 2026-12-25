// Turns a sheet of flat cartoon figures (generated with Codex, 2026-12-23) into vectors, with nothing but ImageMagick for
// reading pixels: key out magenta → a small palette → a label per pixel, cleaned → outlines of every region → smooth paths.
//   node wektor.mjs <agenci | agenci-male | pasek | ikony | panel-1 … panel-4 | panel-1-male … panel-4-male | ikona | ikona-mala>
//                                                             (~40 s each; they may run side by side)
//   node zapisz-art.mjs <repo root> [paski | panel | znak]    then node core/tools/sync-panel-core.js
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = join(tmpdir(), 'relai-grafiki')
mkdirSync(dir, { recursive: true })
// colors: the palette's size; height: px a figure is traced at; units: its height in the drawing; eps: px an outline may
// differ from the pixels; minArea: px, smaller specks go to their neighbours
const SHEETS = {
  agenci: { file: 'agenci.webp', cols: 3, rows: 3, colors: 24, height: 960, units: 480, eps: 2.4, minArea: 300, reach: 3, names: ['reviewer', 'auditor', 'developer', 'manager', 'architect', 'analyst', 'tester', 'writer', 'worker'] },
  // The same figures for a tile of 40 px: the finer detail would only weigh
  'agenci-male': { file: 'agenci.webp', cols: 3, rows: 3, colors: 16, height: 960, units: 480, eps: 6.2, minArea: 1300, reach: 3, names: ['reviewer', 'auditor', 'developer', 'manager', 'architect', 'analyst', 'tester', 'writer', 'worker'] },
  pasek: { file: 'pasek.webp', cols: 3, rows: 2, colors: 20, height: 960, units: 480, eps: 4.6, minArea: 900, reach: 3, names: ['cache', 'five', 'reset', 'week', 'ctx', 'cost'] },
  ikony: { file: 'ikony.webp', cols: 3, rows: 2, colors: 20, height: 960, units: 480, eps: 4.6, minArea: 900, reach: 3, names: ['steps', 'footprints', 'pedometer', 'model', 'task', 'tool'] },
}
// The 48 icons of the panel (NOWY_WYGLAD E1, 2026-12-23): four sheets of twelve, each traced twice — full, and simpler
// for the sizes up to 34 px. The shapes in core/panel/ were traced from Codex's own PNG files; the webp copies here are
// lossy, so tracing them again gives shapes that look the same but differ by a few points
const PANEL = [
  ['stage', 'prompt', 'humanize', 'crew', 'branch', 'help', 'audit', 'changelog', 'handover', 'tour', 'backup', 'clean'],
  ['security', 'update', 'models', 'adopt', 'now', 'commands', 'costs', 'savings', 'docs', 'map', 'lifebuoy', 'project'],
  ['today', 'cachehit', 'calls', 'question', 'done', 'error', 'working', 'search', 'doc', 'page', 'folder', 'archive'],
  ['agents', 'keeper', 'keepwarm', 'handoff', 'mods', 'browser', 'funnel', 'router', 'effort', 'research', 'palette', 'core'],
]
PANEL.forEach((names, i) => {
  const sheet = { file: `panel-${i + 1}.webp`, cols: 4, rows: 3, height: 720, reach: 3, names }
  SHEETS[`panel-${i + 1}`] = { ...sheet, colors: 16, units: 240, eps: 5.2, minArea: 800 }
  SHEETS[`panel-${i + 1}-male`] = { ...sheet, colors: 13, units: 120, eps: 8, minArea: 2000 }
})
// The mark Łukasz chose (2026-12-25): the icon, and the head with the flag for the smallest sizes. The logo with the name stays
// a picture (logo-zatwierdzone.webp): traced, it lost its seams, its face and the signs on the tablet
const ONE = { cols: 1, rows: 1, byCell: true }
SHEETS.ikona = { ...ONE, file: 'ikona-zatwierdzona.webp', colors: 46, height: 1800, units: 960, eps: 1.6, minArea: 60, reach: 1, names: ['ikona'] }
SHEETS['ikona-mala'] = { ...ONE, file: 'ikona-najmniejsza.webp', colors: 22, height: 1200, units: 480, eps: 2.6, minArea: 300, reach: 2, names: ['ikona-mala'] }
const which = process.argv[2] ?? 'agenci'
const { file: SHEET, cols: GC, rows: GR, colors: COLORS, height: HEIGHT, units: UNITS, eps: EPS, minArea: MIN_AREA, reach: REACH, names: NAMES, byCell: BY_CELL = false } = SHEETS[which]
const magick = (args, opts = {}) => execFileSync('magick', args, { maxBuffer: 1 << 28, ...opts })
const [W, H] = magick(['identify', '-format', '%w %h', join(import.meta.dirname, SHEET)]).toString().split(' ').map(Number)

// The figures as connected shapes of the keyed sheet, in reading order: a cell of the grid would cut a tail
const keyed = join(dir, `klucz-${which}.png`)
magick([join(import.meta.dirname, SHEET), '-fuzz', '34%', '-transparent', '#ff00ff', '-channel', 'A', '-threshold', '50%', '+channel', keyed])
const sheet = magick([keyed, '-depth', '8', 'rgba:-'])
const owner = new Int16Array(W * H).fill(-1)
const boxes = []
for (let st = 0; st < W * H; st++) {
  if (owner[st] >= 0 || sheet[st * 4 + 3] < 128) continue
  const id = boxes.length
  const box = { id, x0: W, y0: H, x1: 0, y1: 0, size: 0 }
  const queue = [st]
  owner[st] = id
  while (queue.length) {
    const i = queue.pop()
    const x = i % W
    const y = Math.floor(i / W)
    box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y); box.size += 1
    for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && owner[j] < 0 && sheet[j * 4 + 3] >= 128) { owner[j] = id; queue.push(j) }
  }
  boxes.push(box)
}
const inCell = (b) => ({ ...b, ids: [b.id], col: Math.floor(((b.x0 + b.x1) / 2 / W) * GC), row: Math.floor(((b.y0 + b.y1) / 2 / H) * GR) })
const one = (all) => all.reduce((a, b) => ({ ...a, ids: [...a.ids, ...b.ids], x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), y0: Math.min(a.y0, b.y0), y1: Math.max(a.y1, b.y1) }))
// A word is many pieces, so a logo is all that stands in its cell; an icon is one connected shape
const whole = BY_CELL ? NAMES.map((_, i) => one(boxes.map(inCell).filter((b) => b.size > 150 && b.row * GC + b.col === i))) : boxes.sort((a, b) => b.size - a.size).slice(0, NAMES.length).map(inCell)
const figures = whole.sort((a, b) => a.row - b.row || a.col - b.col)

function readFigure(i) {
  const b = figures[i]
  const bw = b.x1 - b.x0 + 1
  const bh = b.y1 - b.y0 + 1
  const own = Buffer.alloc(bw * bh * 4)
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const o = (y + b.y0) * W + x + b.x0
    if (b.ids.includes(owner[o])) sheet.copy(own, (y * bw + x) * 4, o * 4, o * 4 + 4)
  }
  const raw = join(dir, `figura-${which}.png`)
  magick(['-size', `${bw}x${bh}`, '-depth', '8', 'rgba:-', '-filter', 'Lanczos', '-resize', `x${HEIGHT}`, raw], { input: own })
  const [w, h] = magick(['identify', '-format', '%w %h', raw]).toString().split(' ').map(Number)
  return { w, h, px: magick([raw, '-depth', '8', 'rgba:-']) }
}

// k-means over pixels whose neighbourhood is even (inside a colour area, not on a blended edge)
function palette({ w, h, px }) {
  const at = (x, y) => { const o = (y * w + x) * 4; return [px[o], px[o + 1], px[o + 2], px[o + 3]] }
  const far = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
  const calm = []
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const c = at(x, y)
    if (c[3] > 200 && [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].every((d) => d[3] > 200 && far(c, d) < 160)) calm.push(c)
  }
  let centres = [calm[0]]
  while (centres.length < COLORS) { // farthest point first, so small bright areas get their own colour
    let best = null
    let bestScore = -1
    for (let k = 0; k < calm.length; k += 41) {
      const d = Math.min(...centres.map((c) => far(c, calm[k])))
      if (d > bestScore) { bestScore = d; best = calm[k] }
    }
    centres = [...centres, best]
  }
  for (let round = 0; round < 12; round++) {
    const sums = centres.map(() => [0, 0, 0, 0])
    for (const c of calm) {
      let bi = 0
      for (let k = 1; k < centres.length; k++) if (far(c, centres[k]) < far(c, centres[bi])) bi = k
      const s = sums[bi]
      s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; s[3] += 1
    }
    centres = sums.map((s, k) => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : centres[k]))
  }
  return { centres, far }
}

function label(fig) {
  const { w, h, px } = fig
  const { centres, far } = palette(fig)
  let lab = new Int16Array(w * h).fill(-1)
  for (let i = 0; i < w * h; i++) {
    if (px[i * 4 + 3] < 128) continue
    const c = [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]
    let b = 0
    for (let k = 1; k < centres.length; k++) if (far(c, centres[k]) < far(c, centres[b])) b = k
    lab[i] = b
  }
  // The blended pixels between two areas make a thin band of a third colour: the most common label around wins
  for (let round = 0; round < 3; round++) {
    const next = lab.slice()
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (lab[i] < 0) continue
      const votes = new Map()
      for (let dy = -REACH; dy <= REACH; dy++) for (let dx = -REACH; dx <= REACH; dx++) {
        const X = x + dx
        const Y = y + dy
        if (X < 0 || Y < 0 || X >= w || Y >= h || lab[Y * w + X] < 0) continue
        votes.set(lab[Y * w + X], (votes.get(lab[Y * w + X]) ?? 0) + (dx || dy ? 1 : 1.5))
      }
      next[i] = [...votes].sort((a, b) => b[1] - a[1])[0][0]
    }
    lab = next
  }
  return { lab, centres }
}

// Connected areas of one label; specks take the label met most often around them
function areas({ lab, w, h }) {
  const seen = new Int32Array(w * h).fill(-1)
  const list = []
  for (let s = 0; s < w * h; s++) {
    if (seen[s] >= 0 || lab[s] < 0) continue
    const id = list.length
    const cells = [s]
    const around = new Map()
    seen[s] = id
    for (let q = 0; q < cells.length; q++) {
      const i = cells[q]
      const x = i % w
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j < 0 || j >= w * h) continue
        if (lab[j] === lab[s]) { if (seen[j] < 0) { seen[j] = id; cells.push(j) } } else if (lab[j] >= 0) around.set(lab[j], (around.get(lab[j]) ?? 0) + 1)
      }
    }
    list.push({ label: lab[s], cells, around })
  }
  return list
}

// Outline of a set of cells: the pixel edges walked with the area on the right hand, one loop at a time
function loops(cells, w, h) {
  const has = new Uint8Array((w + 2) * (h + 2))
  const W2 = w + 2
  for (const i of cells) has[(Math.floor(i / w) + 1) * W2 + (i % w) + 1] = 1
  const out = new Map() // from corner → list of next corners
  const add = (a, b) => { const l = out.get(a); if (l) l.push(b); else out.set(a, [b]) }
  const C = w + 3
  for (const i of cells) {
    const x = (i % w) + 1
    const y = Math.floor(i / w) + 1
    const o = y * W2 + x
    if (!has[o - W2]) add(y * C + x, y * C + x + 1)
    if (!has[o + 1]) add(y * C + x + 1, (y + 1) * C + x + 1)
    if (!has[o + W2]) add((y + 1) * C + x + 1, (y + 1) * C + x)
    if (!has[o - 1]) add((y + 1) * C + x, y * C + x)
  }
  const result = []
  while (out.size) {
    const start = out.keys().next().value
    const loop = []
    let at = start
    do {
      loop.push([(at % C) - 1, Math.floor(at / C) - 1])
      const l = out.get(at)
      const to = l.pop()
      if (!l.length) out.delete(at)
      at = to
    } while (at !== start && out.has(at))
    result.push(loop)
  }
  return result
}

function simplify(points, eps) {
  if (points.length < 4) return points
  const far = points.reduce((b, p, i) => { const d = Math.hypot(p[0] - points[0][0], p[1] - points[0][1]); return d > b.d ? { d, i } : b }, { d: -1, i: 0 }).i
  const run = (pts) => {
    const keep = new Uint8Array(pts.length)
    keep[0] = keep[pts.length - 1] = 1
    const stack = [[0, pts.length - 1]]
    while (stack.length) {
      const [a, b] = stack.pop()
      const [ax, ay] = pts[a]
      const dx = pts[b][0] - ax
      const dy = pts[b][1] - ay
      const len = Math.hypot(dx, dy) || 1
      let m = -1
      let md = eps
      for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / len; if (d > md) { md = d; m = i } }
      if (m > 0) { keep[m] = 1; stack.push([a, m], [m, b]) }
    }
    return pts.filter((_, i) => keep[i])
  }
  return [...run(points.slice(0, far + 1)).slice(0, -1), ...run([...points.slice(far), points[0]]).slice(0, -1)]
}

// Midpoints of the steps first (stairs become slopes), then a closed path: a sharp turn stays a corner
function smooth(loop, k) {
  const mid = loop.map((p, i) => { const q = loop[(i + 1) % loop.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] })
  const pts = simplify(mid, EPS)
  if (pts.length < 3) return ''
  const isCorner = pts.map((p, i) => {
    const a = pts[(i - 1 + pts.length) % pts.length]
    const b = pts[(i + 1) % pts.length]
    const u = [p[0] - a[0], p[1] - a[1]]
    const v = [b[0] - p[0], b[1] - p[1]]
    return (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1) < 0.25
  })
  const half = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const at = (p) => [Math.round(p[0] * k), Math.round(p[1] * k)]
  // Relative whole numbers, a separator only where two numbers would run together
  const join2 = (v) => v.map((x, i) => (i && x >= 0 ? ' ' : '') + x).join('')
  let now = at(half(pts[pts.length - 1], pts[0]))
  let d = `M${join2(now)}`
  let last = 'M'
  pts.forEach((p, i) => {
    const e = at(half(p, pts[(i + 1) % pts.length]))
    const c = at(p)
    const r = isCorner[i] ? [c[0] - now[0], c[1] - now[1], e[0] - c[0], e[1] - c[1]] : [c[0] - now[0], c[1] - now[1], e[0] - now[0], e[1] - now[1]]
    const cmd = isCorner[i] ? 'l' : 'q'
    d += (cmd === last ? (r[0] >= 0 ? ' ' : '') : cmd) + join2(r)
    last = cmd
    now = e
  })
  return `${d}z`
}

const hex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
const result = {}
NAMES.forEach((name, i) => {
  const fig = readFigure(i)
  const { w, h } = fig
  const { lab, centres } = label(fig)
  for (let round = 0; round < 3; round++) for (const a of areas({ lab, w, h })) {
    if (a.cells.length >= MIN_AREA || !a.around.size) continue
    const to = [...a.around].sort((p, q) => q[1] - p[1])[0][0]
    for (const c of a.cells) lab[c] = to
  }
  const k = UNITS / h
  const all = [...lab.keys()].filter((c) => lab[c] >= 0)
  const ink = centres.reduce((b, c, j) => (c[0] + c[1] + c[2] < centres[b][0] + centres[b][1] + centres[b][2] ? j : b), 0)
  // The silhouette in ink, then every other area over it, larger first; a hair of stroke closes the seams
  const paths = [[hex(centres[ink]), loops(all, w, h).map((l) => smooth(l, k)).join('')]]
  const byColor = new Map()
  for (const a of areas({ lab, w, h })) if (a.label !== ink) byColor.set(a.label, [...(byColor.get(a.label) ?? []), a])
  const order = [...byColor].map(([l, list]) => ({ l, list, size: list.reduce((s, a) => s + a.cells.length, 0) })).sort((a, b) => b.size - a.size)
  for (const { l, list } of order) paths.push([hex(centres[l]), list.flatMap((a) => loops(a.cells, w, h)).map((q) => smooth(q, k)).join('')])
  result[name] = { view: [Number((w * k).toFixed(0)), UNITS], paths }
  process.stdout.write(`${name} ${w}x${h} ${JSON.stringify(result[name]).length} characters\n`)
})
writeFileSync(join(dir, `wektory-${which}.json`), JSON.stringify(result))
const draw = (a, height) => `<svg xmlns="http://www.w3.org/2000/svg" height="${height}" viewBox="-4 -4 ${a.view[0] + 8} ${a.view[1] + 8}"><g stroke-width="1.7" stroke-linejoin="round" fill-rule="evenodd">${a.paths.map(([c, d]) => `<path d="${d}" fill="${c}" stroke="${c}"/>`).join('')}</g></svg>`
const row = (height) => `<div style="display:flex;gap:18px;padding:10px;flex-wrap:wrap">${Object.values(result).map((a) => draw(a, height)).join('')}</div>`
writeFileSync(join(dir, `podglad-${which}.html`), `<!doctype html><body style="margin:0;background:#212121">${row(240)}${row(40)}<div style="background:#fff">${row(90)}</div>`)

const gridded = Object.entries(result).map(([name, a]) => {
  const lines = Array.from({ length: 13 }, (_, i) => i * 40).map((v) => `<path d="M0 ${v}H${a.view[0]}M${v} 0V480" stroke="${v % 200 ? '#ff00ff66' : '#ff0000'}" stroke-width="1.5"/><text x="${v}" y="-6" font-size="15" fill="#fff">${v}</text><text x="-32" y="${v + 5}" font-size="15" fill="#fff">${v}</text>`).join('')
  return draw(a, 480).replace('viewBox="-4 -4 ', 'viewBox="-40 -24 ').replace(/viewBox="(-40 -24) (\d+) (\d+)"/, (_, o, w, h) => `viewBox="${o} ${+w + 40} ${+h + 24}"`).replace('</svg>', lines + '</svg>')
})
writeFileSync(join(dir, `siatka-${which}.html`), `<!doctype html><body style="margin:0;background:#333"><div style="display:flex;flex-wrap:wrap;gap:20px">${gridded.join('')}</div>`)
