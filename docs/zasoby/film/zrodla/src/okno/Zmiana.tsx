// A drawing that gives way to the next one: a short cross-fade in the same place.
import { wejscie } from '../ruch';
import { Rysunek } from './Rysunek';

export type Chwila = { co: string, przedtem: string | null, od: number };
const BLYSK = 0.35;

export const Zmiana = ({ chwila, s }: { chwila: Chwila, s: number }) => {
  const k = chwila.przedtem && chwila.przedtem !== chwila.co ? wejscie(s, chwila.od, BLYSK) : 1;
  return (
    <div style={{ position: 'relative' }}>
      {k < 1 && chwila.przedtem ? <div key={chwila.przedtem} style={{ position: 'absolute', inset: 0, opacity: 1 - k }}><Rysunek nazwa={chwila.przedtem} /></div> : null}
      <div key={chwila.co} style={{ opacity: k }}><Rysunek nazwa={chwila.co} /></div>
    </div>
  );
};
