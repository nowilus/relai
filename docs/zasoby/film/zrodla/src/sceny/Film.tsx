// The whole film: the morning picture, the day in one window, the evening picture and the mark. One clock for all of it, so the
// camera and the window go through the scenes without a cut.
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonty';
import type { Jezyk } from '../fakty';
import { ZJezykiem } from '../jezyk';
import { KontrolaUkladu } from '../kontrola';
import type { Kontrola } from '../kontrola';
import { Okno } from '../okno/Okno';
import { FINAL, KAMERA, UJECIA, teraz } from '../przebieg';
import { miedzy, przejazd, wejscie } from '../ruch';
import { chwila } from '../scenariusz';
import { FILM, KOLOR, NAPIS, OKNO } from '../tokeny';
import { Final } from './Final';
import { Obraz } from './Obraz';
import { Zdania } from './Zdania';

const SRODEK = { x: FILM.width / 2, y: (NAPIS.wysokosc + FILM.height) / 2 } as const;

const Kamera = ({ s }: { s: number }) => {
  const u = teraz(KAMERA, s);
  const [a, b] = [UJECIA[u.przedtem ?? u.co], UJECIA[u.co]];
  const k = u.przedtem ? przejazd(s, u.od) : 1;
  const zoom = miedzy(a.zoom, b.zoom, k);
  const x = SRODEK.x - miedzy(a.x, b.x, k) * zoom;
  const y = SRODEK.y - NAPIS.wysokosc - miedzy(a.y, b.y, k) * zoom;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: OKNO.width, height: OKNO.height, transformOrigin: '0 0', transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${zoom.toFixed(5)})` }}>
      <Okno s={s} />
    </div>
  );
};

const Dzien = ({ s }: { s: number }) => {
  const [od, koniec] = [chwila('start', 0), chwila('jutro', 0)];
  if (s < od || s > koniec + 0.6) return null;
  const k = wejscie(s, od, 0.9);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: NAPIS.wysokosc, bottom: 0, overflow: 'hidden', opacity: k * (1 - wejscie(s, koniec, 0.6)), transform: `translateY(${miedzy(60, 0, k)}px)`, maskImage: 'linear-gradient(#0000, #000 26px)' }}>
      <Kamera s={s} />
    </div>
  );
};

/** The page's ribbon of colour: whole under the mark, and above the window only behind the sentence. */
const Wstega = ({ s }: { s: number }) => {
  const k = wejscie(s, FINAL, 0.9);
  const zanik = `linear-gradient(#000 ${miedzy(12, 40, k)}%, #0000 ${miedzy(28, 88, k)}%)`;
  return <Img src={staticFile('obrazy/wstega.webp')} style={{ position: 'absolute', right: 0, top: -40, width: 1500, opacity: 0.55, maskImage: `linear-gradient(90deg, #0000 12%, #000 60%), ${zanik}`, maskComposite: 'intersect' }} />;
};

/** `kontrola` measures the layout instead of showing it (skrypty/kontrola.mjs). */
export const Film = ({ jezyk = 'pl', kontrola = false }: { jezyk?: Jezyk, kontrola?: Kontrola }) => {
  const s = useCurrentFrame() / useVideoConfig().fps;
  return (
    <ZJezykiem jezyk={jezyk}>
      <AbsoluteFill style={{ background: KOLOR.tlo }}>
        <Audio src={staticFile('muzyka/relai.wav')} />
        <Wstega s={s} />
        <Obraz plik="poranek.webp" s={s} od={0} do={chwila('start', 0.4)} />
        <Dzien s={s} />
        <Obraz plik="wieczor.webp" s={s} od={chwila('jutro', 0)} do={FINAL + 0.5} />
        <Zdania s={s} />
        <Final s={s} od={FINAL + 0.2} />
        {kontrola ? <KontrolaUkladu tryb={kontrola} /> : null}
      </AbsoluteFill>
    </ZJezykiem>
  );
};
