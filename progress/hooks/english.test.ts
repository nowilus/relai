import { expect, test } from 'claude-code/testing'
import { lexicon, polishIn } from './core/polish.mjs'
import { EN as AGENT_PANE } from './core/words-agent-pane.mjs'
import { EN as AGENTS } from './core/words-agents.mjs'
import { EN as DRAW } from './core/words-draw.mjs'
import { EN as HEADINGS } from './core/words-headings.mjs'
import { EN as MASCOTS } from './core/words-mascots.mjs'
import { CALLS, SCREENS, SURFACES, call, figuresOf, see, spawn, world, type Screen } from './english-fixture'

// The guard of relai-progress in an English project (USPRAWNIENIA_PANELU E7): every state of its pane and bar, on every
// surface, says no Polish word. A screen is opened in the English project and then in the Polish one, which teaches the
// words only Polish says.

const PAIRS: readonly Readonly<Record<string, string>>[] = [AGENT_PANE, AGENTS, DRAW, HEADINGS, MASCOTS]
// The data of the screens (tasks, files, commands, models) is English in both projects, so none of it is a Polish word
const DATA = ['claude', 'code', 'opus', 'sonnet', 'haiku', 'relai', 'agents', 'panel', 'box', 'model', 'status', 'md', 'skill', 'docs', 'proj', 'json', 'api', 'mcp', 'shop list items', 'state unavailable', 'engine',
  // Written the same way in both languages: two roles, and the first letter of "Penguin" past the drawn figures
  'worker tester p',
  'Explore code-reviewer security-reviewer tdd-guide general-purpose architect writer manager developer claude',
  'Probe the cart', 'Review the diff', 'Audit the login', 'Write the tests', 'Do the rest', 'Task number', 'claude-unknown', 'src', ...CALLS.flatMap(([tool, args]) => [tool, ...Object.values(args).map(String)])]
// A screen waits here only for words of another part of step 2. parsePriceFile (core/panel/pricing.mjs, part B) says
// what is wrong with a price list in Polish until part B gives it its English words
const NOT_YET: readonly string[] = ['pane, a price list of the wrong shape']
// Shorter English titles leave this bar room for one more figure, so it says more than the Polish one
const ROOMIER: readonly string[] = ['bar, open, many']

const LIMIT_SVG = 131_072

async function polishOf($: Parameters<typeof see>[0], w: ReturnType<typeof world>, s: Screen, surface: (typeof SURFACES)[number]) {
  // English first: the mod then holds nothing the Polish project said
  const english = await see($, w, s, surface, 'en')
  const polish = await see($, w, s, surface, 'pl')
  const known = lexicon([...PAIRS.flatMap((x) => Object.keys(x)), ...polish.heard.map((h) => h.text)], [...PAIRS.flatMap((x) => Object.values(x)), ...DATA])
  return { english, polish, found: english.heard.flatMap((h) => polishIn(h.text, known).map((word) => `${word} ← ${h.where}: ${h.text.slice(0, 120)}`)) }
}

for (const name of NOT_YET) if (!SCREENS.some((s) => s.name === name)) throw new Error(`no screen is called ${name}`)

for (const s of SCREENS) {
  if (NOT_YET.includes(s.name)) {
    test(`${s.name}: waits for the English words of another part`, async ($, on) => {
      const w = world(on)
      let count = 0
      for (const surface of SURFACES) count += (await polishOf($, w, s, surface)).found.length
      if (!count) throw new Error(`"${s.name}" speaks English now: take it off the list`)
    })
    continue
  }
  for (const surface of SURFACES) test(`${s.name} (${surface}): no Polish word in an English project`, async ($, on) => {
    const { english, polish, found } = await polishOf($, world(on), s, surface)
    expect(english.heard.length).toBeGreaterThan(0) // an empty screen says no Polish word either
    expect(found).toEqual([])
    if (!ROOMIER.includes(s.name)) expect(figuresOf(english.heard)).toEqual(figuresOf(polish.heard)) // a figure changed, lost or in another's place
    const drawings = [...english.tree.matchAll(/"source":"((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`).length as number)
    expect(Math.max(0, ...drawings)).toBeLessThan(LIMIT_SVG)
  })
}

test('the guard does see a Polish word: a planted one on the pane and on the bar', async ($, on) => {
  const planted: Screen[] = [
    { name: 'planted pane', at: 'pane', build: async ($) => { await spawn($, 'one', 'Explore', 'Sprawdź koszt') } },
    { name: 'planted bar', at: 'bar', press: ['agents-toggle'], build: async ($) => { await spawn($, 'one', 'Explore', 'Probe the cart'); await call($, 'one', 'Bash', { description: 'Przelicz koszt' }) } },
  ]
  const w = world(on)
  for (const s of planted) for (const surface of ['desktop', 'terminal'] as const) {
    const seen = await see($, w, s, surface, 'en')
    const known = lexicon(PAIRS.flatMap((x) => Object.keys(x)), PAIRS.flatMap((x) => Object.values(x)))
    expect([s.name, surface, seen.heard.flatMap((h) => polishIn(h.text, known)).includes('koszt')]).toEqual([s.name, surface, true])
  }
})
