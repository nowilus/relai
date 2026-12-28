// RelAI film: draws the product window for every moment of the film's day (src/dane/dzien.mjs), Polish and English, with the
// code of the page (site/narzedzia/okno.mjs), which draws with the mods' own functions from core/panel. The drawings go to
// public/okno/ (outside git); src/dane/okno.json keeps the size and the sum of each, the words of the two cards, and which commands
// and tabs the window shows: tests and the release report see there when the panel and the film part ways.
// `node skrypty/dzien.mjs` draws from the working tree, for work on the film; before a render skrypty/kotwica.mjs draws from the anchor.
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { wejscie } from './manifest.mjs';
import { slowaKart } from './slowa.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO = resolve(HERE, '../../../../..');
const FILM = 'docs/zasoby/film/zrodla';
const RYSUNKI_DO = resolve(HERE, '../public/okno');
export const SPIS = resolve(HERE, '../src/dane/okno.json');
/** CSS px of the drawings: the widths the page's own tests draw. */
export const SZEROKOSC = Object.freeze({ paski: 640, panel: 520 });
const JEZYKI = Object.freeze(['pl', 'en']);

const sha = (tekst) => createHash('sha256').update(tekst).digest('hex');
const plik = (repo, ...parts) => import(pathToFileURL(join(repo, ...parts)).href);

/** One drawing of the day. `core` and `okno` come from the repository the film draws from. */
export function narysuj({ okno, core }, jezyk, co, dane) {
  if (co === 'paski') return okno.barsDrawing(core, jezyk, SZEROKOSC.paski, dane);
  return okno.tabDrawing(core, jezyk, co, SZEROKOSC.panel, dane);
}

export async function narzedzia(repo = REPO) {
  const okno = await plik(repo, 'site', 'narzedzia', 'okno.mjs');
  const { headingText } = await plik(repo, 'core', 'panel', 'headings.mjs');
  return { okno, core: await okno.loadCore(repo), headingText, ...(await plik(repo, FILM, 'src', 'dane', 'dzien.mjs')) };
}

/** The parts of the consent card the panel draws: its heading and the two buttons. */
function czesciKarty({ okno, core, headingText }, jezyk) {
  core.setLanguage(jezyk);
  try {
    const tr = okno.strictTranslator(core);
    const czesci = {
      'karta-naglowek': core.heading(SZEROKOSC.panel, { icon: core.PANEL_ICONS.question, title: headingText('confirm'), count: '', isOpen: null }),
      'guzik-tak': core.drawnButton({ label: tr('Tak'), icon: 'yes', role: 'main' }),
      'guzik-nie': core.drawnButton({ label: tr('Nie'), icon: 'no', role: 'stop' }),
    };
    return Object.entries(czesci).map(([nazwa, r]) => ({ jezyk, nazwa, width: r.width, height: r.height, svg: okno.darkOnly(r.svg) }));
  } finally { core.setLanguage('pl'); }
}

/** In "Teraz" the pieces stand: tabs, scene, card, its button (nowTab in okno.mjs). */
const GUZIK_ETAPU = 3;

/** Every drawing and the list of them the film reads. */
export async function dzien(repo = REPO) {
  const n = await narzedzia(repo);
  const lista = JEZYKI.flatMap((jezyk) => [
    ...n.RYSUNKI.map(({ nazwa, pora, co }) => {
      const { places, ...r } = narysuj(n, jezyk, co, n.DZIEN[pora]);
      return { jezyk, nazwa, ...r, ...(co === 'now' && !n.DZIEN[pora].IS_ASKED ? { guzik: places[GUZIK_ETAPU] } : {}) };
    }),
    ...czesciKarty(n, jezyk),
  ]);
  const jednego = (jezyk) => Object.fromEntries(lista.filter((r) => r.jezyk === jezyk).map((r) => [r.nazwa, { width: r.width, height: r.height, sha256: sha(r.svg), ...(r.guzik ? { guzik: r.guzik } : {}) }]));
  return {
    lista,
    json: {
      zrodlo: 'skrypty/dzien.mjs: src/dane/dzien.mjs narysowany przez site/narzedzia/okno.mjs i core/panel; karty: stageCard (core/panel) i cardDue (cache-keeper)',
      rysunki: Object.fromEntries(JEZYKI.map((j) => [j, jednego(j)])),
      komendy: (await wejscie(repo)).shown,
      zakladki: Object.values(n.okno.TAB_LABELS),
      karty: await slowaKart(repo, n.DZIEN),
    },
  };
}

/** Saves the drawings and the list. */
export function zapisz({ lista, json }) {
  rmSync(RYSUNKI_DO, { recursive: true, force: true });
  for (const r of lista) {
    mkdirSync(join(RYSUNKI_DO, r.jezyk), { recursive: true });
    writeFileSync(join(RYSUNKI_DO, r.jezyk, `${r.nazwa}.svg`), r.svg);
  }
  writeFileSync(SPIS, `${JSON.stringify(json, null, 2)}\n`);
  return lista.length;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.stdout.write(`dzień: ${zapisz(await dzien())} rysunków okna z bieżącego drzewa\n`);
}
