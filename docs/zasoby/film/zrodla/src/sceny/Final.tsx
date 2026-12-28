// The end: the mark, what RelAI promises, what it is and where to find it.
import { Img, staticFile } from 'remotion';
import { FAKTY_FILMU } from '../dane/fakty-filmu';
import { useT, useWstaw } from '../jezyk';
import { miedzy, wejscie } from '../ruch';
import { FONT, KOLOR } from '../tokeny';

export const Final = ({ s, od }: { s: number, od: number }) => {
  const { final } = useT();
  const wstaw = useWstaw();
  if (s < od) return null;
  const krok = (i: number) => { const k = wejscie(s, od + i * 0.22, 0.7); return { opacity: k, transform: `translateY(${miedzy(22, 0, k)}px)` }; };
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 84, padding: '0 150px', fontFamily: FONT, color: KOLOR.krem }}>
      <Img src={staticFile('znak/logo.webp')} style={{ height: 640, ...krok(0) }} />
      <div>
        <h1 data-w-kadrze style={{ margin: 0, fontSize: 104, lineHeight: '108px', fontWeight: 800, letterSpacing: '-0.035em', ...krok(1) }}>{final.haslo[0]}<br />{final.haslo[1]}</h1>
        <p data-w-kadrze style={{ margin: '34px 0 0', fontSize: 38, lineHeight: '52px', fontWeight: 600, color: KOLOR.tekst, textWrap: 'balance', ...krok(2) }}>{wstaw(final.czym, FAKTY_FILMU)}</p>
        <p data-w-kadrze style={{ margin: '26px 0 0', fontSize: 46, lineHeight: '56px', fontWeight: 800, color: KOLOR.pomarancz, ...krok(3) }}>{final.adres}</p>
      </div>
    </div>
  );
};
