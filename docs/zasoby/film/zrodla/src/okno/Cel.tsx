// What the pointer presses: the target sinks a little at the press, the pointer comes just before it and leaves after.
import type { CSSProperties, ReactNode } from 'react';
import { KLIKI, sekunda } from '../przebieg';
import type { Cel as IdCelu } from '../przebieg';
import { miedzy, wejscie } from '../ruch';

const DOJAZD = 0.8;
const ODEJSCIE = 0.35;

const Strzalka = () => (
  <svg width={26} height={30} viewBox="0 0 26 30" style={{ display: 'block', filter: 'drop-shadow(0 3px 5px #000a)' }}>
    <path d="M3 2l19 14.5-9 1.2-5 8.3z" fill="#fff" stroke="#12100c" strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

export const Cel = ({ cel, s, children, style }: { cel: IdCelu, s: number, children?: ReactNode, style?: CSSProperties }) => {
  const klik = KLIKI.find((k) => k.cel === cel);
  if (!klik) throw new Error(`no press for ${cel}`);
  const kiedy = sekunda(klik.kiedy);
  const jest = s > kiedy - DOJAZD && s < kiedy + 0.25 + ODEJSCIE;
  const blisko = wejscie(s, kiedy - DOJAZD, DOJAZD - 0.1);
  const nacisk = Math.max(0, 1 - Math.abs(s - kiedy) / 0.12);
  return (
    <div style={{ position: 'relative', ...style }}>
      <div style={{ transform: `scale(${1 - 0.04 * nacisk})` }}>{children}</div>
      {jest ? (
        <div style={{ position: 'absolute', zIndex: 5, left: `calc(50% + ${miedzy(150, 0, blisko)}px)`, top: `calc(50% + ${miedzy(110, 0, blisko)}px)`, transform: `scale(${1 - 0.14 * nacisk})`, transformOrigin: '3px 2px', opacity: Math.min(blisko * 3, 1 - wejscie(s, kiedy + 0.25, ODEJSCIE)) }}>
          <Strzalka />
        </div>
      ) : null}
    </div>
  );
};
