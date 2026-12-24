import { describe, expect, test } from 'claude-code/testing'
import type { Item } from './core/progress.mjs'
import { MOD_FORMS } from './core/commands.mjs'
import { keeperNow, keeperOptions } from './keeper-now'
import { AT_REST, awake, joined, left, working } from './live'
import { nearestLimit, resetWords } from './now-figures'
import { foldsWith, openGroupOf } from './pane-commands'
import { nowWords } from './pane-now'
import { TABS, tabOf, tabRows } from './pane-parts'

// What "Teraz" and "Komendy" reckon before they draw (USPRAWNIENIA_PANELU E5); the drawn tabs are in now-tab.test.ts

const item = (name: string, status: Item['status']): Item => ({ id: name, label: name, name, status })

test('the words of the stage card name one item: in progress, else the next, else all ticked', () => {
  expect(nowWords([item('a', 'done'), item('Sonda', 'running'), item('b', 'pending')])).toBe('w toku: Sonda')
  expect(nowWords([item('a', 'done'), item('b', 'pending')])).toBe('następny: b')
  expect(nowWords([item('a', 'done')])).toBe('wszystkie punkty odhaczone')
})

describe('who works now (live.ts)', () => {
  const MIN = 60_000

  test('an agent joins once, keeps its colour and leaves; nothing changed gives the same object', () => {
    const one = joined(AT_REST, 'a', 0, { type: 'relai:relai-tester' })
    const two = joined(one, 'b', 0)
    expect(two.agents.map((x) => x.role)).toEqual(['tester', 'worker'])
    expect(new Set(two.agents.map((x) => x.hue)).size).toBe(2)
    expect(joined(two, 'a', MIN)).toBe(two)
    expect(left(two, 'nikt')).toBe(two)
    expect(working(two, false)).toBe(two)
    expect(left(two, 'a').agents.map((x) => x.id)).toEqual(['b'])
  })

  test('a step seen before the start: the start still gives the agent its role', () => {
    const met = joined(AT_REST, 'a', 0)
    expect(joined(met, 'a', 1, { type: 'relai:relai-reviewer' }).agents[0]!.role).toBe('reviewer')
  })

  test('an agent stopped from outside leaves the picture after 20 minutes; one at work stays', () => {
    const two = joined(joined(AT_REST, 'cichy', 0), 'czynny', 0)
    const later = joined(two, 'czynny', 15 * MIN)
    expect(awake(later, 19 * MIN)).toBe(later)
    expect(awake(later, 21 * MIN).agents.map((x) => x.id)).toEqual(['czynny'])
  })
})

describe('the plan limits', () => {
  const at = (h: number, m: number, day = 24) => new Date(2026, 11, day, h, m).getTime()
  const limit = (kind: string, percentUsed: number, resetsAt?: string) => ({ kind, percentUsed, ...(resetsAt ? { resetsAt } : {}) }) as never

  test('the nearest is the one with the least left; none reported, none shown', () => {
    const noon = at(12, 0)
    expect(nearestLimit([], noon)).toBeNull()
    const near = nearestLimit([limit('five_hour', 40), limit('seven_day', 82, new Date(at(10, 0, 28)).toISOString())], noon)
    expect(near).toEqual({ name: 'Limit tygodnia', left: 18, resetsAt: at(10, 0, 28) })
    // Its hour passed in the night: the old 98 % is nobody's figure any more
    expect(nearestLimit([limit('five_hour', 98, new Date(at(11, 0)).toISOString())], noon)).toBeNull()
  })

  test('the reset in words: the hour today, the day later on, nothing when passed or unknown', () => {
    expect(resetWords(at(15, 5), at(12, 0))).toBe('odnowi się o 15:05')
    expect(resetWords(at(10, 0, 28), at(12, 0))).toBe('odnowi się 28.12 o 10:00')
    expect([resetWords(at(11, 0), at(12, 0)), resetWords(null, at(12, 0))]).toEqual(['', ''])
  })
})

describe('the tabs', () => {
  test('one row where every word fits, two rows of whole words below; no tab is lost', () => {
    const tabs = TABS.map(([, words]) => ({ words }))
    const counts = (columns: number) => tabRows(Math.floor(columns * 7.5), tabs).map((r) => r.length)
    expect(counts(31)).toEqual([3, 3])
    expect(counts(94)).toEqual([6])
  })

  test('a value kept by an older panel opens the same place, an unknown one the first tab', () => {
    expect(['commands', 'costs', 'savings', 'sheet', 'phrases', 'nieznana', ''].map(tabOf)).toEqual(['commands', 'costs', 'costs', 'help', 'help', 'now', 'now'])
  })

  test('the group open in "Komendy": the first by default, one at a time, none after closing; old folds say nothing', () => {
    expect(openGroupOf({ 'commands:mods': true, 'commands:form-on-top': true })).toBe('work')
    expect(openGroupOf(foldsWith('mods'))).toBe('mods')
    expect(Object.values(foldsWith('mods')).filter(Boolean)).toHaveLength(1)
    expect(openGroupOf(foldsWith(''))).toBe('')
  })
})

describe('the cache keeper\'s settings as they stand (U22)', () => {
  const rows = [
    { key: 'relai-cache-keeper.ttlMin', value: 60 }, { key: 'relai-cache-keeper.guard', value: false }, { key: 'relai-cache-keeper.bigTokens', value: 150_000 },
    { key: 'relai-cache-keeper.warnMin', value: '10,3' }, { key: 'inny-plugin.token', value: 'tajne' },
  ]
  const limits = { five: { value: 95, source: 'global' }, week: { value: 99, source: 'global' } } as never

  test('only the keeper\'s own rows are taken from the config', () => {
    expect(Object.keys(keeperOptions(rows)).sort()).toEqual(['bigTokens', 'guard', 'ttlMin', 'warnMin'])
    expect(JSON.stringify(keeperOptions(rows))).not.toContain('tajne')
  })

  test('every setting that takes a value says what it is now; one that cannot be read says nothing', () => {
    const o = { ...keeperOptions(rows), alerts: true, paybackTurns: 3 }
    expect(keeperNow('ttl', o, limits)).toBe('60 minut')
    expect(keeperNow('ttl', { ttlMin: 0 }, limits)).toBe('mod mierzy sam')
    expect(keeperNow('straznik', o, limits)).toBe('wyłączone')
    expect(keeperNow('progi', o, limits)).toBe('10 i 3 min')
    expect(keeperNow('limit-warn', o, limits)).toContain('95 %')
    expect(keeperNow('limit-warn-week', o, null)).toBe('')
    expect(keeperNow('prog', {}, limits)).toBe('')
    // Every choice of the form but the plain status is known to it
    const field = MOD_FORMS.find((f) => f.command === 'relai-cache-keeper')!.fields.find((f) => f.key === 'setting')!
    const settings = (field.kind === 'choice' ? field.options : []).map((x) => x.value).filter(Boolean)
    expect(settings.length).toBeGreaterThan(5)
    expect(settings.filter((s) => keeperNow(s, o, limits) === '')).toEqual([])
  })
})
