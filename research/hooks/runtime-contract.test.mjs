import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

test('research is registered as a complete runtime, not only pure workflow helpers', () => {
  for (const file of ['../.claude-plugin/plugin.json', './hooks.json', './register.tsx', './ledger.ts', '../types/index.d.ts']) {
    assert.ok(fs.existsSync(new URL(file, import.meta.url)), `Missing research runtime: ${file}`)
  }
  const manifest = JSON.parse(fs.readFileSync(new URL('../.claude-plugin/plugin.json', import.meta.url)))
  assert.equal(manifest.name, 'relai-research')
  // the version is read, not pinned (POPRAWKI_MODOW Aneks A): a release bumps it with the marketplace entry
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/)
  const market = JSON.parse(fs.readFileSync(new URL('../../.claude-plugin/marketplace.json', import.meta.url)))
  assert.equal(market.plugins.find((p) => p.name === 'relai-research')?.version, manifest.version)
  assert.deepEqual(JSON.parse(fs.readFileSync(new URL('./hooks.json', import.meta.url))).modules, ['./register.tsx'])
})
