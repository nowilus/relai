'use strict';

// Czesci zakladki w stylu „Szlak” (NOWY_WYGLAD E2; DESIGN.md 4.1b): ikona kazdej komendy i zakladki, kafel, lista,
// naglowek, karta, pasek zakladek i siatka. Slowa sa ksztaltami o znanej szerokosci, wiec test czyta ich miejsce
// z rysunku i pilnuje, zeby zadne nie wyszlo poza niego ani nie weszlo na sasiednie.

const assert = require('node:assert/strict');
const test = require('node:test');

const { CAP, LETTERS } = require('../letters.mjs');
const { FORMS, MOD_FORMS } = require('../commands.mjs');
const { COMMAND_ICONS } = require('../icons-commands.mjs');
const { MOD_ICONS } = require('../icons-mods.mjs');
const { PANEL_ICONS } = require('../icons-panel.mjs');
const { MOD_ICON_NAMES, NAMES, SHEET, TAB_ICONS, iconName } = require('../theme.mjs');
const { HUES, MAX_CHARS, SMALL_ICON, VARS, iconSvg } = require('../trailkit.mjs');
const { LIST_ROWS, card, columnsAt, grid, heading, list, tabBar, tile } = require('../trail.mjs');

const WIDTHS = [232, 300, 345, 405, 450, 502, 640, 705];
const TABS = ['now', 'commands', 'costs', 'docs', 'map', 'help'];
const OUTSIDE = String.fromCharCode(0x6f22); // a letter the face does not have
const LONG = 'Bardzo długa nazwa planu przebudowy całego panelu razem z ikonami i resztą wyglądu aplikacji';
const count = (s, re) => (s.match(re) ?? []).length;
const ICON = COMMAND_ICONS.stage;

// ---------- the icons ----------

const isArt = (a) => Boolean(a) && a.width > 0 && a.height > 0 && a.paths.length > 0 && a.paths.every(([color, d]) => color.startsWith('#') && d.startsWith('M'));
const isIcon = (icon) => Boolean(icon) && isArt(icon.full) && isArt(icon.small);
/** The names whose icon is not there. @param {readonly string[]} names @param {(name: string) => unknown} find */
const missing = (names, find) => names.filter((name) => !isIcon(find(name)));
/** Names that share one drawing, compared by its shapes. */
function shared(names, find) {
  const seen = new Map();
  for (const name of names) { const key = JSON.stringify(find(name)?.full); seen.set(key, [...(seen.get(key) ?? []), name]); }
  return [...seen.values()].filter((all) => all.length > 1);
}
const ofCommand = (command) => COMMAND_ICONS[iconName(command)] ?? MOD_ICONS[MOD_ICON_NAMES[command]];
const ofTab = (tab) => PANEL_ICONS[TAB_ICONS[tab]?.[0]];

test('every command has an icon of its own', () => {
  const [own, mods] = [FORMS, MOD_FORMS].map((forms) => forms.map((f) => f.command));
  assert.equal(own.length, 16);
  assert.ok(mods.length > 0);
  assert.deepEqual(missing(own, (c) => COMMAND_ICONS[iconName(c)]), []);
  assert.deepEqual(missing(mods, (c) => MOD_ICONS[MOD_ICON_NAMES[c]]), []);
  assert.deepEqual(shared([...own, ...mods], ofCommand), []);
  assert.deepEqual(missing([...own, 'relai-nowhere'], ofCommand), ['relai-nowhere']);
  assert.deepEqual(shared(['a', 'b', 'c'], (k) => (k === 'c' ? PANEL_ICONS.map : { ...PANEL_ICONS.docs })), [['a', 'b']]);
});

test('every tab has an icon of its own and a colour that exists', () => {
  assert.deepEqual(Object.keys(TAB_ICONS), TABS);
  assert.deepEqual(missing(TABS, ofTab), []);
  assert.deepEqual(shared(TABS, ofTab), []);
  assert.deepEqual(TABS.filter((t) => !HUES[TAB_ICONS[t][1]]), []);
  assert.deepEqual(missing([...TABS, 'nowhere'], ofTab), ['nowhere']);
});

