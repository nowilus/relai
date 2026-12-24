import { expect, test } from 'claude-code/testing'
import { RESUME_CONSENT, SAVE_CONSENT, SAVE_DONE } from './handoff'
import { lexicon, polishIn } from './relai/polish.mjs'
import { EN as DRAW } from './relai/words-draw.mjs'
import { EN as LOGIC } from './relai/words-keeper-logic.mjs'
import { EN as KEEPER } from './relai/words-keeper.mjs'
import { SCREENS, SURFACES, figuresOf, run, see, start, turn, world, type Screen } from './english-fixture'

// The guard of relai-cache-keeper in an English project (USPRAWNIENIA_PANELU E7): every state of its bar, its cards,
// toasts, command replies, command descriptions and the prompts it sends say no Polish word. A screen is opened in the
// English project and then in the Polish one, which teaches the words only Polish says.

const PAIRS: readonly Readonly<Record<string, string>>[] = [KEEPER, LOGIC, DRAW]
// The data of the screens, and what both languages write the same way
const DATA = ['claude', 'code', 'opus', 'cache', 'relai', 'plan', 'ping', 'guard', 'status', 'proj', 'md', 'docs', 'state', 'src', 'clear', 'go on', 'abc', 'zz', 'nothing',
  'summary', 'closed', 'resume', 'vetoed', 'auto', 'compact', 'compaction', 'handoff', 'skill', 'limit', 'checkpoint', 'core', 'keeper', 'pl', 'engine', 'plugin', 'implementation']
// A screen waits here only for words of another part of step 2. parsePriceFile (core/panel/pricing.mjs, part B) says
// what is wrong with a price list in Polish until part B gives it its English words
const NOT_YET: readonly string[] = ['a price list of the wrong shape']

// What a prompt carries in Polish on purpose: a program or a skill reads it letter by letter (handoff.ts). The guard
// takes these out, and nothing else
const MACHINE = [SAVE_CONSENT, RESUME_CONSENT, SAVE_DONE]
const MACHINE_LINE = /^(?:kontynuujemy pracę — plik wznowienia: |Plik wznowienia: )\S+$/ // pl:read
const withoutMachineLines = (text: string) => MACHINE.reduce((t, m) => t.split(m).join(''), text).split('\n').filter((l) => !MACHINE_LINE.test(l)).join('\n')

const LIMIT_SVG = 131_072

async function polishOf($: Parameters<typeof see>[0], w: ReturnType<typeof world>, s: Screen, surface: (typeof SURFACES)[number]) {
  // English first: the mod then holds nothing the Polish project said
  const english = await see($, w, s, surface, 'en')
  const polish = await see($, w, s, surface, 'pl')
  const known = lexicon([...PAIRS.flatMap((x) => Object.keys(x)), ...polish.heard.map((h) => h.text)], [...PAIRS.flatMap((x) => Object.values(x)), ...DATA])
  const found = english.heard.flatMap((h) => polishIn(h.where === 'sent' ? withoutMachineLines(h.text) : h.text, known).map((word) => `${word} ← ${h.where}: ${h.text.slice(0, 160)}`))
  return { english, polish, found }
}

for (const name of NOT_YET) if (!SCREENS.some((s) => s.name === name)) throw new Error(`no screen is called ${name}`)

for (const s of SCREENS) {
  if (NOT_YET.includes(s.name)) {
    test(`${s.name}: waits for the English words of another part`, async ($, on) => {
      if (!(await polishOf($, world(on), s, 'desktop')).found.length) throw new Error(`"${s.name}" speaks English now: take it off the list`)
    })
    continue
  }
  for (const surface of s.noBar ? (['desktop'] as const) : SURFACES) test(`${s.name} (${surface}): no Polish word in an English project`, async ($, on) => {
    const { english, polish, found } = await polishOf($, world(on), s, surface)
    expect(english.heard.length).toBeGreaterThan(0) // an empty screen says no Polish word either
    expect(found).toEqual([])
    expect(figuresOf(english.heard)).toEqual(figuresOf(polish.heard)) // a figure changed, lost or in another's place
    const drawings = [...english.tree.matchAll(/"source":"((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`).length as number)
    expect(Math.max(0, ...drawings)).toBeLessThan(LIMIT_SVG)
  })
}

test('the guard does see a Polish word: one planted in a reply and one in a prompt beside a machine line', async ($, on) => {
  const w = world(on)
  const planted: Screen = { name: 'planted', noBar: true, build: async ($, w) => {
    w.limits = []
    await start($)
    await turn($, w)
    await run($, w, 'relai-cache-keeper', 'tydzień')
    w.sent.push(`${SAVE_CONSENT}\nPlik wznowienia: .claude/x.md\nPrzelicz koszt teraz`)
  } }
  const seen = await see($, w, planted, 'desktop', 'en')
  const known = lexicon(PAIRS.flatMap((x) => Object.keys(x)), PAIRS.flatMap((x) => Object.values(x)))
  const found = seen.heard.flatMap((h) => polishIn(h.where === 'sent' ? withoutMachineLines(h.text) : h.text, known))
  expect(found).toContain('tydzień')
  expect(found).toContain('koszt')
  // The machine lines of the same prompt are let through
  expect(found).not.toContain('wznowienia')
  expect(found).not.toContain('commit')
  expect(found).not.toContain('Zgoda')
})
