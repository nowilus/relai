import { describe, expect, test } from 'claude-code/testing'
import { REPORT_KEPT, isOwnReport, searchShape, toolText, withDeadline } from './runtime'
import { scanText } from './core/secret-scan.mjs'
const QUOTED = `${['DB', 'PASSWORD'].join('_')}="${['R7m', 'K2p', 'Q9w', 'Z4a'].join('')}"`
describe('research agent boundaries', () => {
  test('reader error envelopes and unsuccessful HTTP never become page text, including mirror text', () => {
    const page = 'Acme release 42. '.repeat(20)
    expect(toolText({ result: { code: 200, result: page }, text: 'mirror' })).toBe(page)
    for (const error of [
      { isError: true, result: page, text: page },
      { result: { isError: true, content: [{ type: 'text', text: page }] }, text: page },
      { result: { code: 503, result: page }, text: page },
      { status: 404, result: page, text: page },
      { result: { statusCode: 429, text: page }, text: page },
    ]) expect(toolText(error)).toBe('')
  })
  test('only the mod reader type report is kept from the main chat (POMIAR_E10 row 23)', () => {
    const reader = 'relai-research:reader'
    expect(isOwnReport({ subagentType: reader }, reader)).toBe(true)
    for (const type of ['Explore', 'general-purpose', 'relai-browser:describer', 'reader', '']) expect(isOwnReport({ subagentType: type }, reader)).toBe(false)
    expect(isOwnReport({ subagentType: reader }, null)).toBe(false)
    expect(isOwnReport({}, reader)).toBe(false)
  })
  test('the consumed reason carries no report text', () => {
    expect(!!scanText(QUOTED)).toBe(true)
    expect(REPORT_KEPT.includes('relai-research')).toBe(true)
    expect(!!scanText(REPORT_KEPT)).toBe(false)
  })
  test('search deadline rejects late result and cancels a completed timer', async () => {
    let fire!: () => void, cancelled = 0, duration = 0
    const clock = { after: (ms: number, fn: () => void) => { duration = ms; fire = fn; return { cancel: () => { cancelled++ } } } }
    expect(await withDeadline(clock, 90000, async () => 'search result')).toBe('search result')
    expect(cancelled).toBe(1); expect(duration).toBe(90000)
    const pending = withDeadline(clock, 90000, () => new Promise<string>(() => {}))
    fire()
    let reason = ''
    try { await pending } catch (err) { reason = String(err) }
    expect(reason.includes('deadline exceeded')).toBe(true)
    expect(cancelled).toBe(2)
  })
  test('canonical commentary shape leaves every link and other property untouched', () => {
    const original = { commentary: 'old', links: [{ url: 'https://example.org' }], query: 'Acme' }
    const shape = searchShape(original)!
    expect(shape.replace('notes')).toEqual({ ...original, commentary: 'notes' })
  })
})
