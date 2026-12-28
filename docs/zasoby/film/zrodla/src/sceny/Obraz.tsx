// A whole picture as a scene (docs/zasoby/film/obrazy/): it comes out of the dark, the camera moves in slowly, and the upper
// part is dimmed for the sentence. The picture is one piece; nothing is laid on it and nothing moves over it.
import { Img, staticFile } from 'remotion';
import { miedzy, wejscie } from '../ruch';
import { KOLOR } from '../tokeny';

export const Obraz = ({ plik, s, od, do: koniec }: { plik: string, s: number, od: number, do: number }) => {
  if (s < od || s > koniec) return null;
  const widac = Math.min(wejscie(s, od, 0.9), 1 - wejscie(s, koniec - 0.7, 0.7));
  const zblizenie = miedzy(1, 1.1, (s - od) / (koniec - od));
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: widac, background: KOLOR.tlo }}>
      <Img src={staticFile(`obrazy/${plik}`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zblizenie.toFixed(5)})`, transformOrigin: '65% 65%' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(#090b11e6, #090b1199 24%, #090b1100 48%)' }} />
    </div>
  );
};
