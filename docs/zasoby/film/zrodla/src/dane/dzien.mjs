// The day of the film: the bookshop of the RelAI page (site/narzedzia/okno-dane.mjs) at a few moments between the morning and
// the evening. It is a sample project and the frame says so ("projekt przykładowy"). Every number of the product window
// is written here or in that file, and nowhere else: the drawings are made from it (skrypty/dzien.mjs) and the words of the
// chat are checked against it (testy/fakty.test.mjs). No numbers of a real person or a real project.
import * as SKLEP from '../../../../../../site/narzedzia/okno-dane.mjs';

/** The bars' measures at one moment. `used` is what the app counts (percent used); the drawing shows what is left. */
function miary({ cache, five, reset, week, ctx, cost }) {
  const zostalo = (used) => (100 - used) / 100;
  const godziny = Math.floor(reset / 60);
  const nowe = {
    cache: { value: `${cache} min`, left: cache / 60 },
    five: { value: `${five} %`, left: zostalo(five), tone: five > 90 ? 'bad' : 'ok' },
    reset: { value: godziny ? `${godziny} h ${reset % 60} min` : `${reset} min`, minutes: reset },
    week: { value: `${week} %`, left: zostalo(week) },
    ctx: { value: `${ctx * 5}k · ${ctx} %`, left: zostalo(ctx) }, // of a context of 500k tokens
    cost: { value: `$${cost.toFixed(2)}` },
  };
  return SKLEP.MEASURES.map((m) => ({ ...m, ...nowe[m.name] }));
}

/** The costs of the session: its parts add up to it. */
function koszty(E3, E4, poza, calls) {
  const zaokr = (n) => Math.round(n * 100) / 100;
  const session = zaokr(E3 + E4 + poza);
  const stages = [{ id: 'E3', usd: E3, calls: calls[0] }, { id: 'E4', usd: E4, calls: calls[1] }, { id: '', usd: poza, calls: calls[2] }].filter((s) => s.usd > 0);
  return { ...SKLEP.COSTS, session, stage: E4 || E3, today: session, project: zaokr(12.76 + session), calls: calls.reduce((a, b) => a + b, 0), stages };
}

const status = (E3, E4) => SKLEP.SAMPLE_STATUS.replace('| E3 | Płatności kartą | W TOKU |', `| E3 | Płatności kartą | ${E3} |`).replace('| E4 | Zwroty | OCZEKUJE |', `| E4 | Zwroty | ${E4} |`);
const zmienione = (ile) => Object.fromEntries(Object.entries(SKLEP.DOCS).map(([lang, docs]) => [lang, docs.slice(0, ile)]));

/** The checks of the stages the day goes through, word for word those of the page (site/tresc/*.json). */
export const PUNKTY = Object.freeze({
  odrzucona: { pl: 'Płatność odrzucona', en: 'Payment declined' },
  kwota: { pl: 'Kwota na karcie równa sumie w koszyku', en: 'The charge equals the cart total' },
  zwrot: { pl: 'Zwrot całości i jednej książki', en: 'Refund of the whole order and of one book' },
  widzi: { pl: 'Klient widzi, na czym stoi zwrot', en: 'The customer sees where the refund stands' },
});

const pora = (zmiany) => Object.freeze({ ...SKLEP, AGENTS: [], FINISHED_AGENTS: 0, ...zmiany });
const E4_W_TOKU = status('ZREALIZOWANY 2026-12-28', 'W TOKU');

