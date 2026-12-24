import { describe, expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'
import { PRICE_FILE, PRICING, serializePriceFile } from './core/pricing.mjs'
import { EN as CONTEXT } from './core/words-context.mjs'
import { EN as COSTS } from './core/words-costs.mjs'
import { EN as DOCS_WORDS } from './core/words-docs.mjs'
import { EN as DOCUMENTS } from './core/words-documents.mjs'
import { EN as LIMITS } from './core/words-limits.mjs'
import { EN as MEASURE } from './core/words-measure.mjs'
import { EN as ACT_WORDS } from './core/words-pane-acts.mjs'
import { EN as DECISION_WORDS } from './core/words-decisions.mjs'
import { EN as PRICING_WORDS } from './core/words-pricing.mjs'
import { EN as SAVINGS } from './core/words-savings.mjs'
import { breakdownOf, costsWorld, describedImage, ledger, measured, openPart, routed, saved } from './costs-fixture'
import { docsWorld, heavy } from './documents-fixture'
import type { DocsWorld } from './documents-fixture'
import { ENGLISH, POLISH, SURFACES, heardIn, polishOf } from './english-fixture'
import type { Screen, Surface } from './english-fixture'
import { DRAW_CHARS, DRAW_LIMIT, treeWeight } from './pane-parts'
import { CWD, P, endOf, has, isDrawingEngine, kids, open, walk } from './tabs-fixture'
import type { Any, Engine, Host, Ui } from './tabs-fixture'

// Part B of step 2 (USPRAWNIENIA_PANELU E7): Costs with what was saved, the limits and the price list, and Documents.
// A screen the panel gains here is added to SCREENS; one that speaks English leaves NOT_YET, which ends empty.
// The pairs of the part's own files go into PAIRS: the guard learns from their Polish sides what is a Polish word.
// The screens need worlds of their own (a ledger and a breakdown of the context; a git), so the tests run polishOf()
// over those worlds instead of guard().

const PAIRS: readonly Readonly<Record<string, string>>[] = [ACT_WORDS, CONTEXT, COSTS, DECISION_WORDS, DOCS_WORDS, DOCUMENTS, LIMITS, MEASURE, PRICING_WORDS, SAVINGS]

/** What a screen is heard on: the world it needs, and the screen itself. */
type Case = Screen & { build: (on: On) => Host }

// ---------- what presses the way ----------
const press = (...keys: string[]) => async (ui: Ui) => { for (const key of keys) await ui.press({ key }) }
const pressIf = async (ui: Ui, key: string) => { if (await has(ui, key)) await ui.press({ key }) }
const part = (id: string, ...then: string[]) => async (ui: Ui) => {
  // An engine before 2.1.353 tells the context with no ids, so the tab has no such part (costs-tab.test.ts)
  if (id === 'context' && !(await has(ui, 'fold-costs:context'))) return
  await openPart(ui, id)
  for (const key of then) await pressIf(ui, key)
}
/** "Wydane" split one way, every group of it opened. */
const split = (by: string) => async (ui: Ui) => {
  await openPart(ui, 'spent')
  await ui.press({ key: `cost-split-${by}` })
  const groups = [...walk(await ui.drawn())].filter((n) => n.type === 'Button').map((n) => String((n as { key?: string }).key ?? P(n).key)).filter((k) => k.startsWith(`cost-${by}-`))
  for (const key of groups) await ui.press({ key })
}

// A screen is reached twice, English then Polish, in one session: what the first run left open the second one finds open,
// so nothing is pressed a second time (it would close it).

/** A document's button, drawn or in words, in either language; an open one is left open. */
async function pressDoc(ui: Ui, path: string): Promise<boolean> {
  const button = [...walk(await ui.drawn())].find((n) => n.type === 'Button' && (String((n as { key?: string }).key ?? P(n).key) === `doc-${path}` || String(P(n).label ?? '').includes(`(${path})`)))
  if (!button) return false
  const isOpen = /^(Close|Zamknij): |^▾ /.test(String(P(button).label ?? kids(button).find((k) => typeof k === 'string') ?? ''))
  if (!isOpen) await ui.press({ key: String((button as { key?: string }).key ?? P(button).key) })
  return true
}
/** The documents of a group on the list: its heading is pressed unless one of them already shows. */
async function openGroup(ui: Ui, key: string, path: string) {
  const isThere = [...walk(await ui.drawn())].some((n) => n.type === 'Button' && (String((n as { key?: string }).key ?? P(n).key) === `doc-${path}` || String(P(n).label ?? '').includes(`(${path})`)))
  if (!isThere) await pressIf(ui, `fold-docs:all:${key}`)
}
const group = (key: string, path: string) => async (ui: Ui) => { await ui.press({ key: 'docs-f-all' }); await openGroup(ui, key, path) }
/** "Wszystkie", the group opened, a document of it opened, then whatever else is pressed. */
const doc = (groupKey: string, path: string, ...then: string[]) => async (ui: Ui) => {
  await group(groupKey, path)(ui)
  if (!(await pressDoc(ui, path))) throw new Error(`no document ${path}`)
  for (const key of then) await pressIf(ui, key)
}
const changedDoc = (path: string, ...then: string[]) => async (ui: Ui) => {
  if (!(await pressDoc(ui, path))) throw new Error(`no document ${path}`)
  for (const key of then) await pressIf(ui, key)
}
const folder = (...names: string[]) => async (ui: Ui) => {
  await press('docs-f-all', 'docs-l-tree')(ui)
  for (const name of names) {
    const button = [...walk(await ui.drawn())].find((n) => n.type === 'Button' && (String(P(n).label ?? '').startsWith('Open: folder ' + name + ',')
      || String(P(n).label ?? '').startsWith('Rozwiń: folder ' + name + ',') || String((n as { key?: string }).key ?? P(n).key) === `dir-${name}`))
    if (button) await ui.press({ key: String((button as { key?: string }).key ?? P(button).key) })
  }
}

// ---------- "Koszty" ----------
const MEASURED = measured({ agents: 4, stages: 3, calls: 40, models: 3 })
const BOOK = ledger(saved('a1', 64900, 267), saved('a2', 18440, 692, { mod: 'relai-input-router', action: 'notes' }), describedImage, routed('r1'), saved('a4', 600000, 300), '{"zla')
const ACTIONS = ['shrink', 'describe', 'trim', 'cut', 'notes', 'notes-memory', 'route-kept', 'route-failed', 'effort', 'research-plan', 'research-quick', 'research-relevance', 'research-merge', 'research-auto', 'research-deep-part', 'research-deep-part-failed']
const EVERY_ACTION = ledger(...ACTIONS.map((action, i) => saved(`x${i}`, 9000 + i, 100, { mod: `relai-mod-${i}`, action })))
const NEGATIVE = ledger(saved('n1', 10, 9000, { measured: true, helper: { model: 'claude-opus-5-6', in: 900_000, out: 90_000 } }))
const NO_PRICE = ledger(saved('p1', 9000, 100, { measured: true, helper: { model: 'no-such-model', in: 5, out: 5 } }), routed('r2', 'no-such-model'))
const UNPRICED = measured({ agents: 14, stages: 14, calls: 120, models: 9 })
const OLD_LIST = { [`${CWD}/docs/SETTINGS.md`]: '# SETTINGS\n\n**RelAI version:** 3.13.1\n\n| Date | Concerns | Decision |\n|---|---|---|\n| 2026-12-19 | Panel price list | 1 days |\n' }
const BROKEN = { [`${CWD}/${PRICE_FILE}`]: '{broken' }
const VERSIONS = { [`${CWD}/${PRICE_FILE}`]: serializePriceFile([], { date: '2026-12-23', source: 'strona cennika Anthropic (platform.claude.com), odczyt 2026-12-23', from: Date.UTC(2026, 11, 23), models: PRICING.models }) }

type Money = { files?: Record<string, string>, breakdown?: unknown, limits?: unknown[], cost?: unknown }
/** A state of "Koszty": the same figures in the English project and in the Polish one. */
function money(name: string, reach: ((ui: Ui) => Promise<unknown>) | undefined, o: Money & { columns?: number, english?: Record<string, string> } = {}): Case {
  const files = o.files ?? { ...MEASURED, ...BOOK }
  return {
    name: `Costs: ${name}`, tab: 'costs', ...(o.columns ? { columns: o.columns } : {}), ...(reach ? { reach: (ui: Ui) => reach(ui) } : {}),
    english: { ...ENGLISH, ...files, ...o.english }, polish: { ...POLISH, ...files },
    build: (on) => costsWorld(on, {}, { ...(o.breakdown ? { breakdown: o.breakdown } : {}), ...('cost' in o ? { cost: o.cost } : {}), ...(o.limits ? { limits: o.limits } : {}) } as never),
  }
}

const full = { breakdown: breakdownOf() }
const COST_CASES: Case[] = [
  money('as it opens', undefined, full),
  money('the narrowest pane', undefined, { ...full, columns: 31 }),
  ...['stages', 'models', 'agents', 'parts', 'turns'].map((by) => money(`spent by ${by}`, split(by), full)),
  money('a long chart of calls', split('turns'), { files: measured({ agents: 4, stages: 3, calls: 400, models: 3 }) }),
  money('models without a price', split('models'), { files: UNPRICED, ...full }),
  money('stages without a price', split('stages'), { files: measured({ agents: 1, stages: 1, calls: 4, models: 1 }), english: {} }),
  money('what was saved', part('saved'), full),
  money('saved today', part('saved', 'sv-f-today')),
  money('saved in all', part('saved', 'sv-f-all')),
  money('every action of every mod', part('saved', 'sv-f-all'), { files: EVERY_ACTION }),
  money('a balance below zero', part('saved', 'sv-f-all'), { files: NEGATIVE }),
  money('savings without a price', part('saved', 'sv-f-all'), { files: NO_PRICE }),
  money('an empty ledger', part('saved'), { files: {} }),
  money('a range with nothing', part('saved', 'sv-f-chat'), { files: ledger(saved('o1', 10, 1, { session: 'another' })) }),
  money('the limits', part('limits'), full),
  money('a limit past its warning', part('limits'), { limits: [{ kind: 'five_hour', percentUsed: 97, resetsAt: '2026-12-24T15:00:00.000Z' }, { kind: 'seven_day', percentUsed: 99 }] }),
  money('limits nobody reported', part('limits'), { limits: [] }),
  money('the context', part('context'), full),
  money('the price list', part('pricing'), full),
  money('a price list that wants attention', part('pricing'), { files: UNPRICED, english: OLD_LIST }),
  money('a broken price file', part('pricing'), { files: { ...MEASURED, ...BROKEN } }),
  money('saved versions of the list', part('pricing'), { files: { ...MEASURED, ...VERSIONS } }),
  money('the price list card', part('pricing', 'pr-update'), { files: UNPRICED }),
  money('the price list card refused', part('pricing', 'pr-update', 'confirm-no'), { files: UNPRICED }),
  money('the price list card taken', part('pricing', 'pr-update', 'confirm-yes'), { files: UNPRICED }),
  money('nothing measured, no cost', undefined, { files: {}, cost: null, limits: [] }),
  money('only the figure of Claude Code', part('spent'), { files: {} }),
]

// ---------- "Dokumenty" ----------
// git's answer in words of no language but English; both projects get the same
const EN_DIFF = ['diff --git a/docs/STATE.md b/docs/STATE.md', '--- a/docs/STATE.md', '+++ b/docs/STATE.md', '@@ -1,3 +1,3 @@', ' # STATE', '-State: E5', '+State: E6', ''].join('\n')
const LONG_DIFF = ['@@ -1,90 +1,90 @@', ...Array.from({ length: 90 }, (_, i) => `${i % 3 === 0 ? '+' : i % 3 === 1 ? '-' : ' '}line ${i} ${'y'.repeat(i === 1 ? 900 : 5)}`)].join('\n')

// The documents beside the project's own, under the same paths in both: a way pressed in one is there in the other
const SHELF: Record<string, string> = {
  [`${CWD}/AGENTS.md`]: '# AGENTS\n',
  [`${CWD}/docs/STATE.md`]: '# STATE\n\n## Where we are\n\nE6 under way.\n',
  [`${CWD}/docs/JOURNAL.md`]: Array.from({ length: 1500 }, (_, i) => `### 2026-10-01 — entry ${i}\n\nText of the entry.\n`).join('\n'),
  [`${CWD}/docs/LESSONS.md`]: '# LESSONS\n\n1. a rule\n',
  [`${CWD}/docs/plany/PANEL_X/PLAN.html`]: '<html>plan</html>',
  [`${CWD}/docs/plany/OTHER/STATUS.md`]: '# STATUS of another plan\n',
  [`${CWD}/docs/archive/plany/OLD/STATUS.md`]: '# STATUS from the archive\n',
  [`${CWD}/docs/zasoby/report.pdf`]: '%PDF-1.7',
  [`${CWD}/docs/notes/empty.txt`]: '   \n',
  // What git says stands here too: the guard takes the words of the files for English ones
  [`${CWD}/docs/notes/diff.txt`]: `${EN_DIFF}\n${LONG_DIFF}`,
  [`${CWD}/docs/notes/wide.json`]: `{"a":"${'x'.repeat(900)}"}`,
}
const DOCS_EN: Record<string, string> = { ...ENGLISH, ...SHELF }
const POLISH_DOCS: Record<string, string> = { ...POLISH, ...SHELF }
const COUNTS = '12\t3\tdocs/STATE.md\n94\t2\tdocs/JOURNAL.md\n0\t0\tdocs/LESSONS.md\n'
/** The docs fixture keeps its files in one object the world reads: a new project goes into it, not instead of it. */
function swappable(h: DocsWorld): Host {
  const disk = h.disk
  return new Proxy(h, { set: (target, key, value) => {
    if (key !== 'disk') return Reflect.set(target, key, value)
    for (const path of Object.keys(disk)) delete disk[path]
    Object.assign(disk, value)
    return true
  } })
}
function paper(name: string, reach: ((ui: Ui) => Promise<unknown>) | undefined, o: Partial<DocsWorld> & { columns?: number, english?: Record<string, string>, polish?: Record<string, string> } = {}): Case {
  const { columns, english, polish, ...given } = o
  return {
    name: `Documents: ${name}`, tab: 'docs', ...(columns ? { columns } : {}), ...(reach ? { reach: (ui: Ui) => reach(ui) } : {}),
    english: english ?? DOCS_EN, polish: polish ?? POLISH_DOCS,
    build: (on) => swappable(docsWorld(on, {}, { numstat: () => COUNTS, untracked: 'docs/zasoby/report.pdf\n', diff: EN_DIFF, ...given } as never)),
  }
}

// The heaviest project: without the two files of tabs-fixture.ts that would make it a Polish one again, and with its
// long names in letters with no Polish mark, which the guard would take for words of the panel
const heaviest = heavy()
const PLAIN: Readonly<Record<string, string>> = { 'Ą': 'A', 'Ć': 'C', 'Ę': 'E', 'Ł': 'L', 'Ń': 'N', 'Ó': 'O', 'Ś': 'S', 'Ź': 'Z', 'Ż': 'Z', 'ł': 'l', 'ó': 'o', 'ś': 's', 'ż': 'z', 'ą': 'a', 'ę': 'e', 'ć': 'c', 'ń': 'n', 'ź': 'z' }
const plainName = (path: string) => path.replace(/[ĄĆĘŁŃÓŚŹŻąćęłńóśźż]/g, (c) => PLAIN[c] ?? c).replaceAll('Zasob numer', 'item').replaceAll('(kopia robocza)', '(working copy)').replaceAll('wersja', 'version')
  .replaceAll('PLAN_O_DLUGIEJ_NAZWIE', 'A_PLAN_WITH_A_LONG_NAME').replaceAll('PROMPT_ETAP', 'PROMPT_STAGE')
const big = { files: heaviest.files, numstat: plainName(heaviest.numstat) }
const BIG_FILES = Object.fromEntries(Object.entries(big.files).filter(([path]) => /\/docs\/(archiwum|zasoby|fixy|DZIENNIK)/.test(path)).map(([path, text]) => [plainName(path), text]))
const DOC_CASES: Case[] = [
  paper('the changed ones', undefined),
  paper('the narrowest pane', undefined, { columns: 31 }),
  paper('all of them', press('docs-f-all')),
  ...([['knowledge', 'docs/LESSONS.md'], ['plan', 'docs/plany/PANEL_X/PLAN.html'], ['other', 'docs/notes/empty.txt'], ['plans', 'docs/plany/OTHER/STATUS.md'],
    ['resources', 'docs/zasoby/report.pdf'], ['archive', 'docs/archive/plany/OLD/STATUS.md']] as const).map(([key, path]) => paper(`the group ${key}`, group(key, path))),
  paper('the changes by folders', press('docs-l-tree')),
  paper('all by folders', folder('docs')),
  paper('a folder inside a folder', folder('docs', 'docs/notes'), { columns: 31 }),
  paper('the changes of a document', changedDoc('docs/STATE.md')),
  paper('a long diff and its next page', changedDoc('docs/STATE.md', 'dw-more'), { diff: LONG_DIFF }),
  paper('a document drawn', changedDoc('docs/STATE.md', 'dw-preview-btn')),
  paper('the journal in parts', doc('knowledge', 'docs/JOURNAL.md', 'dw-preview-btn', 'dw-more')),
  paper('a changed file with no lines', doc('knowledge', 'docs/LESSONS.md')),
  paper('a page as its source', doc('plan', 'docs/plany/PANEL_X/PLAN.html')),
  paper('a binary file', doc('resources', 'docs/zasoby/report.pdf')),
  paper('a binary file, its changes', doc('resources', 'docs/zasoby/report.pdf', 'dw-diff-btn')),
  paper('an empty file', doc('other', 'docs/notes/empty.txt')),
  paper('a file without changes', doc('other', 'docs/notes/wide.json', 'dw-diff-btn')),
  paper('no commit yet', undefined, { gitError: 'fatal: bad object HEAD' }),
  paper('git that does not answer', undefined, { gitError: 'not a repository', columns: 31 }),
  paper('some counts missing', undefined, { gitError: 'fatal: broken', failing: 'ls-files' }),
  paper('nothing changed', press('docs-f-changed'), { numstat: () => '', untracked: '' } as never),
  paper('the heaviest project', press('docs-next'), { numstat: () => big.numstat, english: { ...DOCS_EN, ...BIG_FILES }, polish: { ...POLISH_DOCS, ...BIG_FILES } } as never),
]

const SCREENS: Case[] = [...COST_CASES, ...DOC_CASES]
const NOT_YET: readonly string[] = []

/**
 * Not words of the panel: a folder by its name on disk ("plany/", "zasoby/"), a tool's name (Bash), a unit both
 * languages write alike (KB), git's own words under the panel's sentence, and the test engine's reason when no page
 * can be fetched ("no implementation…").
 */
const isName = (found: string) => /^(plany|zasoby) ← .*(\bplany\b|\bzasoby\b)/.test(found) || /^(bash|kb|implementation) ← /.test(found) || /^(fatal|repository|broken|bad|object) ← .*(fatal:|not a repository)/.test(found)
/** "38%" and "12.4 KB": the figures of an English project (fmt.ts and lang.mjs say them, no word to catch). */
const POLISH_FIGURE = /\d %|\d,\d+ ?KB|\d \d{3} tok/

async function heardEnglish($: Engine, host: Host, s: Case, surface: Surface) {
  host.disk = { ...s.english! }
  const ui = await open($, s.columns ?? 100, surface)
  await ui.press({ key: `tab-${s.tab}` })
  await s.reach?.(ui, host, $)
  const tree: Any = await ui.drawn()
  return { ui, tree, said: heardIn(tree) }
}

describe('Costs and Documents', () => {
  for (const s of SCREENS) {
    if (NOT_YET.includes(s.name)) continue
    for (const surface of SURFACES) test(`${s.name} (${surface}): no Polish word in an English project`, async ($, on) => {
      const found = await polishOf($, s.build(on), s, surface, PAIRS)
      expect(found.filter((f) => !isName(f))).toEqual([])
    })
    test(`${s.name}: figures written the English way`, async ($, on) => {
      const { said } = await heardEnglish($, s.build(on), s, 'desktop')
      expect(said.map((h) => h.text).filter((t) => POLISH_FIGURE.test(t) && !/y{5}|x{5}/.test(t))).toEqual([])
    })
  }
})

describe('the guard of the part', () => {
  // heardIn() reads letters drawn as shapes; the chart and the ruler write with <text>
  for (const s of [money('the chart of calls', split('turns'), full), money('the ruler of a limit', part('limits'), full)]) test(`${s.name}: words inside <text> are English too`, async ($, on) => {
    const { tree } = await heardEnglish($, s.build(on), s, 'desktop')
    const written = [...walk(tree)].filter((n) => n.type === 'Svg').flatMap((n) => [...String(P(n).source ?? '').matchAll(/<text\b[^>]*>([^<]*)</g)].map((m) => m[1] ?? ''))
    expect(written.filter((w) => /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]|\b(ostrzeżenie|nowy|odpowiedzi|zapis|wywołań|tydzień|brak)\b| pami|\d %/.test(w))).toEqual([])
  })

  test('the context stands on the tab of an engine that tells it', async ($, on) => {
    const s = money('', undefined, full)
    const { ui } = await heardEnglish($, s.build(on), s, 'desktop')
    expect(await has(ui, 'fold-costs:context')).toBe(await isDrawingEngine($))
  })

  test('a planted Polish word is caught on a screen of the part', async ($, on) => {
    const s = money('', undefined, { files: MEASURED })
    const polishStage = { ...s, english: { ...s.english, ...measured({ agents: 1, stages: 1, calls: 4, models: 1, plan: 'Koszty' }) } }
    const found = await polishOf($, s.build(on), polishStage, 'desktop', PAIRS)
    expect(found.join('\n')).toMatch(/koszty/)
  })

  test('a model with no price says so in English, with no zero', async ($, on) => {
    const s = money('', split('models'), { files: UNPRICED })
    const { said } = await heardEnglish($, s.build(on), s, 'terminal')
    const all = said.map((h) => h.text).join('\n')
    expect(all).toContain('no price for')
    expect(all).not.toContain('brak')
  })
})

