// Counts real hand-back messages: user lines with isMeta whose text opens with the engine's
// agent-message envelope and carries the [Subagent hand-back] tag. Quotes in tool results or in
// assistant text do not count (rule 5: narrow instrument). Optional 2nd arg: only lines after ISO time.
const fs = require('fs')
const [file, after] = process.argv.slice(2)
const textOf = (c) => typeof c === 'string' ? c : Array.isArray(c) ? c.filter((b) => b && b.type === 'text').map((b) => b.text).join('\n') : ''
let count = 0
const hits = []
for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
  if (!line) continue
  let o
  try { o = JSON.parse(line) } catch { continue }
  if (o.type !== 'user' || !o.isMeta) continue
  if (after && !(String(o.timestamp) > after)) continue
  const t = textOf(o.message && o.message.content)
  if (/^Another Claude session sent a message:\s*<agent-message/.test(t) && t.includes('[Subagent hand-back]')) {
    count++
    hits.push(`${o.timestamp} ${t.slice(0, 120).replace(/\s+/g, ' ')}`)
  }
}
process.stdout.write(`handback=${count}\n${hits.join('\n')}\n`)
