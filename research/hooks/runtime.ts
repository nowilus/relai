export async function withDeadline<T>(clock: any, ms: number, work: () => Promise<T>): Promise<T> {
  let timer: any
  try {
    return await Promise.race([work(), new Promise<T>((_resolve, reject) => {
      timer = clock.after(ms, () => reject(Error('Research tool deadline exceeded')))
    })])
  } finally { timer?.cancel() }
}

/**
 * A deep reader's report reaches the mod, which scans it, and never the main chat on its own:
 * without this the engine hands each raw report back to the main conversation (POMIAR_E10 row 23).
 */
export const REPORT_KEPT = 'relai-research: report kept by the mod; it reaches the chat only through the scanned research notes'
export function isOwnReport(e: { subagentType?: string }, readerType: string | null): boolean {
  return readerType !== null && readerType !== '' && e.subagentType === readerType
}

/** WebSearch has structured links interleaved with commentary strings in results. */
export function searchShape(result: any): { commentary: string, links: any[], replace: (text: string) => any } | null {
  if (!result || typeof result !== 'object' || Array.isArray(result)) return null
  if (typeof result.commentary === 'string') return {
    commentary: result.commentary, links: Array.isArray(result.links) ? result.links : [],
    replace: text => ({ ...result, commentary: text }),
  }
  if (!Array.isArray(result.results)) return null
  const commentary = result.results.filter((x: any) => typeof x === 'string').join('\n')
  const links = result.results.flatMap((x: any) => Array.isArray(x?.content) ? x.content : []).filter((x: any) => typeof x?.url === 'string')
  return { commentary, links, replace: text => {
    let first = true
    return { ...result, results: result.results.flatMap((x: any) => {
      if (typeof x !== 'string') return [x]
      if (!first) return []
      first = false
      return [text]
    }) }
  } }
}
const readerFailed = (value: any): boolean => value?.isError === true ||
  [value?.code, value?.status, value?.statusCode].some(code => typeof code === 'number' && (code < 200 || code >= 300))
export function toolText(value: any): string {
  const r = value?.result ?? value
  if (readerFailed(value) || readerFailed(r)) return ''
  if (typeof r === 'string') return r
  if (typeof r?.result === 'string' && (r.code === undefined || r.code >= 200 && r.code < 300)) return r.result
  if (typeof r?.text === 'string') return r.text
  if (typeof r?.content === 'string') return r.content
  if (Array.isArray(r)) return r.filter(x => x?.type === 'text').map(x => x.text).join('\n')
  if (Array.isArray(r?.content)) return toolText(r.content)
  return typeof value?.text === 'string' ? value.text : ''
}
