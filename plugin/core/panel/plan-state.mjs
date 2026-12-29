// RelAI core / panel: plan-state — the active plan and its current stage, read from text.
//
// Input is the text of CLAUDE.md and of the plan's STATUS.md; reading the files belongs to the
// caller (the mod reads them through $.fs, a Node tool through fs). Same ESM rule and same copy
// as cache-timer.mjs: this file is the source, panel/hooks/core/ holds the synced copy.
//
// Values are matched against closed lists, anchored at the start of the cell (or of the bold
// segment of the metric line); anything else is "not recognised" and stays silent, never a
// guess. Lines are split on CRLF or LF and no pattern anchors the end of a line. The document may
// be Polish or English (doc-names.mjs); the values given back are the Polish ones either way.

import { PLAN_SPELLINGS, STAGE_SPELLINGS, columnOf, spelled } from './doc-names.mjs';
import { pl, translator } from './lang.mjs';
import { EN } from './words-plan.mjs';

const tr = translator(EN);

/* pl:read-start */
/** Stage statuses of SPEC_STATUS, longest first so a prefix never wins. */
export const STAGE_STATUSES = Object.freeze(['GOTOWY DO STARTU', 'ZREALIZOWANY', 'POMINIĘTY', 'OCZEKUJE', 'W TOKU']);

/** A paused plan: written beside the status it had, and stronger than it (SPEC_STATUS). */
const PAUSED = 'WSTRZYMANY';

/** Plan statuses as the metric line carries them, longest first. */
export const PLAN_STATUSES = Object.freeze(['CZĘŚCIOWO ZREALIZOWANY', 'DO AKCEPTACJI', 'ZAAKCEPTOWANY', 'ZREALIZOWANY', PAUSED, 'W TOKU']);

/** The line of CLAUDE.md that names the active plan, bold or in a list too, and what it says. */
const ACTIVE_LINE = /^((?:[-*>]\s+)?[*_]*)(?:Aktywny plan|Active plan)[*_]*\s*:[*_\s]*(.*)$/i;
const NO_PLAN = /^(?:brak|none\b)/i;
/* pl:read-end */

/**
 * @typedef {{ id: string, name: string, status: string }} Stage
 * @typedef {{ kind: 'none' }
 *   | { kind: 'unknown', reason: string }
 *   | { kind: 'ok', plan: string, statusPath: string, planStatus: string | null,
 *       stage: Stage | null, stages: number, closed: number, list: Stage[] }} PlanState
 */

/**
 * @param {string} text
 * @returns {string[]}
 */
function lines(text) {
  return String(text).split(/\r?\n/);
}

/**
 * Cells of one table row, split on pipes not escaped with a backslash.
 * @param {string} row
 * @returns {string[]}
 */
export function cells(row) {
  const parts = row.trim().split(/(?<!\\)\|/);
  return parts.slice(1, parts.length - 1).map((c) => c.trim());
}

/** The parts of "//server/share" once split: the empty one before the slashes, the server, the share. */
const SHARE_PARTS = 3;

/**
 * The folder and each of its parents, nearest first, with forward slashes. The session's cwd
 * follows every cd the model's shell makes (2.1.293, E9), so a mod looks for the RelAI marker
 * upwards from it, as git looks for .git, instead of in the cwd alone. A network path keeps its
 * double slash and ends at its share: "//server" alone is no folder.
 * @param {string} dir
 * @returns {string[]}
 */
export function ancestors(dir) {
  const isNetwork = /^[\\/]{2}[^\\/]/.test(String(dir));
  const parts = String(dir).split(/[\\/]+/).filter((x, i) => x !== '' || i === 0);
  /** @type {string[]} */
  const out = [];
  for (let n = parts.length; n > (isNetwork ? SHARE_PARTS - 1 : 0); n--) {
    const path = parts.slice(0, n).join('/');
    if (path !== '') out.push(isNetwork ? '/' + path : path);
  }
  return out;
}

/**
 * The "Aktywny plan" line of CLAUDE.md: a plan link, "brak", or something unreadable. The same phrase
 * may stand in the prose above it: the first line that links a plan or says there is none decides, and one in bold or
 * in a list only when no plain line does.
 * @param {string} claudeMd
 * @returns {{ kind: 'none' } | { kind: 'unknown', reason: string } | { kind: 'plan', plan: string, statusPath: string }}
 */
export function parseActivePlan(claudeMd) {
  const named = lines(claudeMd).map((l) => ACTIVE_LINE.exec(l)).filter((m) => m !== null);
  const said = [...named.filter((m) => !m[1]), ...named.filter((m) => m[1])].map((m) => m[2] ?? '');
  for (const rest of said) {
    if (NO_PLAN.test(rest)) return { kind: 'none' };
    const m = rest.match(/^\[([^\]]+)\]\(([^)\s]+STATUS\.md)\)/);
    if (m && m[1] && m[2]) return { kind: 'plan', plan: m[1], statusPath: m[2] };
  }
  return said.length ? { kind: 'unknown', reason: tr`linia „Aktywny plan” bez linku do STATUS.md` } : { kind: 'none' };
}

/**
 * The header of the stage table, or undefined: the first row with a column of stages and one of statuses.
 * @param {readonly string[]} all  the lines of STATUS.md
 */
export function stageHeader(all) {
  const heads = all.filter((l) => l.trim().startsWith('|')).map(cells);
  return heads.find((c) => columnOf(c, 'Status') >= 0 && columnOf(c, 'Etap') >= 0);
}

