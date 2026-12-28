// What happens inside the product window, second by second: the bars, the panel, the chat, the pointer and the camera. A time is
// a scene and a second of it (scenariusz.ts), so a scene made longer moves everything after it. Pure data and pure functions.
import { chwila } from './scenariusz.ts';
import type { IdSceny } from './scenariusz.ts';
import type { IdWypowiedzi } from './teksty.ts';

export type Kiedy = readonly [IdSceny, number];
/** The moment in seconds of the film. */
export const sekunda = ([scena, s]: Kiedy): number => chwila(scena, s);

/** The last entry whose time has come, and the one before it with the time of the change. */
export function teraz<T>(lista: readonly { kiedy: Kiedy, co: T }[], s: number): { co: T, przedtem: T | null, od: number } {
  const i = Math.max(0, lista.findLastIndex((x) => sekunda(x.kiedy) <= s));
  const x = lista[i];
  if (!x) throw new Error('an empty list of moments');
  return { co: x.co, przedtem: lista[i - 1]?.co ?? null, od: sekunda(x.kiedy) };
}

export const PASKI: readonly { kiedy: Kiedy, co: string }[] = [
  { kiedy: ['start', 0], co: 'paski-rano' },
  { kiedy: ['praca', 2.4], co: 'paski-praca' },
  { kiedy: ['praca', 7], co: 'paski-pracaDalej' },
  { kiedy: ['praca', 11.4], co: 'paski-gotowe' },
  { kiedy: ['zgoda', 11.6], co: 'paski-zwroty' },
  { kiedy: ['limit', 0], co: 'paski-limit' },
  { kiedy: ['wieczor', 0], co: 'paski-wieczor' },
];

export const PANEL: readonly { kiedy: Kiedy, co: string }[] = [
  { kiedy: ['start', 0], co: 'teraz-rano' },
  { kiedy: ['praca', 2.4], co: 'teraz-praca' },
  { kiedy: ['praca', 7], co: 'teraz-pracaDalej' },
  { kiedy: ['praca', 11.4], co: 'teraz-gotowe' },
  { kiedy: ['zgoda', 0.8], co: 'mapa-gotowe' },
  { kiedy: ['zgoda', 4.4], co: 'teraz-gotowe' },
  { kiedy: ['zgoda', 7.6], co: 'teraz-pytanie' },
  { kiedy: ['zgoda', 11.6], co: 'teraz-zwroty' },
  { kiedy: ['panel', 0], co: 'komendy' },
  { kiedy: ['panel', 4.6], co: 'koszty' },
  { kiedy: ['limit', 0], co: 'teraz-limit' },
  { kiedy: ['wieczor', 5.2], co: 'dokumenty' },
];

/** The chat: who says what and when. A person's sentence is typed in the box first, for `pisze` seconds. */
export const ROZMOWA: readonly { kiedy: Kiedy, kto: 'ja' | 'relai', co: IdWypowiedzi, pisze?: number }[] = [
  { kiedy: ['start', 3.6], kto: 'ja', co: 'kontynuujemy', pisze: 1.5 },
  { kiedy: ['start', 5], kto: 'relai', co: 'gdzie' },
  { kiedy: ['start', 7.2], kto: 'relai', co: 'ustalenie' },
  { kiedy: ['start', 10], kto: 'relai', co: 'propozycja' },
  { kiedy: ['praca', 1.4], kto: 'ja', co: 'zacznij', pisze: 1 },
  { kiedy: ['praca', 2.6], kto: 'relai', co: 'pomocnicy' },
  { kiedy: ['praca', 7], kto: 'relai', co: 'odrzucona' },
  { kiedy: ['praca', 11.4], kto: 'relai', co: 'zamkniety' },
  { kiedy: ['zgoda', 12.2], kto: 'relai', co: 'etapDalej' },
  { kiedy: ['limit', 6.6], kto: 'ja', co: 'zapisz' },
  { kiedy: ['limit', 7.4], kto: 'relai', co: 'zapisane' },
  { kiedy: ['wieczor', 2], kto: 'ja', co: 'konczymy', pisze: 1.3 },
  { kiedy: ['wieczor', 3], kto: 'relai', co: 'dziennik' },
  { kiedy: ['wieczor', 4.2], kto: 'relai', co: 'jutro' },
];

