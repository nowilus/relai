// RelAI core / panel: slurps — the drawn objects of the bars above the prompt (USPRAWNIENIA_PANELU E8, Aneks C): a
// stopwatch, three slurps whose liquid is what is LEFT of a limit or of a context, an alarm clock, a coin, a shoe for
// steps. Shapes and style chosen by Łukasz 2026-12-23; the still parts are traced drawings (slurpart.mjs), the parts that
// say something — liquid, arc, hands, threshold — are drawn here from the numbers.
//
// Objects stand 480 units tall; ids and classes begin with "sl-", unique in one drawing (objectrow.mjs lays a row of them
// out). Nothing stands in front of the liquid but reflections of the glass. Pure functions; same ESM rule and same copy
// as plan-state.mjs.

import { SLURP_ART } from './slurpart.mjs';

/** @typedef {'ok' | 'mid' | 'bad' | 'none'} Tone calm, worth a look, close to the end, no figure */
/** @typedef {'five' | 'week' | 'ctx'} Vessel */

export const TALL = 480

// A liquid: its body from the surface down, the darker wave behind it, the bits, the crest, the stopwatch's arc
const LIQUIDS = {
  ok: { body: '52e7ff 0fa4ff 00c3e0 00dfa7 86ffca', back: '063c91 008ce3 00cbbb', bit: '#0e8edb', crest: '#b4ffff', arc: '#1fe3d2' },
  mid: { body: 'fff09a ffbb15 ff8f05 ffa900 ffe469', back: '963810 d26000 ff8700', bit: '#ff8812', crest: '#fff6ae', arc: '#ffc21f' },
  bad: { body: 'ffa590 ff4c46 ec1231 ff2933 ff704e', back: '660e39 ac0f27 ff253f', bit: '#ff3433', crest: '#ffd0b6', arc: '#ff4658' },
}
const INK = '#0c0e18'
const WHITE = '#fcffff'
const PERIOD = 360 // units of one wave; the loop moves a wave by exactly one, so it has no seam
const LIP = 14 // units between a full level and the top of the empty inside
const LAST_DROP = 16 // units a nearly empty level is lifted by, so 3 % still shows

