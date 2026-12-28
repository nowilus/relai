// The two cards that wait for the person. The words are the product's (src/dane/okno.json, skrypty/slowa.mjs): the card of a
// stage as the panel shows it (confirmCard in panel/hooks/pane-parts.tsx), and the card of the limit as Claude Code asks.
import type { ReactNode } from 'react';
import spis from '../dane/okno.json';
import { useJezyk } from '../jezyk';
import { KOLOR } from '../tokeny';
import { Cel } from './Cel';
import { Rysunek } from './Rysunek';

/** Room that opens for a card and closes after it. */
export const Miejsce = ({ k, children }: { k: number, children: ReactNode }) => (k <= 0 ? null : (
  <div style={{ display: 'grid', gridTemplateRows: `${k}fr`, opacity: k }}>
    <div style={{ minHeight: 0, overflow: k < 1 ? 'hidden' : 'visible' }}>{children}</div>
  </div>
));

export const KartaStartu = ({ s }: { s: number }) => {
  const karta = spis.karty[useJezyk()].start;
  return (
    <div style={{ paddingBottom: 14 }}>
      <Rysunek nazwa="karta-naglowek" />
      <div style={{ marginTop: 6, padding: '14px 18px 16px', border: `1.5px solid ${KOLOR.pomarancz}`, borderRadius: 14, background: '#171b28', fontSize: 16, lineHeight: '24px', color: KOLOR.krem }}>
        <div style={{ color: KOLOR.pomarancz, fontWeight: 800, fontSize: 18 }}>{karta.tytul}</div>
        <div style={{ margin: '6px 0 12px' }}>
          {karta.fakty.map((f) => (
            <div key={f.label} style={{ display: 'grid', gridTemplateColumns: '116px 1fr' }}><b style={{ color: KOLOR.cichy }}>{f.label}</b><span>{f.value}</span></div>
          ))}
        </div>
        <div style={{ fontWeight: 800, fontSize: 19, marginBottom: 10 }}>{karta.pytanie}</div>
        <div style={{ display: 'flex', gap: 18, transform: 'scale(1.25)', transformOrigin: '0 0', height: 30 }}>
          <Cel cel="tak" s={s}><Rysunek nazwa="guzik-tak" /></Cel>
          <Rysunek nazwa="guzik-nie" />
        </div>
      </div>
    </div>
  );
};

const ZAPIS = 1; // the second answer of the card: "Zapisz pracę teraz"

export const KartaLimitu = ({ s }: { s: number }) => {
  const karta = spis.karty[useJezyk()].limit;
  return (
    <div style={{ margin: '0 16px 12px', padding: '14px 18px 16px', border: `1px solid ${KOLOR.obrys}`, borderRadius: 18, background: '#171b28', fontSize: 16, lineHeight: '24px', color: KOLOR.odpowiedz }}>
      <span style={{ display: 'inline-block', padding: '1px 10px', borderRadius: 8, background: KOLOR.pole, color: KOLOR.krem, fontWeight: 750, fontSize: 14 }}>{karta.naglowek}</span>
      <div style={{ margin: '6px 0 10px' }}>{karta.zdania.join(' ')} <b style={{ color: KOLOR.krem }}>{karta.pytanie}</b></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr 1.25fr', gap: 10 }}>
        {karta.przyciski.map((slowa, i) => {
          const guzik = <div style={{ padding: '9px 6px', borderRadius: 11, textAlign: 'center', whiteSpace: 'nowrap', fontWeight: 750, background: i === ZAPIS ? KOLOR.krem : KOLOR.pole, color: i === ZAPIS ? '#17110a' : KOLOR.krem }}>{slowa}</div>;
          return i === ZAPIS ? <Cel key={slowa} cel="zapisz" s={s}>{guzik}</Cel> : <div key={slowa}>{guzik}</div>;
        })}
      </div>
    </div>
  );
};