describe('the English words fit where the Polish ones did', () => {
  for (const s of [money('31: opened', undefined, full), money('31: saved', part('saved')), money('31: price card', part('pricing', 'pr-update'), { files: UNPRICED }),
    paper('31: changed', undefined), paper('31: a window', changedDoc('docs/STATE.md')), paper('31: heavy', undefined, { numstat: () => big.numstat, english: { ...DOCS_EN, ...BIG_FILES } } as never)]) {
    test(`${s.name}`, async ($, on) => {
      const host = s.build(on)
      const { ui, tree } = await heardEnglish($, host, { ...s, columns: 31 }, 'desktop')
      if (!(await isDrawingEngine($))) return
      expect(treeWeight(tree)).toBeLessThanOrEqual(DRAW_LIMIT)
      expect(JSON.stringify(tree).length).toBeLessThanOrEqual(DRAW_CHARS)
      const sizes = [...walk(tree)].filter((n) => n.type === 'Svg').map((n) => String(P(n).source ?? '').length)
      expect(Math.max(0, ...sizes)).toBeLessThan(131_072)
      expect(sizes.reduce((sum, n) => sum + n, 0)).toBeLessThanOrEqual(DRAW_CHARS)
      if (await has(ui, 'confirm-yes')) expect(endOf(tree, 'confirm-yes', 31 * 7.5) ?? Infinity).toBeLessThanOrEqual(480)
    })
  }
})