test('an icon has its simple shapes up to 34 px and all of them above', () => {
  assert.equal(SMALL_ICON, 34);
  const every = [...Object.entries(COMMAND_ICONS), ...Object.entries(MOD_ICONS), ...Object.entries(PANEL_ICONS)];
  const shapesIn = (px, icon) => [...iconSvg(icon, px).svg.matchAll(/ d='([^']*)'/g)].map(([, d]) => d);
  for (const [name, icon] of every) {
    for (const px of [16, 34]) assert.deepEqual(shapesIn(px, icon), icon.small.paths.map(([, d]) => d), `${name} at ${px}`);
    for (const px of [35, 58]) assert.deepEqual(shapesIn(px, icon), icon.full.paths.map(([, d]) => d), `${name} at ${px}`);
    assert.ok(icon.small.paths.length <= icon.full.paths.length, name);
    assert.deepEqual([iconSvg(icon, 25).width, iconSvg(icon, 25).height], [25, 25]);
  }
  assert.ok(every.some(([, icon]) => icon.small.paths.length < icon.full.paths.length));
});

// ---------- the places of words, read from a drawing ----------

const ADVANCE = new Map(Object.values(LETTERS).filter(([d]) => d).map(([d, advance]) => [d, advance]));
const numbers = (s = '') => (s.match(/-?[\d.]+/g) ?? []).map(Number);
/** The groups of letters of a drawing as boxes in its px: the transforms of all groups above, the letters' own widths. */
function wordsIn(svg) {
  const s = svg.replaceAll("'", '"');
  const widths = new Map([...s.matchAll(/<path id="(g\d+)" d="([^"]*)"/g)].map(([, id, d]) => [id, ADVANCE.get(d)]));
  const body = s.slice(s.indexOf('</defs>') + 7);
  const stack = [{ x: 0, y: 0, k: 1 }];
  const boxes = [];
  for (const [, isEnd, name, attrs, isEmpty] of body.matchAll(/<(\/)?(\w+)([^>]*?)(\/)?>/g)) {
    if (isEnd) { if (name === 'g') stack.pop(); continue; }
    const [x = 0, y = 0] = numbers(/translate\(([^)]*)\)/.exec(attrs)?.[1]);
    const [k = 1] = numbers(/scale\(([^)]*)\)/.exec(attrs)?.[1]);
    const up = stack.at(-1);
    const here = { x: up.x + x * up.k, y: up.y + y * up.k, k: up.k * k };
    if (name === 'g' && !isEmpty) {
      stack.push(here);
      if (/scale\([\d.]+ -[\d.]+\)/.test(attrs)) boxes.push({ left: here.x, right: here.x, base: here.y, px: (here.k * CAP) / 0.7 });
    }
    const letter = name === 'use' && /href="#(g\d+)"/.exec(attrs)?.[1];
    if (letter) boxes.at(-1).right = up.x + (Number(/ x="(\d+)"/.exec(attrs)[1]) + widths.get(letter)) * up.k;
  }
  return boxes;
}
const SLACK = 1; // px a rounding may add
/** Words out of the drawing, and words that run over their neighbours. */
function misplaced({ svg, width, height }) {
  const all = wordsIn(svg);
  const out = all.filter((b) => b.left < -SLACK || b.right > width + SLACK || b.base - b.px * 0.7 < 0 || b.base > height).map((b) => `out ${b.left.toFixed(1)}..${b.right.toFixed(1)} at ${b.base.toFixed(1)}`);
  const over = all.flatMap((a, i) => all.slice(i + 1).filter((b) => a.left + SLACK < b.right && b.left + SLACK < a.right && a.base - a.px * 0.6 < b.base && b.base - b.px * 0.6 < a.base)
    .map((b) => `over ${a.left.toFixed(1)}..${a.right.toFixed(1)} and ${b.left.toFixed(1)}..${b.right.toFixed(1)} at ${a.base.toFixed(1)}`));
  return [...out, ...over];
}

