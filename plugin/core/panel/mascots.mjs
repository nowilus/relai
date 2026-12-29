// RelAI core / panel: mascots — who each subagent of the session is: its role, the animal of the role, its name and its
// colour, the glyph the terminal draws, and the bar under its card (odnoga AGENTS_KRABY, 2026-10-23). The figure
// itself is agentfigure.mjs.
//
// Inspired by Helper Desk by Ben AI (benai-mods, no license): nothing is copied, the palette, the names and the bar are
// our own (review in docs/DZIENNIK.md, 2026-10-23). Łukasz chose: no crab; every role a different animal picked by how
// people see it, a colour that tells two agents of one role apart, and a name from the role's pool. Pure functions;
// same ESM rule and same copy as plan-state.mjs.

import { pl, translator } from './lang.mjs';
import { ROOT, mix } from './theme.mjs';
import { EN } from './words-mascots.mjs';

const tr = translator(EN);

/** A role, an animal or a colour in the project's language; a key of these tables is never translated. @param {string} words */
export const mascotWords = (words) => tr(words);

/** A name in the project's language; the list keeps the Polish one. A number after a name stays. @param {string} name */
export const sayName = (name) => {
  const [, own = name, number = ''] = /^(.*?)( \d+)?$/.exec(name) ?? [];
  return `${tr(own)}${number}`;
};

/** Columns of the terminal's glyph. */
export const GLYPH_WIDTH = 4;

/** Eight agent colours told apart at a glance in both looks; `name` is what the `alt` says. */
export const AGENT_HUES = Object.freeze([
  Object.freeze({ name: pl('gliniany'), color: ROOT.glina }),
  Object.freeze({ name: pl('musztardowy'), color: ROOT.musztarda }),
  Object.freeze({ name: pl('szałwiowy'), color: ROOT.szalwia }),
  Object.freeze({ name: pl('morski'), color: '#2f8f83' }),
  Object.freeze({ name: pl('niebieski'), color: '#4b78b8' }),
  Object.freeze({ name: pl('śliwkowy'), color: '#8a5aa8' }),
  Object.freeze({ name: pl('różany'), color: '#c4577e' }),
  Object.freeze({ name: pl('oliwkowy'), color: '#7d8f2e' }),
]);

/**
 * @typedef {'reviewer' | 'auditor' | 'developer' | 'manager' | 'architect' | 'analyst' | 'tester' | 'writer' | 'worker'} RoleKey
 * @typedef {{ role: string, animal: string, names: readonly string[] }} Role
 */

/**
 * The nine roles.
 * @type {Readonly<Record<RoleKey, Role>>}
 */
export const ROLES = Object.freeze({
  reviewer: {
    role: pl('Code Reviewer'), animal: pl('sowa'),
    names: [pl('Sowa Zofia'), pl('Sowa Sabina'), pl('Sowa Stefania'), pl('Sowa Serafin'), pl('Sowa Sylwester')],
  },
  auditor: {
    role: pl('Audytor bezpieczeństwa'), animal: pl('pies stróż'),
    names: [pl('Pies Piotr'), pl('Pies Pola'), pl('Pies Patryk'), pl('Pies Pamela'), pl('Pies Prot')],
  },
  developer: {
    role: 'Developer', animal: pl('bóbr'),
    names: [pl('Bóbr Bartek'), pl('Bóbr Bogna'), pl('Bóbr Borys'), pl('Bóbr Beata'), pl('Bóbr Bruno')],
  },
  manager: {
    role: 'Manager', animal: pl('pingwin'),
    names: [pl('Pingwin Paweł'), pl('Pingwin Patrycja'), pl('Pingwin Prosper'), pl('Pingwin Pia'), pl('Pingwin Placyd')],
  },
  architect: {
    role: pl('Architekt'), animal: pl('słoń'),
    names: [pl('Słoń Stanisław'), pl('Słoń Sylwia'), pl('Słoń Szczepan'), pl('Słoń Sonia'), pl('Słoń Saturnin')],
  },
  analyst: {
    role: pl('Analityk'), animal: pl('lis'),
    names: [pl('Lis Leon'), pl('Lis Lena'), pl('Lis Lucjan'), pl('Lis Laura'), pl('Lis Lambert')],
  },
  tester: {
    role: 'Tester', animal: pl('szop'),
    names: [pl('Szop Szymek'), pl('Szop Sara'), pl('Szop Seweryn'), pl('Szop Stella'), pl('Szop Sambor')],
  },
  writer: {
    role: pl('Redaktor dokumentacji'), animal: pl('kot'),
    names: [pl('Kot Konrad'), pl('Kot Klara'), pl('Kot Kajetan'), pl('Kot Kalina'), pl('Kot Kornel')],
  },
  worker: {
    role: 'Worker', animal: pl('chomik'),
    names: [pl('Chomik Czesio'), pl('Chomik Celina'), pl('Chomik Cyryl'), pl('Chomik Cecylia'), pl('Chomik Cezary')],
  },
});

