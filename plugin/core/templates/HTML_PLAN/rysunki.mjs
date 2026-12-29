// Rysunki planów HTML: ikony panelu RelAI i kafle szlaku → rysunki.html obok tego skryptu.
// Uruchamia się go w repozytorium RelAI po zmianie ikon albo drogi; do projektów nie jest kopiowany
// (hook session-context bierze .md, .html, .js, .css i .woff2).
//
//   node core/templates/HTML_PLAN/rysunki.mjs
//
// Na wyjściu wypisuje też trzy tokeny pionowej drogi do wklejenia w szablon.html.
import { writeFileSync } from 'node:fs';
import { PANEL_ICONS } from '../../panel/icons-panel.mjs';
import { COMMAND_ICONS } from '../../panel/icons-commands.mjs';
import { MOD_ICONS } from '../../panel/icons-mods.mjs';

const INK = '#0c0e18';
const n = (v) => Number(v.toFixed(1));

// nazwa w planie -> ikona panelu, co przedstawia
const ICONS = {
  dokument: [PANEL_ICONS.doc, 'kartka z tekstem'], cel: [COMMAND_ICONS.stage, 'pinezka na mapie'],
  kompas: [COMMAND_ICONS.tour, 'kompas'], rozwidlenie: [COMMAND_ICONS.branch, 'gałąź z odnogami'],
  ster: [COMMAND_ICONS.crew, 'koło sterowe'], mapa: [PANEL_ICONS.map, 'mapa'],
  ostrzezenie: [PANEL_ICONS.error, 'trójkąt ostrzegawczy'], ratunek: [PANEL_ICONS.lifebuoy, 'koło ratunkowe'],
  koperta: [PANEL_ICONS.question, 'zapieczętowany list'], archiwum: [PANEL_ICONS.archive, 'pudło archiwum'],
  medal: [PANEL_ICONS.done, 'medal ze znakiem gotowe'], wskaznik: [MOD_ICONS.effort, 'zegar ze wskazówką'],
  robot: [COMMAND_ICONS.models, 'pulpit modelu'], skrzynia: [PANEL_ICONS.project, 'skrzynia'],
  ksiegi: [PANEL_ICONS.docs, 'książki'], lampa: [PANEL_ICONS.now, 'lampa'],
  sakiewka: [PANEL_ICONS.costs, 'sakiewka z monetami'], skarbonka: [PANEL_ICONS.savings, 'skarbonka'],
  lupa: [PANEL_ICONS.search, 'lupa'], zarowka: [COMMAND_ICONS.help, 'żarówka nad książką'],
  kalendarz: [PANEL_ICONS.today, 'kartka z kalendarza'], tarcza: [COMMAND_ICONS.security, 'tarcza'],
  kowadlo: [PANEL_ICONS.working, 'kowadło'], klocki: [MOD_ICONS.mods, 'elementy układanki'],
  narzedzia: [PANEL_ICONS.commands, 'skrzynka z narzędziami'], lista: [COMMAND_ICONS.audit, 'lista kontrolna'],
  folder: [PANEL_ICONS.folder, 'teczka'], strona: [PANEL_ICONS.page, 'strona z obrazem'],
  roslina: [COMMAND_ICONS.adopt, 'roślina w doniczce'], rakieta: [COMMAND_ICONS.update, 'rakieta'],
};

const icon = (name, [{ small: a }]) => {
  const size = Math.max(a.width, a.height) * 1.04;
  const box = [(a.width - size) / 2, (a.height - size) / 2, size, size].map(n).join(' ');
  return `<symbol id="r-${name}" viewBox="${box}"><g stroke-width="1" stroke-linejoin="round" fill-rule="evenodd">${a.paths.map(([c, d]) => `<path fill="${c}" stroke="${c}" d="${d}"/>`).join('')}</g></symbol>`;
};

// ---------- szlak etapow: kafel rozciaga sie na szerokosc, przystanek i ozdoby nie ----------
const H = 76;
/** Wysokosc drogi na prawej granicy kafla; rzad powtarza sie po dziesieciu. */
const CROSS = [60, 40, 56, 36, 61, 43, 62, 38, 54, 42];
const CROSSED = ['', 'bridge', '', 'ford', '', '', 'bridge', '', '', ''];
const LAND = ['tree', '', 'rock', 'tree', '', 'tree', '', 'rock', '', 'tree'];
const at = (list, i) => list[((i % 10) + 10) % 10];

