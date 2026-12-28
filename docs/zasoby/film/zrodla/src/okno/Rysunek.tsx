// One drawing of the product (public/okno/, made by skrypty/dzien.mjs) with its own motion: the mods animate their drawings with
// CSS, so here each animation is stopped and set to the time of the frame. The same frame is the same picture, whoever renders it.
// Each drawing lives in a shadow root: their class names repeat, and one must not dress another.
import { useLayoutEffect, useRef } from 'react';
import { cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import spis from '../dane/okno.json';
import type { Jezyk } from '../fakty';
import { useJezyk } from '../jezyk';

export type Miejsce = { x: number, y: number, width: number, height: number };
export type Rozmiar = { width: number, height: number, guzik?: Miejsce };

export function rozmiar(jezyk: Jezyk, nazwa: string): Rozmiar {
  const r = (spis.rysunki[jezyk] as Record<string, Rozmiar>)[nazwa];
  if (!r) throw new Error(`no drawing ${nazwa} (${jezyk}) in okno.json`);
  return r;
}

const teksty = new Map<string, Promise<string>>();
const wczytaj = (jezyk: Jezyk, nazwa: string): Promise<string> => {
  const sciezka = `okno/${jezyk}/${nazwa}.svg`;
  const juz = teksty.get(sciezka);
  if (juz) return juz;
  const nowe = fetch(staticFile(sciezka)).then((r) => {
    if (!r.ok) throw new Error(`the drawing ${sciezka} did not load: ${r.status}`);
    return r.text();
  }).then((svg) => svg.replaceAll(':root', ':host')); // in a shadow root the page's :root is its host
  teksty.set(sciezka, nowe);
  return nowe;
};

const naCzas = (ruchy: readonly Animation[], ms: number): void => {
  for (const ruch of ruchy) { ruch.pause(); ruch.currentTime = ms; }
};

export const Rysunek = ({ nazwa }: { nazwa: string }) => {
  const jezyk = useJezyk();
  const ms = (useCurrentFrame() / useVideoConfig().fps) * 1000;
  const host = useRef<HTMLDivElement>(null);
  const ruchy = useRef<Animation[]>([]);
  const teraz = useRef(ms);
  teraz.current = ms;
  const { width, height } = rozmiar(jezyk, nazwa);

  useLayoutEffect(() => {
    const handle = delayRender(`rysunek ${nazwa}`);
    let odwolany = false;
    wczytaj(jezyk, nazwa).then((svg) => {
      const el = host.current;
      if (!odwolany && el) {
        const cien = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
        cien.innerHTML = svg;
        ruchy.current = cien.getAnimations();
        naCzas(ruchy.current, teraz.current);
      }
      continueRender(handle);
    }).catch((err: unknown) => cancelRender(err instanceof Error ? err : new Error(String(err))));
    return () => { odwolany = true; continueRender(handle); };
  }, [jezyk, nazwa]);

  useLayoutEffect(() => naCzas(ruchy.current, ms), [ms]);

  return <div ref={host} style={{ width, height }} />;
};
