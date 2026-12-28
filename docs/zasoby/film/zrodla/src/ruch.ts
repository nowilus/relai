// The motion of the film: the page's own curves (docs/zasoby/STRONA/REGULY.md, "Ruch") driven by the frame, never by a clock.
import { Easing, interpolate } from 'remotion';

const WEJSCIE = Easing.bezier(0.22, 1, 0.36, 1);
const KAMERA = Easing.bezier(0.65, 0, 0.2, 1);
const obciete = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 0 → 1 from second `od`, over `ile` seconds. */
export const wejscie = (s: number, od: number, ile = 0.5): number => interpolate(s, [od, od + ile], [0, 1], { ...obciete, easing: WEJSCIE });
/** The same for the camera: it starts and lands slowly. */
export const przejazd = (s: number, od: number, ile = 1.1): number => interpolate(s, [od, od + ile], [0, 1], { ...obciete, easing: KAMERA });
export const miedzy = (a: number, b: number, k: number): number => a + (b - a) * k;