/**
 * Plan status from the metric line (the first line that links PLAN.html), stage table rows.
 * @param {string} statusMd
 * @returns {{ planStatus: string | null, stages: Stage[] }}
 */
export function parseStatus(statusMd) {
  const all = lines(statusMd);
  const metric = all.find((l) => l.includes('PLAN.html')) ?? '';
  // Bold segments are the odd pieces between "**"; a bold run left open at the end of the line
  // (archived HIGIENA_DOKUMENTOW wraps it onto the next line) still counts.
  const bold = metric.split('**').filter((_, i) => i % 2 === 1);
  const said = bold.map((b) => spelled(b, PLAN_STATUSES, PLAN_SPELLINGS)?.value).filter((s) => s !== undefined);
  const planStatus = said.find((s) => s === PAUSED) ?? said[0] ?? null;

  const header = stageHeader(all) ?? [];
  const [idCol, nameCol, statusCol] = [columnOf(header, 'Etap'), columnOf(header, 'Nazwa'), columnOf(header, 'Status')];
  if (idCol < 0 || statusCol < 0) return { planStatus, stages: [] };

  /** @type {Stage[]} */
  const stages = [];
  for (const row of all) {
    const c = cells(row);
    const id = (c[idCol] ?? '').replace(/\*\*/g, '');
    if (!/^E\d+/.test(id)) continue;
    const status = spelled(c[statusCol] ?? '', STAGE_STATUSES, STAGE_SPELLINGS)?.value;
    if (status === undefined) continue;
    stages.push({ id, name: nameCol >= 0 ? (c[nameCol] ?? '').replace(/\*\*/g, '') : '', status });
  }
  return { planStatus, stages };
}

/**
 * Why STATUS.md gives no stage, in words; '' when it does, or when nothing is written in it yet. A plan nobody can read must not look like a plan with
 * nothing to do (C1-13): either the table's columns are not the known ones, or none of its statuses is.
 * @param {string} statusMd @param {string} path  the file, as the words name it
 */
export function unreadStages(statusMd, path) {
  if (!statusMd.trim() || parseStatus(statusMd).stages.length) return '';
  const all = lines(statusMd);
  const header = stageHeader(all);
  if (header === undefined) return tr`nie rozpoznaję tabeli etapów w ${path}`;
  const idCol = columnOf(header, 'Etap');
  const hasRows = all.some((l) => /^E\d+/.test((cells(l)[idCol] ?? '').replace(/\*\*/g, '')));
  return hasRows ? tr`nie rozpoznaję statusów etapów w ${path}` : '';
}

/**
 * What the panel shows: none, unknown (with a reason), or the plan and its current stage.
 * readStatus answers the text of STATUS.md for the linked path, or null when it cannot be read;
 * it may be async (the mod reads through $.fs).
 * @param {string | null} claudeMd
 * @param {(statusPath: string) => string | null | Promise<string | null>} readStatus
 * @returns {Promise<PlanState>}
 */
export async function planState(claudeMd, readStatus) {
  if (claudeMd === null) return { kind: 'unknown', reason: tr`nie można odczytać CLAUDE.md` };
  const active = parseActivePlan(claudeMd);
  if (active.kind !== 'plan') return active;
  const statusMd = await readStatus(active.statusPath);
  if (statusMd === null) return { kind: 'unknown', reason: tr`nie można odczytać ${active.statusPath}` };
  const unread = unreadStages(statusMd, active.statusPath);
  if (unread) return { kind: 'unknown', reason: unread };
  const { planStatus, stages } = parseStatus(statusMd);
  const stage = stages.find((s) => s.status === 'W TOKU') ?? stages.find((s) => s.status === 'GOTOWY DO STARTU') ?? null;
  const closed = stages.filter((s) => s.status === 'ZREALIZOWANY' || s.status === 'POMINIĘTY').length;
  return { kind: 'ok', plan: active.plan, statusPath: active.statusPath, planStatus, stage, stages: stages.length, closed, list: stages };
}

// The one way to show a stage's status (U20): STATUS.md keeps it in capitals, every surface says it in these words.
/** @type {Readonly<Record<string, string>>} */
const STATUS_WORDS = {
  ZREALIZOWANY: pl('zamknięty'), POMINIĘTY: pl('pominięty'), 'W TOKU': pl('w toku'), 'GOTOWY DO STARTU': pl('gotowy do startu'), OCZEKUJE: pl('czeka'), // pl:read
};
/** A plan's own statuses and a branch's, which Polish says as they stand, and what a screen says without one. */
const OTHER_STATUSES = [pl('zaakceptowany'), pl('do akceptacji'), pl('częściowo zrealizowany'), pl('wstrzymany'), pl('otwarta'), pl('zamknięta'), pl('przeniesiona'), pl('status nieznany')];

/**
 * A status outside the list, and a plan's own, in small letters as it stands; what follows a known one ("ZAMKNIĘTA
 * 2026-12-01") stays after it.
 * @param {string} status
 * @returns {string}
 */
export function statusWords(status) {
  const own = STATUS_WORDS[status];
  if (own !== undefined) return tr(own);
  const said = status.toLowerCase();
  const known = OTHER_STATUSES.find((s) => said.startsWith(s));
  return known === undefined ? said : tr(known) + said.slice(known.length);
}
