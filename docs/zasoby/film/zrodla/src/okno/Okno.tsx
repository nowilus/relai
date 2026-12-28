// The Claude Code window of the film: the chat, the three bars above the box, the RelAI panel beside it. One window for the whole
// day; what stands in it at second `s` says przebieg.ts. The frame of the window is the page's (site/css/okno.css).
import type { ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { useJezyk, useT, useWstaw } from '../jezyk';
import { FAKTY_FILMU } from '../dane/fakty-filmu';
import { KARTY, PANEL, PASKI, ROZMOWA, jasnosc, sekunda, teraz } from '../przebieg';
import { miedzy, przejazd, wejscie } from '../ruch';
import { FONT, KOLOR, OKNO } from '../tokeny';
import { Cel } from './Cel';
import { KartaLimitu, KartaStartu, Miejsce } from './Karty';
import { rozmiar } from './Rysunek';
import { Zmiana } from './Zmiana';

const ZAKLADKI = 62; // px of a tab's drawing that hold the tabs; a card of the panel opens under them
const OTWARCIE = 0.45;

/** How far a card is open: 0 closed, 1 open. */
const otwarta = (s: number, karta: keyof typeof KARTY): number => {
  const { od, do: koniec } = KARTY[karta];
  return wejscie(s, sekunda(od), OTWARCIE) * (1 - wejscie(s, sekunda(koniec), OTWARCIE));
};

/** **words** between stars are bold. */
const Slowa = ({ children }: { children: string }): ReactNode =>
  children.split('**').map((czesc, i) => (i % 2 ? <b key={i} style={{ color: KOLOR.krem, fontWeight: 800 }}>{czesc}</b> : czesc));

const Wypowiedz = ({ kto, tekst, k, pierwsza }: { kto: 'ja' | 'relai', tekst: string, k: number, pierwsza: boolean }) => (
  <div style={{ display: 'grid', gridTemplateRows: `${k}fr`, flexShrink: 0 }}>
    <div style={{ minHeight: 0, overflow: 'hidden' }}>
      <div style={{ transform: `translateY(${miedzy(10, 0, k)}px)`, opacity: k, paddingTop: 14 }}>
        {kto === 'ja' ? (
          <div style={{ width: 'fit-content', marginLeft: 'auto', padding: '9px 18px', borderRadius: '18px 18px 6px', background: KOLOR.dymek, color: KOLOR.krem, fontWeight: 700 }}>{tekst}</div>
        ) : (
          <div style={{ position: 'relative', paddingLeft: 46, minHeight: 32, color: KOLOR.odpowiedz }}>
            {pierwsza ? <Img src={staticFile('znak/logo.svg')} style={{ position: 'absolute', left: 0, top: -3, height: 33 }} /> : null}
            <Slowa>{tekst}</Slowa>
          </div>
        )}
      </div>
    </div>
  </div>
);

const Rozmowa = ({ s }: { s: number }) => {
  const t = useT();
  const wstaw = useWstaw();
  const juz = ROZMOWA.filter((w) => sekunda(w.kiedy) <= s);
  return (
    <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '0 30px 18px', fontSize: 18, lineHeight: '26px' }}>
      {juz.map((w, i) => (
        <Wypowiedz key={w.co} kto={w.kto} tekst={wstaw(t.rozmowa[w.co], FAKTY_FILMU)} k={wejscie(s, sekunda(w.kiedy), 0.45)} pierwsza={juz[i - 1]?.kto !== 'relai'} />
      ))}
    </div>
  );
};