const rowsOf = (all, name, note = 'docs/plany') => Array.from({ length: all }, (_, i) => ({
  icon: ICON, hue: Object.keys(HUES)[i % 6], name: `${name} ${i}`, note: i % 2 ? '' : note, end: [{ words: '12 min', tone: 'm' }, { words: '$4.20', tone: 't' }], share: 1 / (i + 1), isOpen: i === 1,
}));
const cellsOf = (all, name, note = 'co robi') => Array.from({ length: all }, () => ({ icon: ICON, hue: 'blue', name, note }));
const tabsOf = (label = '') => TABS.map((t, i) => ({ icon: ofTab(t), hue: TAB_ICONS[t][1], label: label || ['Teraz', 'Komendy', 'Koszty', 'Dokumenty', 'Mapa', 'Pomoc'][i], isOn: i === 3 }));
/** Every piece with the same words in each of its places. @type {Record<string, (w: number, words: string) => any>} */
const PIECES = {
  tile: (w, words) => { const t = tile(w, { icon: ICON, hue: 'amber', label: words, value: words, note: words, go: 'Koszty' }); return t && { ...t, svg: t.base }; },
  list: (w, words) => list(w, rowsOf(5, words, words)),
  heading: (w, words) => heading(w, { icon: ICON, title: words, count: '4 · 2 ze zmianami', isOpen: true }),
  card: (w, words) => card(w, { icon: ICON, hue: 'amber', eyebrow: words, title: words, note: words, tone: 'ok', done: 6, total: 17, foot: 30 }),
  tabBar: (w, words) => tabBar(w, tabsOf(words)),
  grid: (w, words) => grid(w, cellsOf(7, words, words)),
};

test('the check of places reports words past the edge and words over words', () => {
  const made = PIECES.heading(450, 'Etapy');
  assert.equal(wordsIn(made.svg).length, 2);
  assert.deepEqual(misplaced(made), []);
  assert.equal(misplaced({ ...made, width: 400 }).filter((x) => x.startsWith('out')).length, 1);
  const pushed = made.svg.replace(/translate\(44 21\)/, 'translate(380 21)');
  assert.notEqual(pushed, made.svg);
  assert.equal(misplaced({ ...made, svg: pushed }).filter((x) => x.startsWith('over')).length, 1);
});

test('words of any length stay in the drawing and off each other', () => {
  assert.ok([...LONG].length >= 90);
  for (const [name, draw] of Object.entries(PIECES)) {
    for (const w of WIDTHS) {
      for (const words of ['Etap', 'Etapy w tej sesji', LONG, 'W'.repeat(90)]) {
        const made = draw(w, words);
        const about = `${name} at ${w}: ${words.slice(0, 20)}`;
        assert.ok(wordsIn(made.svg).length > 0, about);
        assert.equal(made.width, w, about);
        assert.match(made.svg, new RegExp(`^<svg [^>]*width='${w}' height='${made.height}' viewBox='0 0 ${w} ${made.height}'>`), about);
        assert.deepEqual(misplaced(made), [], about);
      }
    }
  }
});

test('the usual tabs stand side by side without running over each other', () => {
  for (const w of WIDTHS) assert.deepEqual(misplaced(tabBar(w, tabsOf())), [], `${w}`);
});

test('a letter the face does not have gives no drawing', () => {
  for (const [name, draw] of Object.entries(PIECES)) {
    assert.ok(draw(450, 'Etap'), name);
    assert.equal(draw(450, `Etap ${OUTSIDE}`), null, name);
  }
  assert.equal(tile(300, { icon: ICON, hue: 'amber', label: 'a', value: 'b', note: 'c', go: OUTSIDE }), null);
  assert.equal(heading(300, { icon: ICON, title: 'a', count: OUTSIDE, isOpen: null }), null);
  assert.equal(list(300, [{ ...rowsOf(1, 'a')[0], end: [{ words: OUTSIDE, tone: 't' }] }]), null);
});

