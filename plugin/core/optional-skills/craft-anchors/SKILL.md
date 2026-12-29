---
name: craft-anchors
description: "Professional craft vocabulary and prompt composition for anything that will be looked at. Use BEFORE writing an image, video or 3D prompt and before designing a screen: images, photos, illustrations, characters, avatars, mascots, posters, editorial or print graphics, 3D renders, video, animation, landing pages, app UI, dashboards, UI motion. For any new page or screen invoke it TOGETHER WITH frontend-design, impeccable or ui-ux-pro-max, not instead: they choose the direction, this one supplies the vocabulary and the anti-slop checks. Also use when a result looks generic or like AI slop, hands or props are wrong, lighting is flat, a character drifts between versions, or the user asks to improve a visual prompt. Polish triggers: wygeneruj obraz, zrób grafikę, ilustrację, zdjęcie, postać, awatar, plakat, render, film, animację, stronę, ekran aplikacji, popraw prompt do obrazu, wygląda generycznie, AI slop. Not for data charts (dataviz), backend code or plain text writing."
---

# Craft anchors

An anchor is a concrete professional term that forces a visible behaviour: `hard-edged cel shading`, not `nice style`. This skill picks a few of them for the job and writes the order so that the scene survives.

It is a method, not a magic word list. In the one trial behind it (three subjects, one picture each), a clear job or scene plus a few anchors helped a lot on an app screen and an illustration, and little on a photo the model already did well. No single term is proven on its own, and camera or lens words are appearance cues, not physical simulation.

## Who wins

1. What the user asked for.
2. The project's own rules: `DESIGN.md`, brand files, instructions, remembered preferences and bans.
3. The medium's regime (table of conflicts below).
4. This skill's anchors and defaults.

When another design skill or a habit proposes something from the slop list, leave it out unless the user or the project asks for it.

## Procedure

1. **Name the medium and the generator** (or code, when you build the UI yourself).
2. **Name the risk**: what is most likely to come out wrong here? Use the lookup table.
3. **Read the reference file for that medium** — only that one — plus `references/generators.md` when a prompt goes to a generator.
4. **Write the scene first**, in sentences: who, where, doing what, with what, which way each object faces, where the camera is. For UI: the job of the screen, the one dominant element, the real content.
5. **Add 3–6 anchors**, at most one per axis: camera, light, line or material, colour, motion. Spend them where the risk is.
6. **Add constraints** briefly and positively ("an empty street", not "no people").
7. **Say what you chose in one line, in the user's language**, then proceed without waiting. Example: `Kotwice: kamera na wysokości oczu 85 mm · hierarchia grubości linii · pewny chwyt · ciepłe światła i chłodne cienie — popraw, jeśli chcesz inaczej.`

Keep scene, style and constraints in separate blocks. Choosing anchors never authorises extra generations: order only the images the user asked for, and announce any redo.

## Lookup: risk → anchors → file

| Medium / what goes wrong | Reach for | Reference |
|---|---|---|
| Hand and prop: floating grip, wrong scale | `proper functional grip that carries the weight`, `relaxed fingers`, `accurate object scale`, say which hand does what | `illustration.md` |
| Object presented to the viewer, posed figure | `candid, taken unnoticed`, every object `faces the person using it`, `we see its back / edge` | `illustration.md` |
| Pasted-on, floating elements | `one single picture, one light direction`, `grounded contact shadows`, overlapping bodies | `illustration.md` |
| "Illustration" comes out near-photographic | name the technique: `comic-book line art, hard-edged cel shading, 4–5 tones` | `illustration.md` |
| Stiff or weightless body | `weight over the supporting leg`, `contrapposto`, `line of action` | `illustration.md` |
| Flat lighting, muddy or blown tones | one named source with direction, `key-to-fill ratio`, `readable shadow detail`, `highlight roll-off` | `photo-3d.md` |
| Distorted or "phone-like" perspective | focal length **and** camera distance, one height | `photo-3d.md` |
| Plastic surfaces, waxy skin | named materials with `roughness`, seams and wear; `matte, tactile` | `photo-3d.md` |
| Generic UI: stat cards, charts, dark sidebar | job of the screen + one dominant element + real rows; `asymmetric grid` | `ui-motion.md` |
| Icons everywhere, visual noise | say where icons go (e.g. navigation only) | `ui-motion.md` |
| Motion on everything | `one orchestrated moment`, `motion shows state change`, reduced-motion fallback | `ui-motion.md` |
| Video scene falls apart | `one camera move and one subject action per shot`, actions in beats | `video.md` |
| Character drifts between versions or shots | full character block and palette repeated verbatim, reference images, `change only X; keep …` | `video.md`, `generators.md` |
| Print look is just a filter | named process with its mechanics: spot inks, misregistration, paper absorption | `print.md` |
| Text in the picture garbled or doubled | exact text in quotes, `exactly once`, position and type style | `generators.md` |

## Never combine

| Not together | Keep |
|---|---|
| isometric or orthographic + focal length, depth of field, vanishing point | one projection regime |
| wide lens up close + 85 mm portrait look; fisheye + straight architecture | one optic |
| shallow depth of field + deep focus | one |
| cel shading + subsurface scattering, skin pores, PBR | stylised **or** physical |
| risograph / screenprint + smooth gradients, HDR, gloss | spot inks |
| Rembrandt or split lighting + even shadowless light | one scheme |
| film stock + flat vector | one medium |
| two camera moves in one shot | one |
| bouncy spring + serious data screen | calm ease-out |

## Words and looks to leave out

Empty words: `8k`, `4k`, `masterpiece`, `best quality`, `award-winning`, `trending on ArtStation`, `hyperrealistic`, `ultra detailed`, `beautiful`, `stunning`, `epic`, bare `cinematic`, `professional photo`, `modern clean sleek UI`. Write the technique, material, light or size parameter instead.

Default slop, unless asked for: purple-blue gradients and neon glow on black; glassmorphism and floating orbs; three identical cards, cards inside cards; emoji as icons; one headline word in another colour; all-caps eyebrow over every section; fade-up on everything; in pictures plastic skin, broad grin, props held up to the camera, bokeh for no reason.

## Before sending, after receiving

Before: every object has a facing direction · no conflict from the table · at most 6 anchors · no empty words · no "no X" for something the model draws easily.

After: hands and grip · line of sight · contact shadows · one light · text spelled right and once · object scale. For UI also: does the screen still answer its job?

Revising: change **one thing**, list what stays, paste the character and palette block unchanged, pass the previous result as the edit input where the tool allows.

When the order goes through an agent (for example Codex calling an image tool), check what really reached the generator: an agent can shorten a prompt silently. In Codex the sent text is in `~/.codex/sessions/**/rollout-*<thread_id>.jsonl`, record `custom_tool_call`, field `input`. That folder lies outside the project: when access is refused or the file is missing, say in one line that the sent text was not checked and go on.
