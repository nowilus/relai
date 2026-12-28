// The look of the film (plan NOWY_WYGLAD, E7): the values of the RelAI page (site/css/podstawa.css, docs/zasoby/STRONA/REGULY.md),
// so the page and the film are one thing. The product window has no colour of its own here: core/panel draws it.

export const FILM = { width: 1920, height: 1080, fps: 30 } as const;

export const KOLOR = {
  tlo: '#090b11',
  karta: '#10131c',
  glebia: '#0c0f17',
  panel: '#0e111a',
  linia: '#ffffff17',
  obrys: '#ffffff26',
  krem: '#fff4e2',
  tekst: '#b9c1d1',
  cichy: '#959fb4',
  pomarancz: '#ff8a2b',
  dymek: '#262c3d',
  pole: '#232939',
  odpowiedz: '#d6dce8',
} as const;

export const FONT = "Nunito, 'Segoe UI', sans-serif";

/** The product window in CSS px, before the camera. */
export const OKNO = { width: 1270, height: 640, belka: 46, czat: 710, panel: 560 } as const;

/** The upper part of the frame belongs to the sentence; the window never enters it. */
export const NAPIS = { gora: 64, wysokosc: 236, brzeg: 96 } as const;