test('a minus and a hard space are said with signs the face has', () => {
  const [minus, hard] = [0x2212, 0xa0].map((c) => String.fromCharCode(c));
  for (const [name, draw] of Object.entries(PIECES)) assert.equal(draw(450, `${minus}5${hard}%`)?.svg, draw(450, '–5 %').svg, name);
});

// ---------- the shape of each piece ----------

test('a list and a grid have one light for the pointer a row, and the height of their rows', () => {
  for (const w of WIDTHS) {
    for (const all of [1, 2, 7, 12]) {
      const made = list(w, rowsOf(all, 'Etap'));
      assert.equal(made.auras.length, all);
      assert.equal(made.height, all * made.row);
      const field = grid(w, cellsOf(all, 'Etap planu'));
      assert.equal(field.cols, columnsAt(w));
      assert.equal(field.auras.length, all);
      assert.equal(field.height, Math.ceil(all / field.cols) * field.row);
      assert.ok(Math.abs(field.cell * field.cols - w) < 1e-9);
    }
    const bar = tabBar(w, tabsOf());
    assert.equal(bar.auras.length, TABS.length);
    assert.ok(Math.abs(bar.cell * TABS.length - w) < 1e-9);
  }
  assert.deepEqual([399, 400, 639, 640].map(columnsAt), [1, 2, 2, 3]);
  for (const nothing of [list(450, []), grid(450, []), tabBar(450, [])]) assert.equal(nothing, null);
});

/** Rows with an icon of a command each, all sixteen in turn. */
const mixedRows = (all) => rowsOf(all, 'NOWY_WYGLAD · E').map((r, i) => ({ ...r, icon: Object.values(COMMAND_ICONS)[i % 16] }));

test('a part of a list stays under what the app draws, and too many rows give no drawing', () => {
  assert.equal(MAX_CHARS, 131072);
  assert.equal(LIST_ROWS, 24);
  const part = list(705, mixedRows(LIST_ROWS));
  assert.equal(count(part.svg, /<g id='i\d+'/g), 16, 'every icon is in the drawing');
  assert.equal(count(part.svg, /<use href='#i\d+'/g), LIST_ROWS);
  assert.ok(part.svg.length < MAX_CHARS, `${part.svg.length}`);
  assert.equal(list(705, mixedRows(60)), null);
  const cells = FORMS.map(({ command }) => ({ icon: ofCommand(command), hue: 'blue', name: NAMES[command][0], note: NAMES[command][1] }));
  for (const w of WIDTHS) assert.ok(grid(w, cells).svg.length < MAX_CHARS, `${w}`);
  assert.equal(grid(705, Array(20).fill(cells).flat()), null);
});

