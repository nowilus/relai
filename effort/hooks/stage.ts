// Which stage /relai-stage starts, and where its prompt lies. Pure logic: the module hands in how
// to read a file. Anything ambiguous answers null, and the mod then judges nothing (Aneks H, point 4).
import { parseActivePlan, parseStatus } from './core/plan-state.mjs'
import { stageEffort } from './judge'
import type { Level } from './judge'

export type StageArgs = { topic: string | null, stage: string | null, hasConsent: boolean }
export type StagePrompt = { topic: string, stage: string, text: string, recommended: Level | null }

const CONSENT = /(?:^|\s)--zgoda-panelu(?:\s+\S+)?/g

export const isStageCommand = (command: string): boolean => /^(?:relai:)?relai-stage$/.test(command)

/** The command's arguments; null when they hold a word that is neither a topic nor a stage. */
export function parseStageArgs(args: string): StageArgs | null {
  const words = args.replace(CONSENT, ' ').trim().split(/\s+/).filter(Boolean)
  const stage = words.find((w) => /^E\d+$/i.test(w)) ?? null
  const rest = words.filter((w) => w !== stage)
  if (rest.length > 1 || rest.some((w) => !/^[A-Za-z0-9_-]+$/.test(w))) return null
  return { topic: rest[0] ?? null, stage: stage ? stage.toUpperCase() : null, hasConsent: /(?:^|\s)--zgoda-panelu\s+\S/.test(args) }
}

/** The one stage that is ready or running; two candidates are ambiguous. */
export function onlyStage(statusMd: string): string | null {
  const { stages } = parseStatus(statusMd)
  const open = stages.filter((s: { status: string }) => s.status === 'GOTOWY DO STARTU' || s.status === 'W TOKU')
  return open.length === 1 && open[0] ? open[0].id : null
}

export async function findStagePrompt(args: StageArgs, root: string, readFile: (path: string) => Promise<string | null>): Promise<StagePrompt | null> {
  const active = args.topic ? null : parseActivePlan((await readFile(`${root}/CLAUDE.md`)) ?? '')
  if (active && active.kind !== 'plan') return null
  const topic: string = args.topic ?? active.plan
  const status: string = `${root}/${active ? active.statusPath : `docs/plany/${topic}/STATUS.md`}`
  const statusMd = await readFile(status)
  if (statusMd === null || parseStatus(statusMd).planStatus === 'DO AKCEPTACJI') return null
  const stage = args.stage ?? onlyStage(statusMd)
  if (!stage) return null
  const text = await readFile(status.replace(/STATUS\.md$/, `PROMPT_ETAP_${stage.slice(1)}.md`))
  return text === null || !text.trim() ? null : { topic, stage, text, recommended: stageEffort(text) }
}
