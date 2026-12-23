// Writes the traced sheets as the plugins' data files: node zapisz-art.mjs <repo root>
//   agenci → core/panel/agentart.mjs, pasek and two of ikony → core/panel/slurpart.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const root = process.argv[2]
const load = (n) => JSON.parse(readFileSync(join(tmpdir(), 'relai-grafiki', `wektory-${n}.json`), 'utf8'))

const parts = (d) => d.match(/M[^M]*/g) ?? []
// The box and the area of one closed subpath of relative q and l steps
function measure(sub) {
  const nums = (s) => (s.match(/-?\d+/g) ?? []).map(Number)
  let [x, y] = nums(sub.match(/^M[^a-z]*/)[0])
  const pts = [[x, y]]
  for (const [, cmd, args] of sub.matchAll(/([ql])([^qlzM]*)/g)) {
    const v = nums(args)
    for (let i = 0; i + 3 < v.length; i += 4) {
      const c = [x + v[i], y + v[i + 1]]
      const e = cmd === 'q' ? [x + v[i + 2], y + v[i + 3]] : [c[0] + v[i + 2], c[1] + v[i + 3]]
      pts.push(c, e);
      [x, y] = e
    }
  }
  let area = 0
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1] })
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  return { d: sub, area: Math.abs(area / 2), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }
}
// The flat inside of a gauge: the largest area of one colour that is no silhouette
const inside = (a) => a.paths.slice(1).flatMap(([color, d]) => parts(d).map((p) => ({ ...measure(p), color }))).sort((p, q) => q.area - p.area)[0]
const list = (a, pad) => a.paths.map(([c, d]) => `${pad}['${c}', '${d}'],`).join('\n')

writeFileSync(join(root, 'core/panel/agentart.mjs'), `// RelAI core / panel: agentart — the nine figures of the agents, one a role, as vector paths (USPRAWNIENIA_PANELU E8,
// Aneks C). Data only; agentfigure.mjs draws and moves them. Each figure stands 480 units tall and \`width\` wide; its
// paths are painted in order: the silhouette in ink, then the areas of each colour, larger first.
//
// Written by docs/zasoby/PANEL_RELAI/GRAFIKI/zapisz-art.mjs from the sheet beside it (generated with Codex, 2026-12-23):
// do not edit by hand. Same ESM rule and same copy as plan-state.mjs.

/** @type {Readonly<Record<string, { width: number, paths: readonly (readonly [string, string])[] }>>} */
export const AGENT_ART = Object.freeze({
${Object.entries(load('agenci')).map(([role, a]) => `  ${role}: {\n    width: ${a.view[0]},\n    paths: [\n${list(a, '      ')}\n    ],\n  },`).join('\n')}
});
`)

const { steps, model } = load('ikony')
const bar = { ...load('pasek'), steps, model }
writeFileSync(join(root, 'core/panel/slurpart.mjs'), `// RelAI core / panel: slurpart — the drawn objects of the bars above the prompt as vector paths (USPRAWNIENIA_PANELU E8,
// Aneks C). Data only; slurps.mjs fills and moves them. Each object stands 480 units tall and \`width\` wide; its paths are painted in order: the silhouette in ink, then the
// areas of each colour, larger first. \`inside\` is the empty glass or dial the live part goes into, \`box\` its bounds.
//
// Written by docs/zasoby/PANEL_RELAI/GRAFIKI/zapisz-art.mjs from the sheet beside it (generated with Codex, 2026-12-23):
// do not edit by hand. Same ESM rule and same copy as plan-state.mjs.

/** @typedef {{ width: number, box: readonly [number, number, number, number], inside: string, paths: readonly (readonly [string, string])[] }} Art */

/** @type {Readonly<Record<'cache' | 'five' | 'reset' | 'week' | 'ctx' | 'cost' | 'steps' | 'model', Art>>} */
export const SLURP_ART = Object.freeze({
${Object.entries(bar).map(([name, a]) => { const i = inside(a); process.stdout.write(`${name} ${a.view[0]} inside ${i.color} ${i.box.join(' ')} area ${Math.round(i.area)}\n`); return `  ${name}: {\n    width: ${a.view[0]},\n    box: [${i.box.join(', ')}],\n    inside: '${['five', 'week', 'ctx'].includes(name) ? i.d : ''}',\n    paths: [\n${list(a, '      ')}\n    ],\n  },` }).join('\n')}
});
`)
