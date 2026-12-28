// The sentence over the picture: large, bright first, then the quieter half (the page's "jasny nagłówek, szary dalszy ciąg").
import { useT, useWstaw } from '../jezyk';
import { FAKTY_FILMU } from '../dane/fakty-filmu';
import { FINAL, NAPISY_OD, ZEJSCIE } from '../przebieg';
import { miedzy, wejscie } from '../ruch';
import { SCENY, chwila } from '../scenariusz';
import type { Zdanie } from '../teksty';
import { FILM, FONT, KOLOR, NAPIS } from '../tokeny';

export const Zdania = ({ s }: { s: number }) => {
  const t = useT();
  const wstaw = useWstaw();
  const wszystkie = SCENY.flatMap(({ id }) => t.napisy[id].map((zdanie: Zdanie, i) => {
    const od = NAPISY_OD[id][i];
    if (od === undefined) throw new Error(`a sentence of ${id} without its second`);
    return { klucz: `${id}-${i}`, zdanie, od: chwila(id, od) };
  }));
  return (
    <>
      {wszystkie.map(({ klucz, zdanie, od }, i) => {
        const koniec = (wszystkie[i + 1]?.od ?? FINAL) - ZEJSCIE;
        if (s < od || s > koniec + ZEJSCIE) return null;
        const k = wejscie(s, od, 0.6);
        return (
          <p key={klucz} data-w-kadrze={NAPIS.wysokosc} style={{ position: 'absolute', left: NAPIS.brzeg, right: NAPIS.brzeg, top: NAPIS.gora, width: FILM.width - 2 * NAPIS.brzeg, margin: 0, fontFamily: FONT, fontWeight: 800, fontSize: 62, lineHeight: '72px', letterSpacing: '-0.025em', color: KOLOR.krem, transform: `translateY(${miedzy(18, 0, k)}px)`, opacity: k * (1 - wejscie(s, koniec, ZEJSCIE)) }}>
            {wstaw(zdanie[0], FAKTY_FILMU)}{zdanie[1] ? <><br /><span style={{ color: KOLOR.cichy }}>{wstaw(zdanie[1], FAKTY_FILMU)}</span></> : null}
          </p>
        );
      })}
    </>
  );
};
