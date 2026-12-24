// RelAI core / panel: agentcard — what the RelAI Agents card draws (odnoga AGENTS_KRABY).
//
// Rebuilt on 2026-10-23 after the live review of the Pixel Art card ("nieczytelne", no padding,
// the "Szczegóły" button too big): the card's words are the mod's own Text — they wrap to any
// width of the pane and grow with the app's zoom — and only two things are drawn: the agent's name
// in the letters of the bars, larger than the rest (Nunito since NOWY_WYGLAD E2), and the frame under
// the card with a shadow in the agent's colour. Text in a drawing cannot wrap to a width the mod
// does not know, which is what broke every drawn layout before. Pure functions; same ESM rule as
// the rest of core/panel.

import { isDrawable, wordsSvg } from './drawntext.mjs';
import { translator } from './lang.mjs';
import { KEY_SAMPLE, ROOT, SHEET } from './theme.mjs';
import { EN } from './words-agents.mjs';

const tr = translator(EN);

/**
 * The context window of a model, from its name: the engine gives a subagent's tokens but not its
 * window (only the main session's). `[1m]` in the name is the long window, else 200K. Łukasz chose
 * this on 2026-10-23 over a bare figure.
 * @param {string} model @returns {number}
 */
export function windowOf(model) {
  return /\[1m\]|-1m\b/i.test(String(model)) ? 1_000_000 : 200_000;
}

/** A model id in words: `claude-haiku-5-5` → `Haiku 5.5`; anything else as it came. */
export function modelName(model) {
  const m = /(opus|sonnet|haiku|fable)-(\d+)-(\d+)/i.exec(String(model));
  if (!m) return String(model || tr`model nieznany`);
  return `${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()} ${m[2]}.${m[3]}${windowOf(model) > 200_000 ? ' · 1M' : ''}`;
}

/** Tokens as "183K" / "1.2M". */
export function kTokens(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n % 1_000_000 ? 1 : 0)}M`;
  if (n >= 1000) return `${Math.round(n / 1000)}K`;
  return String(Math.max(0, Math.round(n)));
}

/** The context an agent holds, said in full (live 2026-10-23: a bare "61% kontekstu" read as noise). */
export function contextWords(used, model) {
  const win = windowOf(model);
  return tr`Kontekst: ${kTokens(used)} z ${kTokens(win)} tokenów okna modelu`;
}

/** The size of the name, CSS px. */
const NAME_SIZE = 16;

/**
 * The agent's name in the letters of the bars, in the colour of the app's text in each look; a letter they lack becomes
 * an ellipsis, and a name wider than `maxPx` ends with one.
 * @param {string} name @param {number} maxPx @returns {{ svg: string, width: number, height: number }}
 */
export function nameSvg(name, maxPx) {
  const words = [...String(name)].map((c) => (isDrawable(c) ? c : '…')).join('');
  return wordsSvg([{ words, tone: 't' }], NAME_SIZE, maxPx - 1);
}


// ── The frame under a card: its fill, a fine line, a shadow in the agent's colour ──

/** Geometry of the frame, CSS pixels. */
export const CARD_FRAME = Object.freeze({ line: 1, shadow: 3, piece: 4000, middles: 1, end: 400 });
const OVER = 40; // how far a piece runs past the edge it does not show

const frameCss = (hue, card, shadow) => {
  const { line } = CARD_FRAME;
  return '<style>'
    + `.f{fill:${SHEET.dark.sheet};stroke:${KEY_SAMPLE.dark.subtle};stroke-width:${line}px}`
    + `@media (prefers-color-scheme: light){.f{fill:${ROOT.kartka};stroke:${KEY_SAMPLE.light.subtle}}}`
    + `.h{fill:${hue}}.f{${card}}.h{${shadow}}</style>`;
};
const frameSvg = (css) => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" shape-rendering="crispEdges">${css}<rect class="h"/><rect class="f"/></svg>`;

/** The top of a card's frame: top edge, sides, the shadow's right side; its bottom never shows. */
export function cardFrameTopSvg(hue) {
  const { line: l, shadow: s } = CARD_FRAME;
  return frameSvg(frameCss(hue,
    `x:${l / 2}px;y:${l / 2}px;width:calc(100% - ${s + l}px);height:calc(100% + ${OVER}px)`,
    `x:${s}px;y:${s}px;width:calc(100% - ${s}px);height:calc(100% + ${OVER}px)`));
}

/** A middle piece: the sides only. */
export function cardFrameMiddleSvg(hue) {
  const { line: l, shadow: s } = CARD_FRAME;
  return frameSvg(frameCss(hue,
    `x:${l / 2}px;y:-${OVER}px;width:calc(100% - ${s + l}px);height:calc(100% + ${OVER * 2}px)`,
    `x:${s}px;y:-${OVER}px;width:calc(100% - ${s}px);height:calc(100% + ${OVER * 2}px)`));
}

/** The end: bottom edge and the shadow under it; its top never shows. */
export function cardFrameEndSvg(hue) {
  const { line: l, shadow: s } = CARD_FRAME;
  return frameSvg(frameCss(hue,
    `x:${l / 2}px;y:-${OVER}px;width:calc(100% - ${s + l}px);height:calc(100% + ${OVER - s - l / 2}px)`,
    `x:${s}px;y:-${OVER}px;width:calc(100% - ${s}px);height:calc(100% + ${OVER}px)`));
}