test('the way of a list begins and ends only at its ends', () => {
  // From above a row, down past it: both only where the way goes on
  const ends = (part) => { const { svg } = list(450, rowsOf(3, 'Etap'), part); return [count(svg, /d='M18\.5 -2C[^']* 46' fill='none' stroke='#0c0e18'/g), count(svg, /d='M18\.5 22C/g) / 3, count(svg, /d='M18\.5 -2C[^']* 22' fill='none' stroke='#0c0e18'/g)]; };
  assert.deepEqual(ends(undefined), [1, 1, 1]);
  assert.deepEqual(ends({ isStart: true, isEnd: true }), [1, 1, 1]);
  assert.deepEqual(ends({ isStart: false, isEnd: true }), [2, 0, 1]);
  assert.deepEqual(ends({ isStart: true, isEnd: false }), [2, 1, 0]);
  assert.deepEqual(ends({ isStart: false, isEnd: false }), [3, 0, 0]);
});

test('the points of a card have its colour, and teal on an amber one', () => {
  const base = { icon: ICON, eyebrow: 'E2 z 7', title: 'Rysunki', note: 'w toku', tone: 'ok', done: 6, foot: 0 };
  const [mark, bar] = [/r='4\.4' fill='(#[^']+)'/g, /height='4\.8' rx='2\.4' fill='(#[^']+)'/g];
  for (const hue of Object.keys(HUES)) {
    const wanted = HUES[hue === 'amber' ? 'teal' : hue][1];
    for (const [total, re, all] of [[17, mark, 6], [60, bar, 1]]) {
      const found = [...card(232, { ...base, hue, total }).svg.matchAll(re)].map(([, color]) => color);
      assert.deepEqual(found, Array(all).fill(wanted), `${hue}, ${total} points`);
    }
  }
});

/** How far the way gone under the only row runs, px; 0 without one. */
function gone(w, share) {
  const { svg } = list(w, [{ ...rowsOf(1, 'Etap')[0], share }]);
  const found = /class='gr'><path d='M[\d.]+ [\d.]+q[\d.]+ -[\d.]+ ([\d.]+) 0t([\d.]+) 0'/.exec(svg);
  return found ? Number(found[1]) + Number(found[2]) : 0;
}

test('a larger share draws a longer way, up to the whole one', () => {
  for (const w of WIDTHS) {
    const ways = [0, 0.1, 0.4, 0.41, 0.8, 1].map((share) => gone(w, share));
    assert.ok(ways[0] > 0, `${w}: the least share is seen`);
    for (let i = 1; i < ways.length; i += 1) assert.ok(ways[i] > ways[i - 1], `${w}: ${ways.join(' ')}`);
    assert.ok(Math.abs(ways[4] / ways[5] - 0.8) < 0.02, `${w}: ${ways.join(' ')}`);
    assert.equal(gone(w, 7), ways[5]);
    assert.equal(gone(w, null), 0);
  }
});

test('a card grows by its foot, and marks as many points as are done', () => {
  const base = { icon: ICON, hue: 'amber', eyebrow: 'E2 z 7', title: 'Rysunki', note: 'w toku', tone: 'ok', done: 6, total: 17, foot: 0 };
  const points = (w, o) => { const { svg } = card(w, { ...base, ...o }); return { all: count(svg, /r='4\.4'/g), done: count(svg, /r='4\.4' fill='#/g) }; };
  assert.equal(card(450, { ...base, foot: 40 }).height, card(450, base).height + 40);
  assert.deepEqual(points(450, {}), { all: 17, done: 6 });
  assert.deepEqual(points(450, { done: 17 }), { all: 17, done: 17 });
  assert.deepEqual(points(232, { total: 60 }), { all: 0, done: 0 });
  const bar = (done) => Number(/height='4\.8'/.test(card(232, { ...base, total: 60, done }).svg) && /class='gr'><rect [^>]*?width='([\d.]+)'/.exec(card(232, { ...base, total: 60, done }).svg)[1]);
  assert.ok(bar(10) > 0 && bar(30) > bar(10) && bar(60) > bar(30));
  assert.equal(bar(90), bar(60));
});

test('a heading that does not fold has no mark, and an open one another than a closed one', () => {
  const at = (isOpen) => heading(450, { icon: ICON, title: 'Etapy', count: '', isOpen }).svg;
  assert.equal(new Set([at(true), at(false), at(null)]).size, 3);
  assert.ok(!at(null).includes('M434 '));
  assert.ok(at(true).includes('M434 ') && at(false).includes('M434 '));
});

// ---------- the motion and the colours ----------

const ALLOWED = '@media (prefers-reduced-motion:no-preference){';
/** Animations outside the blocks the system's setting guards; braces matched one by one. */
function unguarded(svg) {
  let rest = svg;
  for (let from = rest.indexOf(ALLOWED); from >= 0; from = rest.indexOf(ALLOWED)) {
    let end = from + ALLOWED.length;
    for (let depth = 1; depth > 0 && end < rest.length; end += 1) depth += rest[end] === '{' ? 1 : rest[end] === '}' ? -1 : 0;
    rest = rest.slice(0, from) + rest.slice(end);
  }
  return rest.match(/animation(?:-name)?\s*:\s*(?!none)[^;}"']+/g) ?? [];
}

test('no piece moves where the system does not allow it', () => {
  const t = PIECES.tile(300, 'Etap');
  const drawings = [t.base, t.still, t.hop, t.aura, ...Object.values(PIECES).flatMap((draw) => { const m = draw(450, 'Etap'); return [m.svg, ...(m.auras ?? [m.aura ?? ''])]; })];
  assert.ok(drawings.filter((svg) => svg.includes(ALLOWED)).length >= 8);
  for (const svg of drawings) assert.deepEqual(unguarded(svg), []);
  assert.deepEqual(unguarded(t.hop.replace('</style>', '.x{animation:hop 1s}</style>')), ['animation:hop 1s']);
});

// WCAG 2.x contrast ratio of two #rrggbb colors
const channel = (hex, i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const luminance = (hex) => 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
/** Word colours that do not reach 4.5 : 1 on a ground the pane puts them on. */
function faint(vars) {
  return ['dark', 'light'].flatMap((look, i) => ['t', 'm', 'run', 'ok', 'bad'].flatMap((tone) => [['sheet', SHEET[look].sheet], ['card2', vars.card2[i]]]
    .filter(([, ground]) => !(contrast(vars[tone][i], ground) >= 4.5)).map(([on]) => `${tone} on ${on} in ${look}`)));
}

test('every word colour reads on the sheet and on a card, in both looks', () => {
  assert.ok(Math.abs(contrast('#ffffff', '#000000') - 21) < 1e-9);
  assert.deepEqual(faint(VARS), []);
  assert.deepEqual(faint({ ...VARS, m: ['#5d5a51', '#5d5a51'] }), ['m on sheet in dark', 'm on card2 in dark']);
});

/** The top of the flag and the baseline of the note of an only row, px from the top of the row. */
function flagAndNote(w, note, share) {
  const { svg } = list(w, [{ ...rowsOf(1, 'Etap')[0], note, share }]);
  const flag = /M([\d.]+) (\d+)v-(\d+)h[68]l/.exec(svg);
  assert.ok(flag, 'no flag');
  const lines = [...svg.matchAll(/<g fill=.var\(--[a-z]+\).[^>]*translate\(([\d.]+) ([\d.]+)\)/g)].map((m) => Number(m[2]));
  return { top: Number(flag[2]) - Number(flag[3]), note: Math.max(...lines) };
}

test('the flag of a small share stays under the note it would stand on', () => {
  const note = '12 wywołań · 3% sesji';
  for (const w of [225, 340, 700]) {
    const low = flagAndNote(w, note, 0.03);
    assert.ok(low.top > low.note, `${w}: flag from ${low.top}, note on ${low.note}`);
  }
  // Past the note the flag has its full height, so the check above measures something
  const tall = flagAndNote(700, note, 0.9);
  assert.ok(tall.top < tall.note);
});

test('words made smaller to fit their room are not cut by the rounding', async () => {
  const { snug } = await import('../trailkit.mjs');
  const { fit, measure } = await import('../drawntext.mjs');
  const cut = [];
  for (const words of ['USPRAWNIENIA_PANELU', 'docs/plany/NOWY_WYGLAD', 'Koszty i oszczędności', 'PROWADZENIE_END_TO_END']) {
    const whole = measure(words, 12);
    for (let room = whole * 0.8; room < whole; room += 0.37) if (fit(words, snug(words, 12, 9, room), room) !== words) cut.push(`${words} at ${room}`);
  }
  assert.deepEqual(cut, []);
  assert.notEqual(fit('USPRAWNIENIA_PANELU', 12, 40), 'USPRAWNIENIA_PANELU'); // the face does cut what has no room
});
