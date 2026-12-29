// Writes the traced sheets as the plugins' data files: node zapisz-art.mjs <repo root> [paski | panel | znak]
//   paski (also without the word): agenci → core/panel/agentart.mjs, pasek and two of ikony → core/panel/slurpart.mjs
//   znak: ikona and ikona-mala → docs/zasoby/branding/znak.mjs
//   panel: panel-1 … panel-4 and their simpler twins → core/panel/icons-{commands,mods,panel}.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const [, , root, what = 'paski'] = process.argv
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
const list = (a, pad) => a.paths.filter(([, d]) => d).map(([c, d]) => `${pad}['${c}', '${d}'],`).join('\n')

function writeBars() {
writeFileSync(join(root, 'plugin/core/panel/agentart.mjs'), `// RelAI core / panel: agentart — the nine figures of the agents, one a role, as vector paths (USPRAWNIENIA_PANELU E8,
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
writeFileSync(join(root, 'plugin/core/panel/slurpart.mjs'), `// RelAI core / panel: slurpart — the drawn objects of the bars above the prompt as vector paths (USPRAWNIENIA_PANELU E8,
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
}

// Three files, so a mod carries only the icons it draws: the commands, the mods, and the panel's own things
const ICON_FILES = {
  commands: { name: 'COMMAND_ICONS', about: 'of the 16 commands, by the command without "relai-"', keys: ['stage', 'prompt', 'humanize', 'crew', 'branch', 'help', 'audit', 'changelog', 'handover', 'tour', 'backup', 'clean', 'security', 'update', 'models', 'adopt'] },
  mods: { name: 'MOD_ICONS', about: 'of the mods and what they do', keys: ['agents', 'keeper', 'keepwarm', 'handoff', 'mods', 'browser', 'funnel', 'router', 'effort', 'research'] },
  panel: { name: 'PANEL_ICONS', about: 'of the tabs, sections and states of the panel', keys: ['now', 'commands', 'costs', 'savings', 'docs', 'map', 'lifebuoy', 'project', 'today', 'cachehit', 'calls', 'question', 'done', 'error', 'working', 'search', 'doc', 'page', 'folder', 'archive', 'palette', 'core'] },
}
function writeIcons() {
  const sheets = (suffix) => Object.assign({}, ...[1, 2, 3, 4].map((i) => load(`panel-${i}${suffix}`)))
  const [full, small] = [sheets(''), sheets('-male')]
  const placed = Object.values(ICON_FILES).flatMap((x) => x.keys)
  const lost = Object.keys(full).filter((k) => !placed.includes(k))
  if (lost.length || placed.some((k) => !full[k] || !small[k])) throw new Error(`icons without a place: ${lost.join(', ')}`)
  const art = (a) => `{ width: ${a.view[0]}, height: ${a.view[1]}, paths: [\n${list(a, '      ')}\n    ] }`
  for (const [file, { name, about, keys }] of Object.entries(ICON_FILES)) {
    writeFileSync(join(root, `plugin/core/panel/icons-${file}.mjs`), `// RelAI core / panel: icons-${file} — the drawn icons ${about}, as vector paths (NOWY_WYGLAD E2).
// Data only; trailkit.mjs draws them. \`small\` has fewer shapes: for lists and for sizes up to 34 px. The paths are
// painted in order: the silhouette in ink, then the areas of each colour, larger first.
//
// Written by docs/zasoby/PANEL_RELAI/GRAFIKI/zapisz-art.mjs from the sheets beside it (drawn with Codex, 2026-12-23):
// do not edit by hand. Same ESM rule and same copy as plan-state.mjs.

/** @typedef {{ width: number, height: number, paths: readonly (readonly [string, string])[] }} IconArt */
/** @typedef {{ full: IconArt, small: IconArt }} PanelIcon */

/** @type {Readonly<Record<string, PanelIcon>>} */
export const ${name} = Object.freeze({
${keys.map((k) => `  ${k}: {\n    full: ${art(full[k])},\n    small: ${art(small[k])},\n  },`).join('\n')}
});
`)
    process.stdout.write(`icons-${file}.mjs: ${keys.length} icons\n`)
  }
}

// The mark of RelAI: the icon of the logo Łukasz chose, and the head with the flag for 16–24 px
function writeMark() {
  const [mark, small] = ['ikona', 'ikona-mala'].map((name) => load(name)[name])
  const art = (name, a) => `export const ${name} = Object.freeze({ width: ${a.view[0]}, height: ${a.view[1]}, paths: [\n${list(a, '  ')}\n] })\n`
  writeFileSync(join(root, 'docs/zasoby/branding/znak.mjs'), `// The mark of RelAI as vector paths (NOWY_WYGLAD E5). Data only; grafiki.mjs draws it, zbuduj.js writes logo.svg and logo-maly.svg.
// The paths are painted in order: the silhouette in ink, then the areas of each colour, larger first.
//
// Written by docs/zasoby/PANEL_RELAI/GRAFIKI/zapisz-art.mjs from ikona-zatwierdzona.webp and ikona-najmniejsza.webp beside it
// (drawn with Codex, 2026-12-25, by znak-53-zlecenie.txt and znak-27-zlecenie.txt): do not edit by hand.
${art('MARK', mark)}${art('MARK_SMALL', small)}`)
  process.stdout.write('znak.mjs: ikona, ikona-mala\n')
}

if (what === 'panel') writeIcons()
else if (what === 'znak') writeMark()
else writeBars()