/** @type {readonly RoleKey[]} */
export const ROLE_KEYS = Object.freeze(/** @type {RoleKey[]} */ (Object.keys(ROLES)));

/**
 * What the agent does, from its subagent type first and the words of its task second; the first
 * rule that matches wins, so the narrow roles stand before the broad ones. Nothing matches: worker.
 * @type {readonly [RoleKey, RegExp][]}
 */
const RULES = Object.freeze([
  ['auditor', /secur|audit|audyt|bezpiecz|vulnerab|podatno|trivy|owasp|pentest/i],
  ['reviewer', /review|recenz|przegl[aą]d kodu|code-?check|lint/i], // pl:read
  ['tester', /\btest|tdd|e2e|\bqa\b|pr-test|coverage|pokryci/i],
  ['architect', /architect|architekt|\bplan|design|projektuj|blueprint|system-design/i],
  ['analyst', /explore|research|investigat|analy|analiz|zbadaj|szukaj|znajd[zź]|search|lookup|locat|find|discover|introspect/i], // pl:read
  ['writer', /\bdoc|readme|dokument|changelog|codemap|redag|humaniz|article|opis/i],
  ['manager', /orchestr|coordinat|koordyn|manager|crew|workflow|loop-operator|chief/i],
  ['developer', /coder|\bbuild|resolver|\bfix|implement|refactor|simplif|napraw|zaimplement|dopisz|kod|code|migrat|cleaner/i],
]);

/**
 * The role of a subagent.
 * @param {{ type?: string, description?: string }} a @returns {RoleKey}
 */
export function roleOf(a) {
  for (const text of [a.type ?? '', a.description ?? '']) {
    if (!text || /^(general-purpose|claude|fork|subagent)$/i.test(text)) continue;
    for (const [role, re] of RULES) if (re.test(text)) return role;
  }
  return 'worker';
}

/**
 * A name from the role's pool that no agent of this session wears yet; the pool spent, the first
 * name with the next free number.
 * @param {RoleKey} role @param {readonly string[]} taken @returns {string}
 */
export function nameFor(role, taken) {
  const pool = ROLES[role]?.names ?? ROLES.worker.names;
  const used = new Set(taken);
  const free = pool.find((n) => !used.has(n));
  if (free) return free;
  for (let i = 2; ; i += 1) {
    const n = `${pool[0]} ${i}`;
    if (!used.has(n)) return n;
  }
}

/** @param {number} hue */
const hueIndex = (hue) => ((Math.trunc(hue) % AGENT_HUES.length) + AGENT_HUES.length) % AGENT_HUES.length;

/**
 * The next agent colour: the first from `next` on that no running agent wears; all taken — `next`.
 * @param {readonly number[]} running @param {number} next @returns {number}
 */
export function pickHue(running, next) {
  const used = new Set(running.map(hueIndex));
  for (let i = 0; i < AGENT_HUES.length; i += 1) {
    const h = hueIndex(next + i);
    if (!used.has(h)) return h;
  }
  return hueIndex(next);
}

/** The terminal's character, two lines of block glyphs in the agent's colour by the caller: awake, and with its eyes shut. */
const GLYPHS = Object.freeze({ awake: Object.freeze(['▗▆▆▖', '▝▀▀▘']), asleep: Object.freeze(['▗▬▬▖', '▝▀▀▘']) });

/** @param {boolean} isAwake @returns {readonly string[]} */
export const mascotGlyph = (isAwake) => (isAwake ? GLYPHS.awake : GLYPHS.asleep);

/** The bar under a card. */
export const CARD_BAR = Object.freeze({ height: 10, wave: 0.38, cycleMs: 2000 });

