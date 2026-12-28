// relai-wzor-sceny: the heaviest data a scene is measured on: 16 stages, 12 agents, 40 changed documents. Made up, said so
// on the pane.
import { shelf } from './core/documents.mjs'
import type { Model } from './view'

const PLACES = ['docs', 'docs/plany/NAJDLUZSZA_NAZWA_PLANU', 'docs/zasoby', 'docs/archiwum/plany', 'docs/plany/INNY']
const ROLES = ['developer', 'reviewer', 'tester', 'writer', 'analyst', 'architect', 'auditor', 'worker', 'developer', 'tester', 'writer', 'analyst']

export function files(now: number): ReturnType<typeof shelf> & { gitError: string } {
  const list = Array.from({ length: 240 }, (_, i) => ({ path: `${PLACES[i % PLACES.length]}/BARDZO_DLUGA_NAZWA_DOKUMENTU_${i + 1}.md`, bytes: 4_000 + i * 311, mtimeMs: now - i * 3_600_000 }))
  const hot = list.slice(0, 40).map((f) => f.path.toLowerCase())
  return {
    ...shelf(list, { planDir: PLACES[1] ?? null, changed: hot.slice(0, 6), counts: new Map(hot.map((p, i) => [p, { added: 1200 + i, removed: 340 + i }])), untracked: new Set(list.slice(40, 44).map((f) => f.path.toLowerCase())) }),
    gitError: '',
  }
}

export function worstOf(m: Model): Model {
  const list = Array.from({ length: 16 }, (_, i) => ({ id: `E${i + 1}`, name: 'Bardzo długa nazwa etapu, która nie mieści się w jednej linii', status: i < 8 ? 'ZREALIZOWANY' : i === 8 ? 'W TOKU' : 'OCZEKUJE' }))
  const plan = { kind: 'ok' as const, plan: 'NAJDLUZSZA_NAZWA_PLANU', statusPath: '', planStatus: 'ZAAKCEPTOWANY', stage: list[8]!, stages: 16, closed: 8, list }
  return {
    ...m, isWorking: true, project: { name: 'BardzoDlugaNazwaFolderuProjektu', branch: 'feature/bardzo-dluga-nazwa-galezi' },
    agents: ROLES.map((role, hue) => ({ role, hue })),
    now: { ...m.now, plan },
    meters: { costUsd: 1248.2, five: 94, week: 78, fiveResets: '23:59', cacheLeft: 4, cacheTtlMin: 60 },
  }
}
