# Web and app UI, typography, motion

Order that works: **job of the screen → dominant element → real content → layout and type → colour → motion**. The first three do more than any typography term.

This file supplies vocabulary and numbers. For design direction, critique or audit use the project's `DESIGN.md` and any dedicated design skill.

When you write code, anchors become **rules and numbers** (scale, spacing, contrast, curves). Never paste them into the page text.

## Note before code

```text
Job of the screen: <one sentence>. Dominant element: <one>.
Type: <family, scale ratio>. Colour: <neutrals + one accent, contrast floor>.
Motion: <one moment, curve, reduced-motion fallback>. Icons: <where, and nowhere else>.
```

## Layout, type, colour

| Anchor | Forces |
|---|---|
| `asymmetric grid with one dominant element` | hierarchy instead of equal tiles |
| `modular type scale, one ratio` | a few related sizes |
| `line length 45–90 characters` | readable paragraphs |
| `text-wrap: balance` (short headings) / `pretty` (body) | even headings, no orphans |
| `font-variant-numeric: tabular-nums` | columns and counters do not jump |
| `negative tracking only on large sizes` | tidy headlines |
| `8 px spacing rhythm, proximity before borders` | grouping without boxes |
| `container queries` | a component adapts to its own slot |
| `OKLCH palette` | even lightness steps, predictable dark mode |
| `contrast 4.5:1 text, 3:1 large text and UI parts` | measurable legibility (WCAG 2.2) |
| `neutrals tinted toward the brand hue, one accent` | coherence |
| `one elevation rule: border or soft shadow` | one source of depth |
| `real content, longest realistic strings` | layout proven on actual data |
| `states: default, hover, focus-visible, active, disabled, loading, empty, error` | complete component |

## Motion

| Anchor | Forces |
|---|---|
| `ease-out on enter, ease-in on exit` | arrives fast and settles; leaves accelerating |
| `cubic-bezier(0.05, 0.7, 0.1, 1)` in, `cubic-bezier(0.3, 0, 0.8, 0.15)` out | Material 3 emphasised curves |
| `spring via CSS linear()` | spring settle without a library |
| `View Transitions with view-transition-name` (unique names) | the same object travels between views |
| `scroll-driven: animation-timeline: view()` | reveal tied to scroll; check browser support, keep a static state |
| `animate transform and opacity only` | smooth, no layout recalculation |
| `one orchestrated moment` | one strong motion, not fade-up everywhere |
| `motion shows state change` | no decorative loops |
| `prefers-reduced-motion fallback` | calm version |

## Picture of a screen (mockup for a generator)

Say `flat, straight-on desktop screenshot`, give two or three rows of real content, name the accent colour and its only uses, and say where icons go. "Small line icons" alone puts an icon in every table cell.