/** Small fixed bubbles, the same for a key on every redraw: x 0–1, y 0–1, radius in px. */
function bubbles(/** @type {number} */ count, /** @type {number} */ seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  return Array.from({ length: count }, () => ({ x: rnd(), y: rnd(), r: 0.8 + rnd() * 0.8 }));
}

/**
 * The bar under a card as an SVG `width` px wide. Running: a wave of the agent's colour with
 * bubbles runs along a soft track (the end of the work is not known, so no fill grows). Done: the
 * track full, still. Stopped: full and muted. Failed: full in clay. Only a running bar moves.
 * @param {'running' | 'done' | 'stopped' | 'failed'} status @param {number} hue
 * @param {number} width @param {string} key unique on the pane (the agent's id): ids and bubbles
 * @returns {string}
 */
export function cardBarSvg(status, hue, width, key, isFluid = false) {
  const W = Math.max(40, Math.round(width));
  const H = CARD_BAR.height;
  const id = `agent-bar-${String(key).replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const seed = [...String(key)].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const color = status === 'failed' ? ROOT.glina : AGENT_HUES[hueIndex(hue)].color;
  const lit = mix(color, '#ffffff', 0.45);
  // Fluid: as wide as the slot it stands in, `width` only sets the drawing's own scale (live
  // 2026-10-23: a bar of a guessed width stood centred under a wider card)
  const head = isFluid
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  const clip = `<clipPath id="${id}-c"><rect width="${W}" height="${H}" rx="${H / 2}"/></clipPath>`;
  const track = `<rect width="${W}" height="${H}" fill="${color}" opacity=".18"/>`;
  const dot = (/** @type {{ x: number, y: number, r: number }} */ b, /** @type {number} */ w) =>
    `<circle cx="${(b.x * w).toFixed(1)}" cy="${(2 + b.y * (H - 4)).toFixed(1)}" r="${b.r.toFixed(1)}"/>`;
  if (status !== 'running') {
    const isMuted = status === 'stopped';
    const fill = `<linearGradient id="${id}-g" x1="0" x2="1"><stop offset="0" stop-color="${color}" stop-opacity="${isMuted ? 0.25 : 0.55}"/><stop offset="1" stop-color="${color}" stop-opacity="${isMuted ? 0.45 : 1}"/></linearGradient>`;
    const dots = isMuted ? '' : `<g fill="#ffffff" opacity=".45">${bubbles(Math.round(W / 22), seed).map((b) => dot(b, W)).join('')}</g>`;
    return `${head}<defs>${clip}${fill}</defs><g clip-path="url(#${id}-c)">${track}<rect width="${W}" height="${H}" fill="url(#${id}-g)"/>${dots}</g></svg>`;
  }
  const piece = Math.max(30, Math.round(W * CARD_BAR.wave));
  const cycle = CARD_BAR.cycleMs / 1000;
  // The golden step spreads neighbouring keys across the round, not side by side
  const delay = -(((seed * 0.6180339887) % 1) * cycle);
  const css = `<style>.${id}-w{animation:${id}-run ${cycle}s cubic-bezier(.45,.05,.55,.95) infinite;animation-delay:${delay.toFixed(2)}s}`
    + `@keyframes ${id}-run{from{transform:translateX(-${piece}px)}to{transform:translateX(${W}px)}}`
    + `.${id}-b{animation:${id}-bob 1.1s ease-in-out infinite alternate}`
    + `@keyframes ${id}-bob{from{transform:translateY(1.2px);opacity:.35}to{transform:translateY(-1.2px);opacity:.95}}`
    + `@media (prefers-reduced-motion: reduce){.${id}-w,.${id}-b{animation:none}}</style>`;
  const wave = `<linearGradient id="${id}-g" x1="0" x2="1"><stop offset="0" stop-color="${color}" stop-opacity="0"/><stop offset=".6" stop-color="${color}"/><stop offset=".85" stop-color="${lit}"/><stop offset="1" stop-color="${color}" stop-opacity=".2"/></linearGradient>`;
  const dots = bubbles(Math.max(3, Math.round(piece / 9)), seed).map((b) => dot({ ...b, x: 0.15 + b.x * 0.8 }, piece)).join('');
  return `${head}${css}<defs>${clip}${wave}</defs><g clip-path="url(#${id}-c)">${track}`
    + `<g class="${id}-w"><rect width="${piece}" height="${H}" rx="${H / 2}" fill="url(#${id}-g)"/><g class="${id}-b" fill="#ffffff">${dots}</g></g></g></svg>`;
}
