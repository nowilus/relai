# How to phrase for each generator

Checked 2026-12-28. Model names and syntax change; when a detail matters, check the vendor's current guide.

| Generator | Form | Exclusions |
|---|---|---|
| GPT Image / Codex | full sentences in labelled blocks: scene, subject, details, constraints | plain words (`No extra text, no watermarks`); describe objects positively |
| FLUX | `Subject + Action + Style + Context`, most important first, usually 30–80 words | no negative prompt at all: positive description only |
| Veo | `Cinematography + Subject + Action + Context + Style and ambience` | list unwanted items without "no" (`wall, frame`) |
| Midjourney (tag-like) | short phrases, parameters at the end (`--ar`, `--stylize`, `--raw`) | `--no`; every word is read as its own exclusion (from search results, not the official page) |
| Stable Diffusion family (tags) | tags, sometimes weights | the separate negative prompt field (general knowledge, not checked) |
| Code (HTML, CSS, SVG) | rules and numbers, never words pasted into the page | — |

## Image template

```text
SCENE: <who> <does what> with <object>, <where>. <object> faces <its user>; we see its <back/edge>.
CAMERA AND BODY: candid, eye level of the figure, <lens> from <distance>; <posture, weight, grip>.
STYLE: <technique or medium>, <line or material>, <light with direction>, <3–5 colours>.
CONSTRAINTS: one picture, one light; everything touches something; <format, background, text>.
```

For tag generators compress the same order: subject and action, camera, technique, light, colours.

## Text in pictures

Quote the exact words, say `exactly once`, give the position and the type style; spell rare words letter by letter.

## Edits and series

- `change only X; keep everything else: <list>`.
- Feed the previous result back as the edit input; restate what must stay when it drifts.
- Several reference images: give each a role (`subject from image 1, style from image 2`).
- One variable per revision.
