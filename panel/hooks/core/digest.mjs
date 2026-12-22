// RelAI core / panel: digest — the measurements of one session, summed once (plan
// USPRAWNIENIA_PANELU, E2).
//
// The costs and the map add up every session of the project after each turn, and a closed session
// never changes: its sums are reckoned once and kept instead of its records. A digest holds the
// records grouped by everything a sum may ask about — the model, the stage and the crew task they
// were tagged with — so the person's merges, which move tasks between rows, still apply to it.
//
// The amounts in a digest are priced already: a new price list means a new digest. Records come in
// as parseRecords and mergeRecords return them, each request once.
// Pure logic only; same ESM rule and same copy as measure.mjs.

import { addGroups, addTo, emptyGroup } from './measure.mjs';

/**
 * @typedef {import('./measure.mjs').MeasureRecord} MeasureRecord
 * @typedef {import('./measure.mjs').Group} Group
 * @typedef {import('./measure.mjs').PriceOf} PriceOf
 * @typedef {{ model: string | null, stage: string | null | undefined, task: string | null, group: Group, measured: number, unpriced: number }} Bucket
 *   stage: undefined for records written before the tag; measured: records with usage;
 *   unpriced: those of them no list has a price for
 * @typedef {{ buckets: Bucket[], since: number | null, untaggedSince: number | null }} Digest
 *   since: the first record's time; untaggedSince: the first one without a tag
 */

const UNKNOWN = 'nieznany model';

/** @param {number | null} a @param {number} b */
const earlier = (a, b) => (a === null ? b : Math.min(a, b));

/**
 * @param {readonly MeasureRecord[]} records  each request once
 * @param {(r: MeasureRecord) => PriceOf} price
 * @returns {Digest}
 */
export function digestOf(records, price) {
  /** @type {Map<string, Bucket>} */
  const buckets = new Map();
  /** @type {number | null} */
  let since = null;
  /** @type {number | null} */
  let untaggedSince = null;
  for (const r of records) {
    const isTagged = 'stage' in r;
    const stage = isTagged ? r.stage ?? null : undefined;
    const key = JSON.stringify([r.model, isTagged, stage ?? null, r.task ?? null]);
    const was = buckets.get(key) ?? { model: r.model, stage, task: r.task ?? null, group: emptyGroup(''), measured: 0, unpriced: 0 };
    const p = price(r);
    const isMeasured = r.missing === null;
    buckets.set(key, {
      ...was, group: addTo(was.group, r, p),
      measured: was.measured + (isMeasured ? 1 : 0), unpriced: was.unpriced + (isMeasured && p.usd === null ? 1 : 0),
    });
    since = earlier(since, r.at);
    if (!isTagged) untaggedSince = earlier(untaggedSince, r.at);
  }
  return { buckets: [...buckets.values()], since, untaggedSince };
}

/** Groups added into one. @param {readonly Group[]} groups @param {string} label @returns {Group} */
export function sumGroups(groups, label) {
  return groups.reduce(addGroups, emptyGroup(label));
}

/**
 * The project's measured sessions: in all, and those that began on the given day.
 * @param {readonly Digest[]} digests  one per session file
 * @param {(at: number) => boolean} isToday
 * @returns {{ sessions: number, usd: number | null, isPartial: boolean, since: number | null, todaySessions: number, todayUsd: number | null }}
 */
export function projectSummary(digests, isToday) {
  /** @type {{ usd: number | null, isPartial: boolean, since: number }[]} */
  const sessions = [];
  for (const d of digests) {
    if (d.since === null) continue;
    const { usd, isPartial } = sumGroups(d.buckets.map((b) => b.group), '');
    sessions.push({ usd, isPartial, since: d.since });
  }
  const total = (/** @type {typeof sessions} */ list) => list.reduce((/** @type {number | null} */ s, x) => (x.usd === null ? s : (s ?? 0) + x.usd), null);
  const today = sessions.filter((x) => isToday(x.since));
  return {
    sessions: sessions.length, usd: total(sessions), isPartial: sessions.some((x) => x.isPartial),
    since: sessions.reduce((/** @type {number | null} */ s, x) => earlier(s, x.since), null),
    todaySessions: today.length, todayUsd: total(today),
  };
}

/**
 * The project's measured models with their records and cost, the most records first: what the price
 * list means for them (live, 2026-10-09: after a save the person looked for the model's figure and
 * the session alone did not hold its records). `unpriced`: the records no list has a price for.
 * @param {readonly Digest[]} digests
 * @returns {{ model: string, records: number, usd: number | null, isPartial: boolean, unpriced: number }[]}
 */
export function modelCosts(digests) {
  /** @type {Map<string, { model: string, records: number, usd: number | null, isPartial: boolean, unpriced: number }>} */
  const by = new Map();
  for (const b of digests.flatMap((d) => d.buckets)) {
    if (b.measured === 0) continue;
    const model = b.model ?? UNKNOWN;
    const was = by.get(model) ?? { model, records: 0, usd: null, isPartial: false, unpriced: 0 };
    by.set(model, {
      model, records: was.records + b.measured, unpriced: was.unpriced + b.unpriced, isPartial: was.isPartial || b.unpriced > 0,
      usd: b.group.usd === null ? was.usd : (was.usd ?? 0) + b.group.usd,
    });
  }
  return [...by.values()].sort((a, b) => b.records - a.records || a.model.localeCompare(b.model));
}

/**
 * The models measured without a price in any list, each with how many measured records it has, the
 * most first (Aneks D: "claude-sonnet-5-5 — 4 rekordy bez ceny").
 * @param {readonly Digest[]} digests
 * @returns {{ model: string, records: number }[]}
 */
export function unpricedModels(digests) {
  return modelCosts(digests).filter((m) => m.unpriced > 0).map((m) => ({ model: m.model, records: m.unpriced }))
    .sort((a, b) => b.records - a.records || a.model.localeCompare(b.model));
}

/** The names of the models measured. @param {readonly Digest[]} digests @returns {string[]} */
export function measuredModels(digests) {
  return [...new Set(digests.flatMap((d) => d.buckets).map((b) => b.model))].filter((m) => m !== null);
}
