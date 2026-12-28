import { describe, expect, test } from 'claude-code/testing'
import { measured } from './costs-fixture'
import { polishOf } from './english-fixture'
import { DRAW_CHARS, DRAW_LIMIT, treeWeight } from './pane-parts'
import { P, endOf, has, isDrawingEngine, walk } from './tabs-fixture'
import { PAIRS, part, split, changedDoc, MEASURED, UNPRICED, money, full, DOCS_EN, paper, big, BIG_FILES, heardEnglish } from './english-b-fixture'

// What part B says beside its screens; the screens themselves are in english-b-screens*.test.ts.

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
