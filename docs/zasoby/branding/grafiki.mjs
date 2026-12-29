// RelAI branding: the icon, the banner and the diagram as drawings, in the look of the bars and the panel (NOWY_WYGLAD E5).
// The letters are Nunito outlines and the icons are the panel's own, so a file carries no font and looks the same
// everywhere GitHub shows it. Pure functions; zbuduj.js writes the files, obrazy.mjs the pictures.
import { COMMAND_ICONS } from '../../../plugin/core/panel/icons-commands.mjs'
import { PANEL_ICONS } from '../../../plugin/core/panel/icons-panel.mjs'
import { isDrawable, measure } from '../../../plugin/core/panel/drawntext.mjs'
import { INK, VARS, n, pen } from '../../../plugin/core/panel/trailkit.mjs'

/** @typedef {{ width: number, height: number, paths: readonly (readonly [string, string])[] }} Art */

// One look on every ground: GitHub shows a file as a picture, which hears the system's colours and not the page's
const C = Object.freeze({
  sky: '#1b2436', glow: '#26334c', edge: '#3a4864', card: '#222d43', road: '#7c8aa5', turf: VARS.turf[0], ground: VARS.ground[0],
  words: '#f7f4ec', soft: '#c9cfdc', amber: '#ffc861', teal: '#8fe9f5',
})

/** An art drawn once as itself, by its middle and height. @param {Art} art @param {number} cx @param {number} cy @param {number} h */
const place = (art, cx, cy, h) => {
  const k = h / art.height
  const at = `translate(${n(cx - (art.width * k) / 2)} ${n(cy - h / 2)}) scale(${k.toFixed(4)})`
  return `<g transform="${at}" stroke-width="1.7" stroke-linejoin="round" fill-rule="evenodd">${art.paths.map(([c, d]) => `<path fill="${c}" stroke="${c}" d="${d}"/>`).join('')}</g>`
}
/** The size an art takes in a square: a wide one is bounded by its width. @param {Art} art @param {number} side */
const within = (art, side) => Math.min(side, (side * art.height) / art.width)

const road = (/** @type {string} */ d, w = 15) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 7}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C.road}" stroke-width="${w}" stroke-linecap="round"/>`
  + `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-dasharray="11 13" stroke-linecap="round"/>`
const stop = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {string} */ hue) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.card}" stroke="${INK}" stroke-width="5"/>`
  + `<circle cx="${x}" cy="${y}" r="${r - 5.5}" fill="none" stroke="${hue}" stroke-width="4"/>`
const HUE = Object.freeze({ amber: '#f2ae45', blue: '#4d8df0', green: '#5cc46f', teal: '#38b6d8' })