/** The two cards: when each comes and when the answer closes it. */
export const KARTY = {
  start: { od: ['zgoda', 7.6], do: ['zgoda', 11.2] },
  limit: { od: ['limit', 2.2], do: ['limit', 6.2] },
} as const satisfies Record<string, { od: Kiedy, do: Kiedy }>;

/** Presses: the pointer comes to the target, presses at the time given and leaves. */
export type Cel = 'uruchom' | 'tak' | 'zapisz';
export const KLIKI: readonly { kiedy: Kiedy, cel: Cel }[] = [
  { kiedy: ['zgoda', 7.4], cel: 'uruchom' },
  { kiedy: ['zgoda', 11], cel: 'tak' },
  { kiedy: ['limit', 6], cel: 'zapisz' },
];

/** A shot: the point of the window (CSS px) in the middle of the picture, how much larger it is, and which column it is about: the other one is dimmed, so a line cut by the edge of the picture does not catch the eye. */
export type Ujecie = { x: number, y: number, zoom: number, na: Kolumna | null };
export type Kolumna = 'czat' | 'panel';
export const UJECIA = {
  calosc: { x: 635, y: 320, zoom: 1.27, na: null },
  czat: { x: 380, y: 385, zoom: 2.3, na: 'czat' },
  paski: { x: 372, y: 470, zoom: 2.3, na: 'czat' },
  panel: { x: 985, y: 233, zoom: 2.4, na: 'panel' },
  panelKarta: { x: 990, y: 256, zoom: 3, na: 'panel' },
  limit: { x: 365, y: 420, zoom: 2.55, na: 'czat' },
} as const satisfies Record<string, Ujecie>;

export const KAMERA: readonly { kiedy: Kiedy, co: keyof typeof UJECIA }[] = [
  { kiedy: ['start', 0], co: 'calosc' },
  { kiedy: ['start', 1.4], co: 'paski' },
  { kiedy: ['start', 4], co: 'czat' },
  { kiedy: ['start', 13], co: 'calosc' },
  { kiedy: ['praca', 2.6], co: 'paski' },
  { kiedy: ['praca', 11], co: 'calosc' },
  { kiedy: ['zgoda', 0.6], co: 'panel' },
  { kiedy: ['zgoda', 7.8], co: 'panelKarta' },
  { kiedy: ['zgoda', 12], co: 'calosc' },
  { kiedy: ['panel', 0.2], co: 'panel' },
  { kiedy: ['limit', 0], co: 'limit' },
  { kiedy: ['wieczor', 0], co: 'czat' },
  { kiedy: ['wieczor', 5], co: 'panel' },
  { kiedy: ['wieczor', 9.6], co: 'calosc' },
];

/** The mark comes when the evening picture has had its time; the last sentence leaves then. */
export const FINAL = chwila('jutro', 5.2);
/** Seconds a sentence takes to leave. */
export const ZEJSCIE = 0.3;

/** How bright a column stands at second `s`: whole when the shot is about it or about the window, dim when about the other. */
export function jasnosc(kolumna: Kolumna, s: number, przejscie: (s: number, od: number) => number): number {
  const u = teraz(KAMERA, s);
  const w = (co: keyof typeof UJECIA) => (UJECIA[co].na === null || UJECIA[co].na === kolumna ? 1 : 0.16);
  return u.przedtem ? w(u.przedtem) + (w(u.co) - w(u.przedtem)) * przejscie(s, u.od) : w(u.co);
}

/** When a sentence of a scene comes; the first one with the scene. */
export const NAPISY_OD: Readonly<Record<IdSceny, readonly number[]>> = {
  poranek: [0.6], start: [0.4, 5], praca: [0.3], zgoda: [0.3], panel: [0.2, 4.6], limit: [0.2], wieczor: [0.2], jutro: [0.4],
};
