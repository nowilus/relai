// The script of the film (plan NOWY_WYGLAD, E7): one day in one project. The order of the scenes and their seconds live here
// and nowhere else; the length of the film is their sum. What happens inside the product window, second by second, is in
// przebieg.ts; the words are in teksty.ts. No imports: Node loads this file as is.

export type IdSceny = 'poranek' | 'start' | 'praca' | 'zgoda' | 'panel' | 'limit' | 'wieczor' | 'jutro';

export const SCENY: readonly { id: IdSceny, sekundy: number }[] = Object.freeze([
  { id: 'poranek', sekundy: 6.5 },
  { id: 'start', sekundy: 16 },
  { id: 'praca', sekundy: 13 },
  { id: 'zgoda', sekundy: 15 },
  { id: 'panel', sekundy: 10.5 },
  { id: 'limit', sekundy: 10 },
  { id: 'wieczor', sekundy: 11 },
  { id: 'jutro', sekundy: 11 },
]);

/** The film's length in frames. */
export const dlugosc = (fps: number, sceny = SCENY): number => sceny.reduce((n, scena) => n + Math.round(scena.sekundy * fps), 0);

/** Seconds from the start of the film to second `s` of a scene. */
export function chwila(id: IdSceny, s: number): number {
  let od = 0;
  for (const scena of SCENY) {
    if (scena.id === id) return od + s;
    od += scena.sekundy;
  }
  throw new Error(`no scene ${id}`);
}
