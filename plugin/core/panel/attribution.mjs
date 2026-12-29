// RelAI core / panel: attribution — what each stage and each crew task cost (plan PANEL_CLAUDE, E4).
//
// The rule (decision of 2026-10-09, E4): the collector tags a record when it measures it — the
// stage in progress of the active plan, the crew run and task of the agent that made the request.
// A window of dates cannot do it: STATUS.md and the journal carry days without hours, and one day
// held four stages (2026-10-08). So every record lands in exactly one row:
//   - its stage ("PLAN/EN"), or the stage the person gave its crew task on the map;
//   - "poza etapem" — tagged, but no stage was in progress;
//   - "sprzed znacznika" — written before E4, without a tag at all.
// The rows add up to the session to the cent; a record without a price stays in its row, named.
// Both sums read digests (digest.mjs): a closed session is grouped once, the merges apply to groups.
// Same ESM rule and same copy as plan-state.mjs.

import { digestOf, sumGroups } from './digest.mjs';

/**
 * @typedef {import('./measure.mjs').MeasureRecord} MeasureRecord
 * @typedef {import('./measure.mjs').Group} Group
 * @typedef {import('./measure.mjs').PriceOf} PriceOf
 * @typedef {import('./digest.mjs').Digest} Digest
 * @typedef {import('./digest.mjs').Bucket} DigestBucket
 * @typedef {import('./plan-state.mjs').PlanState} PlanState
 * @typedef {import('./flow.mjs').Merges} Merges
 * @typedef {{ group: Group, words: string }} Bucket
 * @typedef {{ rows: { tag: string, group: Group }[], outside: Bucket, untagged: Bucket, total: Group, isWhole: boolean }} StageCosts
 */

export const OUTSIDE_WORDS = 'poza etapem — praca bez etapu w toku';
export const UNTAGGED_WORDS = 'poza etapem — pomiary sprzed znacznika etapu (przed E4)';

// The last line crew.js composePrompt writes under a task, at the start of its own line
const CREW_LINE = /^RelAI crew run: ([^\s,]+), task: (\S+?)\s*$/m;

/**
 * The tag of the stage being worked on: the active plan's stage in progress, else null. A stage
 * ready to start is not being worked on, and its cost would be a guess.
 * @param {PlanState} plan
 * @returns {string | null}
 */
export function stageTag(plan) {
  if (plan.kind !== 'ok' || !plan.stage || plan.stage.status !== 'W TOKU') return null;
  return `${plan.plan}/${plan.stage.id}`;
}

/**
 * The crew run and task a prompt belongs to, from the line crew.js puts under it; null when the
 * prompt has none or names none ("-").
 * @param {string} text
 * @returns {string | null}
 */
export function crewTag(text) {
  const m = String(text ?? '').match(CREW_LINE);
  if (!m || !m[1] || !m[2] || m[1] === '-' || m[2] === '-') return null;
  return `${m[1]}/${m[2]}`;
}

/**
 * The group of the merge file that holds a task, if any.
 * @param {string | null | undefined} task @param {Merges | undefined} merges
 */
function groupOfTask(task, merges) {
  if (!task || !merges) return undefined;
  const cut = task.indexOf('/');
  if (cut < 0) return undefined;
  const run = task.slice(0, cut), id = task.slice(cut + 1);
  return merges.groups.find((g) => g.run === run && g.tasks.includes(id));
}

/**
 * Where a bucket's dollars go: a stage tag, null for "poza etapem", undefined for untagged.
 * @param {DigestBucket} b @param {Merges | undefined} merges
 * @returns {string | null | undefined}
 */
function rowOf(b, merges) {
  return groupOfTask(b.task, merges)?.stage || b.stage;
}

/**
 * Whether the rows add up to the session, to the cent.
 * @param {Pick<StageCosts, 'rows' | 'outside' | 'untagged'>} cost @param {Group} total
 */
export function isWhole(cost, total) {
  const parts = [...cost.rows.map((r) => r.group), cost.outside.group, cost.untagged.group];
  const cents = (/** @type {number | null} */ n) => Math.round((n ?? 0) * 100);
  return parts.reduce((s, g) => s + g.records, 0) === total.records
    && cents(parts.reduce((s, g) => s + (g.usd ?? 0), 0)) === cents(total.usd);
}

/**
 * The cost of each stage, of the work outside any stage and of the records without a tag.
 * @param {readonly MeasureRecord[]} records
 * @param {(r: MeasureRecord) => PriceOf} price
 * @param {Merges} [merges]
 * @returns {StageCosts}
 */
export function stageCosts(records, price, merges) {
  return stageCostsOf([digestOf(records, price)], merges);
}

/**
 * stageCosts of sessions already summed.
 * @param {readonly Digest[]} digests
 * @param {Merges} [merges]
 * @returns {StageCosts}
 */
export function stageCostsOf(digests, merges) {
  const buckets = digests.flatMap((d) => d.buckets);
  /** @type {Map<string | null | undefined, Group[]>} */
  const rows = new Map();
  for (const b of buckets) {
    const row = rowOf(b, merges);
    const list = rows.get(row);
    if (list) list.push(b.group);
    else rows.set(row, [b.group]);
  }
  const tagged = [...rows.entries()].filter(/** @returns {x is [string, Group[]]} */ (x) => typeof x[0] === 'string');
  const cost = {
    rows: tagged.sort(([x], [y]) => x.localeCompare(y, 'en', { numeric: true })).map(([tag, list]) => ({ tag, group: sumGroups(list, tag) })),
    outside: { group: sumGroups(rows.get(null) ?? [], 'poza etapem'), words: OUTSIDE_WORDS },
    untagged: { group: sumGroups(rows.get(undefined) ?? [], 'sprzed znacznika'), words: UNTAGGED_WORDS },
    total: sumGroups(buckets.map((b) => b.group), 'sesja'),
  };
  return { ...cost, isWhole: isWhole(cost, cost.total) };
}

/**
 * The cost of each crew task, merged tasks as one; records without a task are not listed.
 * @param {readonly MeasureRecord[]} records
 * @param {(r: MeasureRecord) => PriceOf} price
 * @param {Merges} [merges]
 * @returns {{ run: string, id: string, label: string, group: Group }[]}
 */
export function taskCosts(records, price, merges) {
  return taskCostsOf([digestOf(records, price)], merges);
}

/**
 * taskCosts of sessions already summed.
 * @param {readonly Digest[]} digests
 * @param {Merges} [merges]
 * @returns {{ run: string, id: string, label: string, group: Group }[]}
 */
export function taskCostsOf(digests, merges) {
  /** @type {Map<string, { run: string, id: string, label: string, list: Group[] }>} */
  const tasks = new Map();
  for (const b of digests.flatMap((d) => d.buckets)) {
    if (!b.task || b.task.indexOf('/') < 0) continue;
    const g = groupOfTask(b.task, merges);
    const run = b.task.slice(0, b.task.indexOf('/'));
    const id = g ? g.id : b.task.slice(b.task.indexOf('/') + 1);
    const key = `${run}/${id}`;
    const t = tasks.get(key) ?? { run, id, label: g?.name ?? (g ? g.tasks.join(' + ') : id), list: [] };
    tasks.set(key, { ...t, list: [...t.list, b.group] });
  }
  return [...tasks.values()].map((t) => ({ run: t.run, id: t.id, label: t.label, group: sumGroups(t.list, t.label) }));
}