/** The moments, in the order of the film; `pytanie` is `gotowe` while the card waits for an answer. */
export const DZIEN = Object.freeze({
  rano: pora({
    PROGRESS: { done: 3, total: 5, next: PUNKTY.odrzucona }, DOCS: zmienione(0),
    MEASURES: miary({ cache: 59, five: 3, reset: 292, week: 38, ctx: 6, cost: 0.21 }), COSTS: koszty(0.21, 0, 0, [4, 0, 0]),
  }),
  praca: pora({
    PROGRESS: { done: 3, total: 5, now: PUNKTY.odrzucona }, DOCS: zmienione(1), AGENTS: SKLEP.AGENTS,
    MEASURES: miary({ cache: 57, five: 19, reset: 192, week: 41, ctx: 18, cost: 1.84 }), COSTS: koszty(1.84, 0, 0, [37, 0, 0]),
  }),
  pracaDalej: pora({
    PROGRESS: { done: 4, total: 5, now: PUNKTY.kwota }, DOCS: zmienione(2), AGENTS: SKLEP.AGENTS,
    MEASURES: miary({ cache: 58, five: 34, reset: 151, week: 43, ctx: 24, cost: 3.12 }), COSTS: koszty(3.12, 0, 0, [61, 0, 0]),
  }),
  gotowe: pora({
    SAMPLE_STATUS: status('ZREALIZOWANY 2026-12-28', 'GOTOWY DO STARTU'), PROGRESS: { done: 0, total: 3, next: PUNKTY.zwrot }, DOCS: zmienione(3),
    MEASURES: miary({ cache: 59, five: 47, reset: 118, week: 45, ctx: 29, cost: 4.05 }), COSTS: koszty(4.05, 0, 0, [78, 0, 0]),
  }),
  pytanie: pora({
    IS_ASKED: true, SAMPLE_STATUS: status('ZREALIZOWANY 2026-12-28', 'GOTOWY DO STARTU'), PROGRESS: { done: 0, total: 3, next: PUNKTY.zwrot }, DOCS: zmienione(3),
    MEASURES: miary({ cache: 59, five: 47, reset: 118, week: 45, ctx: 29, cost: 4.05 }), COSTS: koszty(4.05, 0, 0, [78, 0, 0]),
  }),
  zwroty: pora({
    SAMPLE_STATUS: E4_W_TOKU, PROGRESS: { done: 0, total: 3, now: PUNKTY.zwrot }, DOCS: zmienione(3), AGENTS: [{ ...SKLEP.AGENTS[0], act: { pl: 'Szuka „zwrot”', en: 'Searches “refund”' } }],
    // half of each limit: the bars say what is used, "Koszty" what is left, and the viewer of the film sees one figure
    MEASURES: miary({ cache: 58, five: 50, reset: 95, week: 50, ctx: 31, cost: 5.3 }), COSTS: koszty(4.05, 1.25, 0, [78, 21, 0]),
  }),
  limit: pora({
    SAMPLE_STATUS: E4_W_TOKU, PROGRESS: { done: 2, total: 3, now: PUNKTY.widzi }, DOCS: zmienione(4),
    MEASURES: miary({ cache: 56, five: 92, reset: 48, week: 52, ctx: 38, cost: 7.4 }), COSTS: koszty(4.05, 3.35, 0, [78, 55, 0]),
  }),
  wieczor: pora({
    SAMPLE_STATUS: E4_W_TOKU, PROGRESS: { done: 2, total: 3, next: PUNKTY.widzi }, DOCS: zmienione(5),
    MEASURES: miary({ cache: 59, five: 11, reset: 246, week: 53, ctx: 41, cost: 7.92 }), COSTS: koszty(4.05, 3.55, 0.32, [78, 59, 9]),
  }),
});

/** What the film draws: the bars at every moment, and the tabs it opens. The names are those of the files. */
export const RYSUNKI = Object.freeze([
  ...Object.keys(DZIEN).filter((p) => p !== 'pytanie').map((p) => ({ nazwa: `paski-${p}`, pora: p, co: 'paski' })),
  { nazwa: 'teraz-rano', pora: 'rano', co: 'now' },
  { nazwa: 'teraz-praca', pora: 'praca', co: 'now' },
  { nazwa: 'teraz-pracaDalej', pora: 'pracaDalej', co: 'now' },
  { nazwa: 'teraz-gotowe', pora: 'gotowe', co: 'now' },
  { nazwa: 'teraz-pytanie', pora: 'pytanie', co: 'now' },
  { nazwa: 'teraz-zwroty', pora: 'zwroty', co: 'now' },
  { nazwa: 'teraz-limit', pora: 'limit', co: 'now' },
  { nazwa: 'mapa-gotowe', pora: 'gotowe', co: 'map' },
  { nazwa: 'komendy', pora: 'zwroty', co: 'commands' },
  { nazwa: 'koszty', pora: 'zwroty', co: 'costs' },
  { nazwa: 'dokumenty', pora: 'wieczor', co: 'docs' },
]);

const fakt = (wartosc, zrodlo) => Object.freeze({ wartosc, zrodlo });
/** The figures the chat says, from the same day the drawings are made of. */
export const FAKTY = Object.freeze({
  etap: fakt('E3', 'dane/dzien.mjs: etap W TOKU rano'),
  etapDalej: fakt('E4', 'dane/dzien.mjs: etap GOTOWY DO STARTU w porze gotowe'),
  gotowe: fakt(DZIEN.rano.PROGRESS.done, 'dane/dzien.mjs: DZIEN.rano.PROGRESS.done'),
  punkty: fakt(DZIEN.rano.PROGRESS.total, 'dane/dzien.mjs: DZIEN.rano.PROGRESS.total'),
});