/** The box: a sentence typed letter by letter, else the words an empty box says. */
const Pole = ({ s }: { s: number }) => {
  const t = useT();
  const wstaw = useWstaw();
  const pisana = ROZMOWA.find((w) => w.pisze && s >= sekunda(w.kiedy) - w.pisze - 0.2 && s < sekunda(w.kiedy));
  const calosc = pisana ? wstaw(t.rozmowa[pisana.co], FAKTY_FILMU) : '';
  const litery = pisana?.pisze ? Math.floor(Math.min(1, Math.max(0, (s - sekunda(pisana.kiedy) + pisana.pisze + 0.2) / pisana.pisze)) * calosc.length) : 0;
  return (
    <div style={{ marginTop: 10, padding: '9px 2px 4px', borderTop: `1px solid ${KOLOR.linia}`, height: 40, boxSizing: 'border-box', fontSize: 18, lineHeight: '24px', color: pisana ? KOLOR.krem : KOLOR.cichy, whiteSpace: 'nowrap' }}>
      {pisana ? calosc.slice(0, litery) : null}
      {pisana ? <i style={{ display: 'inline-block', width: 2, height: 20, marginLeft: 2, verticalAlign: '-3px', background: KOLOR.pomarancz }} /> : t.okno.pole}
    </div>
  );
};

const Czat = ({ s }: { s: number }) => {
  const jezyk = useJezyk();
  const paski = teraz(PASKI, s);
  const wysokosc = miedzy(rozmiar(jezyk, paski.przedtem ?? paski.co).height, rozmiar(jezyk, paski.co).height, wejscie(s, paski.od, 0.5));
  return (
    <div style={{ width: OKNO.czat, opacity: jasnosc('czat', s, przejazd), display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <Rozmowa s={s} />
      <Miejsce k={otwarta(s, 'limit')}><KartaLimitu s={s} /></Miejsce>
      <div style={{ margin: '0 16px 16px', padding: '14px 17px 6px', border: `1px solid ${KOLOR.obrys}`, borderRadius: 18, background: KOLOR.glebia }}>
        <div style={{ height: wysokosc }}><Zmiana chwila={paski} s={s} /></div>
        <Pole s={s} />
      </div>
    </div>
  );
};

const Panel = ({ s }: { s: number }) => {
  const jezyk = useJezyk();
  const co = teraz(PANEL, s);
  const guzik = rozmiar(jezyk, 'teraz-gotowe').guzik;
  if (!guzik) throw new Error('the drawing "teraz-gotowe" has no button');
  return (
    <div style={{ width: OKNO.panel, opacity: jasnosc('panel', s, przejazd), boxSizing: 'border-box', padding: '14px 20px 0', borderLeft: `1px solid ${KOLOR.linia}`, background: KOLOR.panel, overflow: 'hidden' }}>
      <div style={{ height: ZAKLADKI, overflow: 'hidden' }}><Zmiana chwila={co} s={s} /></div>
      <Miejsce k={otwarta(s, 'start')}><KartaStartu s={s} /></Miejsce>
      <div style={{ position: 'relative' }}>
        <div style={{ overflow: 'hidden' }}><div style={{ marginTop: -ZAKLADKI }}><Zmiana chwila={co} s={s} /></div></div>
        <Cel cel="uruchom" s={s} style={{ position: 'absolute', left: guzik.x, top: guzik.y - ZAKLADKI, width: guzik.width, height: guzik.height }} />
      </div>
    </div>
  );
};

export const Okno = ({ s }: { s: number }) => {
  const t = useT();
  return (
    <div style={{ width: OKNO.width, height: OKNO.height, display: 'flex', flexDirection: 'column', overflow: 'hidden', border: `1px solid ${KOLOR.obrys}`, borderRadius: 22, background: KOLOR.karta, boxShadow: '0 40px 90px -20px #000, 0 0 0 6px #ffffff08', fontFamily: FONT, fontWeight: 550 }}>
      <div style={{ height: OKNO.belka, flexShrink: 0, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 8, padding: '0 20px', borderBottom: `1px solid ${KOLOR.linia}`, background: KOLOR.glebia, fontSize: 16, color: KOLOR.cichy }}>
        {[0, 1, 2].map((i) => <i key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: '#ffffff24' }} />)}
        <b style={{ marginLeft: 10, color: KOLOR.krem, fontWeight: 800 }}>{t.okno.projekt}</b><span>{t.okno.przyklad}</span>
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex' }}><Czat s={s} /><Panel s={s} /></div>
    </div>
  );
};
