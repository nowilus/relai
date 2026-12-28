// What we ask Codex for: the two illustrations of the film, one order each. Both are the same room seen by the same camera, in the
// morning and in the evening; the second order takes the first picture as its model. The rules of the camera and the pose are the page's
// (CAMERA, L-0433). Run: node docs/zasoby/film/obrazy/zamow.mjs <name>
import { CAMERA } from '../../STRONA/GRAFIKI/zlecenia.mjs';

const STYL = `You are a master illustrator who draws for the film about RelAI, a tool that keeps the memory of a software project. The film is calm and dark; this picture fills the WHOLE frame.
The attached pictures show the house style ONLY: even bold dark contour with a deliberate line weight hierarchy (heaviest around the figure, thinner inside, hairlines for seams), razor-sharp closed outlines, four to five hard-edged tones per material, a few strokes of hatching in the deepest folds, small precise details of real things. Main colours: deep royal blue, warm orange, cream paper, with brass, wood brown and a little green. Colour grading: neutral white balance, gentle split toning (warm lights, cool shadows), full dynamic range with readable shadow detail.
Do not copy their figures, objects or composition. This is a NEW drawing without letters, words, digits or logo: the spines of the books are plain, the screen of the laptop cannot be read.`;

const POKOJ = `THE PLACE: the small back room of a bookshop, where its owner also runs the web shop. A solid old wooden desk stands in the lower right half of the picture. Behind it, across the whole width, tall dark shelves full of books go up out of the frame; at the far right a tall window. On the desk: an open laptop, a mug, a small stack of books, a brass desk lamp. A parcel wrapped in brown paper with string waits on the floor by the desk.
THE WOMAN is the owner: about forty, dark hair pinned up loosely, a deep blue cardigan over a cream shirt with rolled sleeves, an orange scarf. Her face is drawn naturally and soberly, as in a good adventure comic: normal small eyes, closed mouth, quiet and focused. No grin, no big eyes, no 3D-animation look. She sits on a wooden chair at the desk in near profile, facing left, seen from a few steps away; the figure from the waist up with the desk takes the lower right part of the frame, about half of its height.
THE LAPTOP stands on the desk in front of her, its screen turned to HER; we see it from its side and a little from behind, the lid as a thin foreshortened shape and only its glow on her face and hands.`;

const KADR = `FRAME: very wide, 16:9, the drawing runs out over all four edges, no border, no empty background. THE UPPER THIRD of the picture, and its whole left half, stay quiet and dark: shelves deep in shadow, few details, low contrast, because a large light sentence is laid over that part later. One light, one perspective: everything stands on or touches something, nothing floats, nothing looks pasted. Highest quality, largest size your tool offers.
Before you finish, check the picture: could this woman really do this with this object, seen from where her eyes are? If an object looks at us instead, turn it.`;

const zlecenie = (...czesci) => [STYL, CAMERA, POKOJ, ...czesci, KADR].join('\n\n');

export const ZLECENIA = {
  poranek: {
    refs: ['../../STRONA/GRAFIKI/oboz-surowy.webp', '../../STRONA/GRAFIKI/zapis-surowy.webp'],
    prompt: zlecenie(`THE MOMENT: early morning, the day begins. Low, soft sunlight comes in through the window at the right and lies in warm stripes on the desk, her sleeve and the nearest books; the rest of the room is still in cool blue shadow, the lamp is off. She has just sat down: her left hand rests on the edge of the laptop, whose lid she has opened a second ago, her right hand holds the mug by its handle, just above the desk, a little steam rising. She looks at the screen, upright and rested. A coat hangs on the back of the chair.`),
  },
  wieczor: {
    refs: ['./poranek.webp', '../../STRONA/GRAFIKI/oboz-surowy.webp'],
    prompt: zlecenie(`THE SAME PLACE, LATER: the first attached picture is the morning of this same day. Keep its camera, room, desk, shelves, window, woman, clothes and every object in its place, so that the two pictures could be laid over each other. Change only the time and what she does.
THE MOMENT: evening, the work is done. Behind the window it is dark blue night with a few small lights of the street. The brass lamp on the desk is on and is now the only warm light: a tight orange pool on the desk, her hands, the side of her face; the shelves sink in deep blue shadow. She closes the laptop: one hand, flat and relaxed, lowers the lid, which is almost shut, a thin line of its glow left between lid and keys. She looks at her hand on the lid, calm, shoulders down. The mug stands empty beside it.`),
  },
};