const n = (v) => Number(v.toFixed(1))
const line = (d, c, w, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${extra}/>`
const group = (body, attrs = '') => `<g ${attrs}>${body}</g>`
const anim = (key, body, x, y) => group(body, `class="sl-${key}" style="transform-origin:${n(x)}px ${n(y)}px"`)
const dot = (x, y, r, fill, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${extra}/>`

const gradient = (key, colors) => {
  const stops = colors.split(' ').map((c, i, all) => `<stop offset="${n(i / (all.length - 1))}" stop-color="#${c}"/>`).join('')
  return `<linearGradient id="sl-${key}" x2="0" y2="1">${stops}</linearGradient>`
}
export const SLURP_DEFS = ['five', 'week', 'ctx'].map((role) => `<clipPath id="sl-${role}"><path d="${SLURP_ART[role].inside}"/></clipPath>`).join('')
  + `<clipPath id="sl-cost">${dot(SLURP_ART.cost.width / 2, TALL / 2, 222, INK)}</clipPath>`
  + Object.entries(LIQUIDS).map(([tone, l]) => gradient(tone, l.body) + gradient(`${tone}-back`, l.back)).join('')

// On appearing the liquid lands and the sparkles rise once, then everything rests; the pointer on an object (.c) starts
// its motion. Transform and opacity only, none of it under reduced motion.
function motion() {
  const keys = (name, frames) => `@keyframes sl-${name}{${frames}}`
  const hover = (cls, name, seconds, ease = 'linear', count = 'infinite') => `.c:hover .sl-${cls}{animation:sl-${name} ${seconds}s ${ease} ${count}}`
  const rock = (sign) => `0%,100%{transform:rotate(0)}30%{transform:rotate(${sign * 4}deg)}74%{transform:rotate(${-sign * 3.4}deg)}`
  const settle = 'cubic-bezier(.19,.62,.24,1)'
  return '.sl-air,.sl-shine{opacity:0}@media (prefers-reduced-motion:no-preference){'
    + keys('tilt', rock(1)) + keys('level', rock(-1))
    + keys('land', '0%{transform:rotate(-6deg)}24%{transform:rotate(4.6deg)}50%{transform:rotate(-2.4deg)}77%{transform:rotate(1deg)}100%{transform:rotate(0)}')
    + keys('east', `to{transform:translateX(${PERIOD}px)}`) + keys('west', `to{transform:translateX(-${PERIOD}px)}`)
    + keys('drift', '0%,100%{transform:translateY(0) rotate(0)}40%{transform:translateY(-14px) rotate(22deg)}75%{transform:translateY(-5px) rotate(-11deg)}')
    + keys('air', '0%{opacity:0}27%,62%{opacity:.94}100%{transform:translateY(-52px);opacity:0}')
    + keys('rise', '0%{opacity:0;transform:translateY(20px) scale(.5)}58%{opacity:1}100%{opacity:.94;transform:translateY(0) scale(1)}')
    + keys('blink', '0%,100%{opacity:.95}45%{opacity:.15;transform:translateY(-10px) scale(.38)}')
    + keys('spin', '0%{transform:rotate(0)}78%{transform:rotate(371deg)}93%{transform:rotate(357deg)}100%{transform:rotate(360deg)}')
    + keys('ring', '0%,100%{transform:rotate(0)}20%,60%{transform:rotate(-4deg)}40%,80%{transform:rotate(4deg)}')
    + keys('hop', '0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-46px) rotate(-9deg)}60%{transform:translateY(0) rotate(4deg)}')
    + keys('flip', '0%,100%{transform:scaleX(1)}26%,73%{transform:scaleX(.11)}50%{transform:scaleX(1)}')
    + keys('shine', '0%{transform:translateX(-300px);opacity:0}30%,68%{opacity:.7}100%{transform:translateX(300px);opacity:0}')
    + `.sl-land{animation:sl-land 1.48s ease-in-out}.sl-star,.sl-spark{animation:sl-rise .92s ${settle} both}.sl-spark{animation-delay:.21s}`
    + hover('tilt', 'tilt', 3.2, 'ease-in-out') + hover('level', 'level', 3.2, 'ease-in-out') + hover('front', 'east', 2.45) + hover('back', 'west', 3.35)
    + hover('ice', 'drift', 2.9, 'ease-in-out') + hover('chip', 'drift', 3.67, 'ease-in-out') + hover('air', 'air', 1.72, 'ease-in')
    + hover('star', 'blink', 1.35, 'ease-in-out') + hover('spark', 'blink', 1.93, 'ease-in-out')
    + hover('minute', 'spin', 1.22, settle, 1) + hover('hour', 'spin', 1.48, settle, 1) + hover('sweep', 'spin', 1.55, settle, 1) + hover('bells', 'ring', 0.3, 'ease-in-out', 4)
    + hover('hop', 'hop', 0.62, 'ease-in-out', 3) + hover('coin', 'flip', 1.06, 'ease-in-out', 1) + hover('shine', 'shine', 0.7, 'ease-in-out', 1) + '}'
}
export const SLURP_CSS = `:root{--sl-star:#baffff;--sl-shade:rgba(0,0,0,.45)}@media (prefers-color-scheme:light){:root{--sl-star:#0076a9;--sl-shade:rgba(70,55,20,.22)}}${motion()}`

const art = (name) => group(SLURP_ART[name].paths.map(([c, d]) => `<path fill="${c}" stroke="${c}" d="${d}"/>`).join(''), 'stroke-width="1.7" fill-rule="evenodd"')
const object = (width, body) => group(`<ellipse cx="${n(width / 2)}" cy="476" rx="${n(width * 0.4)}" ry="13" fill="var(--sl-shade)"/>${body}`, 'stroke-linecap="round" stroke-linejoin="round"')

function sparkles(x, y) {
  const plus = (cx, cy, r, key, w) => anim(key, line(`M${cx - r} ${cy}h${2 * r}M${cx} ${cy - r}v${2 * r}`, 'var(--sl-star)', w), cx, cy)
  return plus(x, y, 17, 'star', 12) + plus(x - 52, y - 8, 10, 'spark', 9)
}

/** The height of a level in a vessel, for the liquid and the threshold alike. */
function levelY(role, left) {
  const [, top,, base] = SLURP_ART[role].box
  return n(base - (base - top - LIP) * left - (left ? LAST_DROP * Math.max(0, 1 - left / 0.4) ** 2 : 0))
}

// One wave across the vessel and a period past it on each side; both ends of a half-period share their tangent
function wave(y, amp, bottom, fill, edge, width) {
  const h = n((amp * 4) / 3)
  const curve = `M-520 ${n(y)}${`c60 ${-h} 120 ${-h} 180 0s120 ${h} 180 0`.repeat(4)}`
  return `<path d="${curve}V${bottom}H-520Z" fill="${fill}"/>${line(curve, edge, width)}`
}

function liquid(role, left, tone) {
  if (left <= 0) return ''
  const [x0, top, x1, base] = SLURP_ART[role].box
  const mid = (x0 + x1) / 2
  const w = x1 - x0
  const y = levelY(role, left)
  const depth = base - y
  const amp = n(Math.min(26, depth * 0.2, (y - top) * 0.5 + 6)) // lower near the lid and near the floor
  const { bit, crest } = LIQUIDS[tone]
  const back = wave(y - amp * 0.2, amp * 0.79, base + 20, `url(#sl-${tone}-back)`, bit, 6)
  const front = wave(y, -amp, base + 20, `url(#sl-${tone})`, depth < 50 ? bit : crest, depth < 50 ? 5 : 9)
  const chip = (x, cy, size, cls) => anim(cls, group(
    `<path d="M-16 -4L-5 -17 13 -10 17 5 4 16 -13 10Z" fill="${bit}" stroke="${crest}" stroke-width="5"/><path d="M-16 -4L-5 -17 13 -10 4 2Z" fill="${crest}"/>`, `transform="translate(${n(x)} ${n(cy)}) scale(${size})" opacity=".62"`), x, cy)
  const bead = (x, cy, r) => dot(x, cy, r, 'none', ` stroke="${crest}" stroke-width="4.5"`) + dot(x - r * 0.3, cy - r * 0.3, 2.6, WHITE)
  const bits = (depth > 80 ? chip(mid - w * 0.17, base - depth * 0.34, depth > 130 ? 1.25 : 0.8, 'ice') + bead(mid + w * 0.09, base - 24, 7) : '')
    + (depth > 130 ? chip(mid + w * 0.17, base - depth * 0.46, 0.95, 'chip') + bead(mid - w * 0.02, base - depth * 0.6, 9) : '')
    + (depth > 40 ? anim('air', bead(mid + w * 0.24, base - 32, 8) + bead(mid - w * 0.27, base - 42, 6), mid, base) : '')
  return anim('level', anim('land', anim('back', back, mid, y) + anim('front', front, mid, y), mid, y) + bits, mid, y)
}

/** A slurp: `left` 0..1 of its liquid, null for a missing figure (empty glass, never a seeming zero); `mark` 0..1 the
 *  level of the auto-compact threshold, an arrow at the glass on the scale of the liquid.
 * @param {Vessel} role @param {number | null} left @param {Tone} tone @param {number | null} [mark] @returns {string} */
export function slurp(role, left, tone, mark = null) {
  const { width, box: [x0, top, x1, base] } = SLURP_ART[role]
  const h = base - top
  const drink = left === null || tone === 'none' ? '' : group(liquid(role, left, tone), `clip-path="url(#sl-${role})"`)
  const shine = line(`M${n(x0 + 30)} ${n(top + h * 0.3)}Q${n(x0 + 20)} ${n(top + h * 0.5)} ${n(x0 + 30)} ${n(top + h * 0.68)}`, WHITE, 17, ' opacity=".62"')
    + line(`M${n(x1 - 74)} ${n(base - 17)}Q${n(x1 - 34)} ${n(base - 24)} ${n(x1 - 24)} ${n(base - 62)}`, WHITE, 9, ' opacity=".5"')
  const arrow = mark === null ? '' : `<path d="M${n(x0 - 92)} ${n(levelY(role, mark) - 34)}l50 34l-50 34z" fill="#ff9a1f" stroke="${INK}" stroke-width="14"/>`
  return object(width, anim('tilt', art(role) + drink + shine, width / 2, 460) + (left === null ? '' : sparkles(role === 'five' ? width - 14 : width * 0.62, role === 'five' ? 20 : -14)) + arrow)
}

// The dial of a time object: its centre and radius, from the empty inside of the drawing
function dialOf(name) {
  const [x0,, x1, y1] = SLURP_ART[name].box
  const r = (x1 - x0) / 2
  return { x: n(x0 + r), y: n(y1 - r), r: n(r) }
}
const hand = (x, y, length, width, color) => line(`M${x} ${y}v-${n(length)}`, color, width)
const turned = (body, deg, x, y) => group(body, `transform="rotate(${n(deg)} ${x} ${y})"`)
const pin = (x, y) => dot(x, y, 20, '#ff8a10', ` stroke="${INK}" stroke-width="9"`) + dot(x - 5, y - 6, 5, '#fff3c0')

/** The stopwatch: the arc and the hand are the share of the TTL left; null: a bare dial.
 * @param {number | null} left @param {Tone} tone @returns {string} */
export function stopwatch(left, tone) {
  const { x, y, r } = dialOf('cache')
  const ring = n(r * 0.74)
  const share = left ?? 0
  const a = 2 * Math.PI * share
  const color = tone === 'none' ? '' : LIQUIDS[tone].arc
  const track = dot(x, y, ring, 'none', ' stroke="#fff" stroke-opacity=".16" stroke-width="40"')
  const arc = !color || share <= 0 ? '' : share >= 1 ? dot(x, y, ring, 'none', ` stroke="${color}" stroke-width="42"`)
    : line(`M${x} ${n(y - ring)}A${ring} ${ring} 0 ${share > 0.5 ? 1 : 0} 1 ${n(x + ring * Math.sin(a))} ${n(y - ring * Math.cos(a))}`, color, 42, ' stroke-linecap="butt"')
  const alarm = tone === 'bad' ? dot(x, y, r - 4, '#7a1230', ' opacity=".62"') : ''
  const ticks = [0, 90, 180, 270].map((d) => turned(line(`M${x} ${n(y - r * 0.9)}v${n(r * 0.16)}`, WHITE, 10), d, x, y)).join('')
  const needle = `<path d="M${x - 15} ${y}L${x} ${n(y - r * 0.84)}L${x + 15} ${y}Z" fill="${WHITE}" stroke="${INK}" stroke-width="7"/>`
  return object(SLURP_ART.cache.width, art('cache') + alarm + track + arc + ticks + (left === null ? '' : turned(anim('sweep', needle, x, y), share * 360, x, y)) + pin(x, y))
}

/** The alarm clock: its hands read the time left as on a dial (2 h 11 min left stands at 2:11).
 * @param {number | null} leftMinutes @returns {string} */
export function alarmClock(leftMinutes) {
  const { x, y, r } = dialOf('reset')
  const hands = leftMinutes === null ? ''
    : turned(anim('hour', hand(x, y, r * 0.44, 27, INK), x, y), leftMinutes / 2, x, y) + turned(anim('minute', hand(x, y, r * 0.68, 18, INK), x, y), (leftMinutes % 60) * 6, x, y)
  return object(SLURP_ART.reset.width, anim('bells', art('reset') + hands + pin(x, y), x, 460))
}

/** The session's coin: it says "money" and never empties.
 * @returns {string} */
export function coin() {
  const { width } = SLURP_ART.cost
  const gleam = group(anim('shine', `<path d="M250 -10H350L190 490H90Z" fill="${WHITE}"/>`, width / 2, 240), 'clip-path="url(#sl-cost)"')
  return object(width, anim('coin', art('cost') + gleam, width / 2, 240))
}

const SHOE = 460 // units: the shoe is wider than tall, so its width rules

/** Steps taken: a running shoe; it hops under the pointer. @returns {string} */
export function shoe() {
  const k = SHOE / SLURP_ART.steps.width
  return object(SHOE, anim('hop', group(art('steps'), `transform="translate(0 ${n(TALL * (1 - k) - 14)}) scale(${k.toFixed(3)})"`), SHOE / 2, 460))
}

/** The model at work: a robot's head; it nods under the pointer. @returns {string} */
export function robot() {
  const { width } = SLURP_ART.model
  return object(width, anim('bells', art('model'), width / 2, 460))
}

/** An object's width in units, for the row that lays it out. @param {keyof typeof SLURP_ART} name @returns {number} */
export const objectWidth = (name) => (name === 'steps' ? SHOE : SLURP_ART[name].width)