const line = (d, how) => `<path d="${d}" fill="none" vector-effect="non-scaling-stroke" ${how}/>`;
const way = (d, side) => `<g style="display:var(--${side}-jest,inline)">${line(d, 'stroke="var(--tusz)" stroke-width="9"')}${line(d, `stroke="var(--${side},var(--droga))" stroke-width="5.6"`)}${line(d, 'stroke="#fff" stroke-opacity=".5" stroke-width="1.1" stroke-dasharray="3 4"')}</g>`;
const tree = (y) => `<g transform="translate(0 ${y})" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="M-1.4 0h2.8v3.6h-2.8z" fill="#8a5a33"/><path d="M0 -15L5.4 -6.4H3L7 .7H-7L-3 -6.4H-5.4Z" fill="#3f9d5b"/></g>`;
const rock = (y) => `<g transform="translate(0 ${y})" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="M-8 2L-4.4 -6 0 -9.8 3.8 -5.6 8 2Z" fill="#8792a8"/><path d="M-1.6 -8.2L0 -9.8 3.8 -5.6 1.4 -4.8 -.4 -6Z" fill="#dfe6f2" stroke-width="1"/></g>`;
const brook = (y) => [[INK, 8.4], ['#7cc7e2', 5.4]].map(([c, w]) => `<path d="M-1 ${y - 15}q4 4 0 8t0 8 0 8 0 6" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join('');
const planks = (y) => `<rect x="-8" y="${y - 6}" width="16" height="12" rx="2.2" fill="#c58a4e" stroke="${INK}" stroke-width="1.8"/><path d="M-4 ${y - 5}v10M0 ${y - 5}v10M4 ${y - 5}v10" stroke="${INK}" stroke-opacity=".5" stroke-width="1.2"/>`;
const pond = (y) => `<path d="M-11 ${y}c-.7 -6 4.2 -8.8 9.4 -8.1s11.4 1.2 11.6 7.1 -4.8 8.8 -10.7 8.3S-10.5 ${y + 5.4} -11 ${y}Z" fill="#7cc7e2" stroke="${INK}" stroke-width="1.8"/>` + [[-6, 0.7], [0, -0.9], [6, 0.8]].map(([dx, dy]) => `<ellipse cx="${dx}" cy="${y + dy}" rx="2.5" ry="2.1" fill="#dfe6f2" stroke="${INK}" stroke-width="1.2"/>`).join('');

const tick = '<path d="M-4.4 .4L-1.2 3.7 4.9 -3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const pin = (fill, eye) => `<ellipse rx="7.6" ry="3.4" fill="${INK}" opacity=".35"/><path d="M0 0C-7.6 -9.2 -12 -13 -12 -18.8A12 12 0 0 1 12 -18.8C12 -13 7.6 -9.2 0 0Z" fill="${fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>${eye}`;
const STATES = {
  czeka: ['inline', `<circle r="8" fill="var(--kartka)" stroke="var(--tusz)" stroke-width="2.4"/><circle r="4.6" fill="none" stroke="var(--droga)" stroke-width="2.4"/>`],
  zrobiony: ['none', `<circle r="10.4" fill="#3fa85a" stroke="${INK}" stroke-width="2.4"/>${tick} stroke="${INK}" stroke-width="5"/>${tick} stroke="#fff" stroke-width="2.6"/>`],
  teraz: ['none', pin('#38b6d8', `<circle cy="-18.8" r="5.2" fill="#fff" stroke="${INK}" stroke-width="1.8"/>`)],
  gotowy: ['none', pin('#f2ae45', `<path d="M-3.2 -23.8L5 -18.8 -3.2 -13.8Z" fill="#fff" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>`)],
  pominiety: ['none', `<circle r="8" fill="var(--kartka)" stroke="var(--tusz)" stroke-width="2.4"/><path d="M-3.6 0H3.6" stroke="var(--droga)" stroke-width="2.6" stroke-linecap="round"/>`],
};
const flag = `<g style="display:var(--meta,none)"><path d="M0 0V-27" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M0 0V-27" stroke="#d9b27a" stroke-width="2.3" stroke-linecap="round"/><path d="M1.2 -27.4h16l-4.2 5.3 4.2 5.3h-16Z" fill="#ff8a6d" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g>`;

function stage(i) {
  const [a, b] = [at(CROSS, i - 1), at(CROSS, i)];
  const y = n((a + b) / 2);
  const wayIn = `M-1 ${a}H0C25 ${a} 33 ${n(y + (a - b) * 0.18)} 50 ${y}`;
  const wayOut = `M50 ${y}C67 ${n(y + (b - a) * 0.18)} 75 ${b} 100 ${b}H101`;
  const crossed = at(CROSSED, i - 1);
  const nest = (x, body, extra = '') => `<svg x="${x}" width="1" height="${H}" overflow="visible"${extra}>${body}</svg>`;
  const under = crossed === 'bridge' ? brook(a) : '';
  const over = crossed === 'bridge' ? planks(a) : crossed === 'ford' ? pond(a) : '';
  // Drzewo nad niskim koncem drogi, glaz pod wysokim: tam, gdzie droga zostawia miejsce
  const isRising = a > b;
  const land = at(LAND, i) === 'tree' ? nest(isRising ? '20%' : '80%', tree(Math.max(a, b) - 16), ' opacity=".6"')
    : at(LAND, i) === 'rock' ? nest(isRising ? '84%' : '16%', rock(Math.min(a, b) + 22), ' opacity=".6"') : '';
  const border = (body) => (body ? nest('0', `<g style="display:var(--wej-jest,inline)">${body}</g>`) : '');
  const stops = Object.entries(STATES).map(([k, [how, art]]) => `<g style="display:var(--${k},${how})">${art}</g>`).join('');
  return `<symbol id="etap-${i + 1}" overflow="visible">${land}${border(under)}<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" width="100%" height="${H}">${way(wayIn, 'wej')}${way(wayOut, 'wyj')}</svg>${border(over)}${nest('50%', `<g transform="translate(0 ${y})">${flag}${stops}</g>`)}</symbol>`;
}

const stone = `<symbol id="kamien" viewBox="0 0 46 44" overflow="visible"><path d="M3 43V21Q3 3 22 3T41 21V43Z" fill="var(--droga)" stroke="var(--tusz)" stroke-width="2.4" stroke-linejoin="round"/><path d="M46.5 43q1 -5 -.8 -7.6 4 2 4.6 7.3 .6 -4 2.8 -6.2 -.3 4 1 6.5Z" fill="#4fae5f"/></symbol>`;

const symbols = [stone, ...Array.from({ length: 10 }, (_, i) => stage(i)), ...Object.entries(ICONS).map(([k, v]) => icon(k, v))];
writeFileSync(new URL('./rysunki.html', import.meta.url), `<!-- Rysunki planów HTML RelAI: kamień milowy, dziesięć kafli szlaku, ${Object.keys(ICONS).length} ikon.
     Tego pliku nie czytasz i nie wklejasz: zbuduj.js osadza z niego tylko te rysunki, których plan używa
     (<use href="#r-mapa"/>). Nazwy i zastosowanie: SPEC_PLAN_HTML.md, sekcja „Rysunki”.
     Plik powstaje ze skryptu, z tych samych kształtów co panel RelAI. Nie edytujesz go ręcznie. -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
${symbols.join('\n')}
</svg>
`);

// ---------- pionowa droga: tło CSS, więc osobny obraz w tokenie ----------
const BEND = 'M10 -1C6 21 6 25 10 44S14 69 10 89';
const upright = (road, lane) => `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="88" fill="none"><path d="${BEND}" stroke="${INK}" stroke-width="7.6"/><path d="${BEND}" stroke="${road}" stroke-width="4.8"/><path d="${BEND}" stroke="#fff" stroke-opacity="${lane}" stroke-width="1.1" stroke-dasharray="3 4"/></svg>`;
const token = (name, svg) => `${name}:url(data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')});`;
process.stdout.write([
  `rysunki.html: ${symbols.length} rysunkow`,
  'jasny:', token('--droga-pion', upright('#a7b0c0', '.6')), token('--droga-przebyta', upright('#3fa85a', '.65')),
  'ciemny:', token('--droga-pion', upright('#59647c', '.35')), '',
].join('\n'));