/** A picture for a reader and for a screen reader: every word it shows is also in its description. */
const file = (/** @type {number} */ w, /** @type {number} */ h, /** @type {string} */ title, /** @type {string} */ said, /** @type {string} */ defs, /** @type {string} */ body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d"><title id="t">${title}</title><desc id="d">${said}</desc><defs>${defs}</defs>${body}</svg>\n`
const night = (/** @type {number} */ w, /** @type {number} */ h) => `<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="30" fill="${C.sky}" stroke="${C.edge}" stroke-width="3"/>`

/** The words, or an error: a letter the face lacks would leave a hole in a picture nobody rebuilds by hand. @param {string} words */
const sure = (words) => { if (!isDrawable(words)) throw new Error(`a letter outside the face: ${words}`); return words }
const write = (/** @type {ReturnType<typeof pen>} */ p) => (/** @type {string} */ words, /** @type {number} */ px, /** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ fill, /** @type {'end' | 'mid' | undefined} */ at) =>
  p.say(sure(words), px, x, y, fill, at ? { at } : {})

/** The icon alone, on nothing: it stands on any ground. @param {Art} mark @param {string} said what the drawing shows */
export function logo(mark, said) {
  return file(512, 512, 'RelAI', said, '', place(mark, 256, 256, within(mark, 492)))
}

/**
 * The logo, the promise beside it, and the road with what is kept. The logo is a picture, so the banner is drawn here and
 * saved as a picture too. @param {string} href the logo as a data address @param {number} ratio its width by its height
 */
export function banner(href, ratio) {
  const [W, H] = [1200, 440]
  const p = pen()
  const say = write(p)
  const tall = 412
  const Y = 262
  const stops = /** @type {const} */ ([['Dziennik', COMMAND_ICONS.changelog, HUE.blue, 590], ['Decyzje', PANEL_ICONS.done, HUE.green, 820], ['Lekcje', COMMAND_ICONS.help, HUE.amber, 1050]])
  const way = `M380 300C440 292 510 276 590 ${Y}S740 246 820 ${Y}S970 278 1050 ${Y}S1160 238 1240 232`
  const turf = 'M3 372C180 346 320 384 520 370S900 356 1197 366'
  const body = night(W, H) + `<ellipse cx="236" cy="200" rx="226" ry="176" fill="${C.glow}"/>`
    + `<path d="${turf}V410Q1197 437 1170 437H30Q3 437 3 410Z" fill="${C.ground}"/><path d="${turf}" fill="none" stroke="${C.turf}" stroke-width="4"/>`
    + `<clipPath id="k"><rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="28"/></clipPath><g clip-path="url(#k)">${road(way)}</g>`
    + `<image href="${href}" x="${n(236 - (tall * ratio) / 2)}" y="14" width="${n(tall * ratio)}" height="${tall}"/>`
    + say('Twój projekt pamięta wszystko.', 45, 476, 118, C.amber)
    + stops.map(([words, icon, hue, x]) => stop(x, Y, 50, hue) + p.put(/** @type {any} */ (icon), x, Y, 62) + say(words, 32, x, Y + 88, C.words, 'mid')).join('')
  return file(W, H, 'RelAI — Twój projekt pamięta wszystko', 'Logo RelAI i napis: Twój projekt pamięta wszystko. Obok droga z trzema przystankami: Dziennik, Decyzje, Lekcje.', p.defs(), body)
}

const STEPS = /** @type {const} */ ([
  ['Rozmawiasz', ['Zwykłym językiem.', 'Bez komend, bez składni,', 'bez uczenia się narzędzia.'], 'question', HUE.amber],
  ['RelAI zapisuje', ['Stan, decyzje, lekcje:', 'w tej samej turze, w której', 'coś się zmieniło.'], 'prompt', HUE.blue],
  ['Pliki zostają', ['Zwykły Markdown w docs/,', 'w gicie, obok kodu.', 'Czytelny też bez agenta.'], 'folder', HUE.green],
  ['Sesja czyta', ['Nowa sesja zaczyna od', 'rytuału startu i mówi,', 'gdzie jesteśmy.'], 'tour', HUE.teal],
])
const GUARDS = /** @type {const} */ ([
  ['Sekret nie wejdzie do repo', ['klucz w pliku śledzonym', 'jest blokowany'], 'security'],
  ['Konfiguracja nie zmieni się cicho', ['reguły i ustawienia', 'pytają o zgodę'], 'models'],
  ['Zmiana bez wpisu = przypomnienie', ['dokumenty nie zostają', 'w tyle za kodem'], 'audit'],
])
const ICONS = /** @type {Record<string, any>} */ ({ ...PANEL_ICONS, ...COMMAND_ICONS })

/** Four steps on a road that comes back, and what is kept in the background. */
export function diagram() {
  const [W, H] = [1200, 760]
  const p = pen()
  const say = write(p)
  const xs = [200, 467, 733, 1000]
  const Y = 210
  const loop = `M200 ${Y}H1080C1196 ${Y} 1196 474 1080 474H120C4 474 4 ${Y} 120 ${Y}Z`
  const steps = STEPS.map(([name, lines, icon, hue], i) => {
    const x = xs[i] ?? 0
    return stop(x, Y, 58, hue) + p.put(ICONS[icon], x, Y, 74) + say(`${i + 1}. ${name}`, 30, x, Y + 104, C.words, 'mid')
      + lines.map((line, k) => say(line, 20.5, x, Y + 138 + k * 28, C.soft, 'mid')).join('')
  }).join('')
  const px = Math.min(22, ...GUARDS.map(([name]) => (22 * 292) / measure(name, 22)))
  const guards = GUARDS.map(([name, lines, icon], i) => {
    const x = 44 + i * 376
    return p.put(ICONS[icon], x + 32, 648, 62) + say(name, px, x + 76, 634, C.words) + lines.map((line, k) => say(line, 19, x + 76, 662 + k * 25, C.soft)).join('')
  }).join('')
  const body = night(W, H) + say('Jak to działa', 46, 60, 82, C.words) + say('Pamięć projektu mieszka w plikach obok kodu, nie w kontekście sesji.', 24, 60, 122, C.soft)
    + road(loop)
    + steps + `<rect x="352" y="448" width="496" height="52" rx="26" fill="${C.card}" stroke="${INK}" stroke-width="5"/>`
    + `<path d="M394 474h-20m9 -9l-9 9 9 9" fill="none" stroke="${C.amber}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`
    + say('i następnym razem agent już wie', 25, 612, 483, C.amber, 'mid')
    + `<path d="M3 548H1197V730Q1197 757 1170 757H30Q3 757 3 730Z" fill="${C.ground}"/><path d="M3 548H1197" stroke="${C.turf}" stroke-width="4"/>` + say('W tle, bez proszenia', 24, 46, 590, C.amber) + guards
  return file(W, H, 'Jak działa RelAI: pętla pamięci projektu', `Cztery kroki: ${STEPS.map(([name, lines]) => `${name}. ${lines.join(' ')}`).join(' ')} Droga wraca do początku: i następnym razem agent już wie. W tle, bez proszenia: ${GUARDS.map(([name, lines]) => `${name}, ${lines.join(' ')}`).join('; ')}.`, p.defs(), body)
}
