// Zlecenia czterech arkuszy ikon dla Codeksa: node arkusze.mjs <katalog> <n>
import { writeFileSync } from 'node:fs'

const HEAD = `Generate exactly ONE image with your image generation tool, at the highest quality and largest size it offers, and stop.
Do not copy, open, inspect or revise it, write no files and no code. Answer with one word: done.

A sheet of twelve game icons, three rows of four, that belong to exactly the same family as the attached sheet: the same bold
near-black outline of even weight, the same crisp cartoon shapes with hard-edged cel shading, polished orange metal,
saturated blue, cream paper, warm wood, glossy highlights. Each is one simple chunky object with few large shapes and a
silhouette readable at 32 pixels, seen from the front, filling its cell equally.
`
const TAIL = `
Landscape image, a strict even grid, generous empty space between the objects, no object touches another, each object is one
connected piece and whole. Background perfectly flat pure magenta #ff00ff with no shadow, glow or gradient on it, and no
magenta, pink or purple anywhere in the objects. No text, no letters.
`
export const SHEETS = {
  1: { names: ['stage', 'prompt', 'humanize', 'crew', 'branch', 'help', 'audit', 'changelog', 'handover', 'tour', 'backup', 'clean'], rows: `
Row 1: a blue map pin standing on a short curved piece of stone road; an orange magic wand with a big gold star tip; a blue
feather quill standing in a round ink bottle with an orange collar; a wooden ship's steering wheel with an orange metal rim
and a blue hub.
Row 2: a forked wooden branch with two green leaves; an open cream book with a glowing yellow light bulb above and touching its
pages; a cream clipboard with an orange clip and three green check marks; a closed blue notebook with an orange elastic band and
a pencil at its side.
Row 3: a cardboard parcel tied with a blue ribbon bow; a brass compass with a blue dial and an orange needle; a blue safe with
an orange round wheel handle; a short broom with an orange handle and blue bristles.` },
  2: { names: ['security', 'update', 'models', 'adopt', 'now', 'commands', 'costs', 'savings', 'docs', 'map', 'lifebuoy', 'project'], rows: `
Row 1: a blue shield with an orange metal rim and a white check mark; a blue and orange rocket pointing up; an orange metal
control box with three blue sliders; a green sprout with two leaves in a round blue pot.
Row 2: a brass lantern with a warm glowing flame behind glass; an open orange toolbox with a wrench and a screwdriver sticking
out; a brown leather pouch overflowing with gold coins; a glossy blue piggy bank with an orange snout and a gold coin in its slot.
Row 3: three standing books, blue, orange and cream, held together by a belt; a folded cream paper map with a dotted orange
route and a blue pin; a blue and white life buoy with an orange rope; a wooden treasure chest with orange metal bands, open and
full of gold.` },
  3: { names: ['today', 'cachehit', 'calls', 'question', 'done', 'error', 'working', 'search', 'doc', 'page', 'folder', 'archive'], rows: `
Row 1: a small tear-off desk calendar with an orange top and a yellow sun on its page; a glowing light blue crystal held in an
orange metal clamp; a cream paper plane with blue wing edges; a cream envelope closed with a round blue wax seal.
Row 2: a round green medal with a white check mark and a short blue ribbon; an orange warning triangle with rounded corners and a
dark exclamation mark; a dark blue anvil with an orange hammer resting on it; a magnifying glass with an orange metal rim and a
wooden handle.
Row 3: a cream sheet of paper with a folded blue corner and four dark blue text lines drawn as plain bars; a cream page with an
orange browser bar on top holding three round dots and a blue picture block below; a blue folder with an orange tab and cream
sheets inside; a wooden archive box with a lid, an orange metal label holder and a round finger hole.` },
  4: { names: ['agents', 'keeper', 'keepwarm', 'handoff', 'mods', 'browser', 'funnel', 'router', 'effort', 'research', 'palette', 'core'], rows: `
Row 1: a blue headset with an orange microphone; a blue thermos flask with an orange metal cup on top; a round orange kettle with
a short curl of white steam touching its spout; a relay baton, blue with orange metal ends, standing slightly slanted.
Row 2: two interlocked jigsaw puzzle pieces, one blue and one orange; a round brass ship's porthole with blue sky and a small
white cloud behind its glass; an orange metal funnel with one blue drop attached under its spout; a railway switch lever with a
red-orange handle on a dark blue base with a white arrow plate.
Row 3: a round speed gauge with an orange metal rim, a cream dial with a green, yellow and orange arc and a dark needle; a blue
microscope with orange metal parts; a wooden painter's palette with blue, orange, green and yellow paint dabs; a big faceted blue
gem in an orange metal ring.` },
}
if (process.argv[3]) writeFileSync(`${process.argv[2]}/zlecenie.txt`, HEAD + SHEETS[process.argv[3]].rows + '\n' + TAIL)
