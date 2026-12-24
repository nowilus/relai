// RelAI core / panel: headings — a heading of HEADINGS (theme.mjs) as a drawing in the letters of the bars (NOWY_WYGLAD E2):
// Text has no typeface, and a drawing in the app has no font of its own. Pure functions; same ESM rule and same copy as
// plan-state.mjs.

import { wordArt } from './drawntext.mjs';
import { translator } from './lang.mjs';
import { HEADINGS } from './theme.mjs';
import { EN } from './words-headings.mjs';

const tr = translator(EN);

/** The words of a heading; its key when the list does not hold it. @param {string} key */
export const headingText = (key) => tr(HEADINGS.find((h) => h.key === key)?.text ?? key);

/** A heading by its key; null for one the list does not hold. @param {string} key @returns {{ text: string, svg: string, width: number, height: number } | null} */
export function headingArt(key) {
  const own = HEADINGS.find((x) => x.key === key);
  const h = own && { ...own, text: tr(own.text) };
  const art = h ? wordArt(h.text, h.size, h.color, h.swash) : null;
  return h && art ? { text: h.text, ...art } : null;
}
