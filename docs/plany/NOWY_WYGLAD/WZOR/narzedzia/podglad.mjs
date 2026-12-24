// A page with every scene and piece at the pane's widths: node podglad.mjs <out.html>
import { writeFileSync } from 'node:fs';
import { COMMAND_ICONS as C } from '../../../../../core/panel/icons-commands.mjs';
import { MOD_ICONS as M } from '../../../../../core/panel/icons-mods.mjs';
import { PANEL_ICONS as P } from '../../../../../core/panel/icons-panel.mjs';
import { GROUPS, FEATURED, NAMES, iconName } from '../../../../../core/panel/theme.mjs';
import { sceneNow } from '../../../../../core/panel/scene-now.mjs';
import { sceneCosts } from '../../../../../core/panel/scene-costs.mjs';
import { sceneDocs } from '../../../../../core/panel/scene-docs.mjs';
import { sceneCommands } from '../../../../../core/panel/scene-commands.mjs';
import { sceneMap } from '../../../../../core/panel/scene-map.mjs';
import { sceneHelp } from '../../../../../core/panel/scene-help.mjs';
import { roadTiles } from '../../../../../panel/hooks/plan-road.ts';
import { card, grid, heading, list, tabBar, tile } from '../../../../../core/panel/trail.mjs';

const stagesOf = (count, now) => Array.from({ length: count }, (_, i) => ({ id: `E${i + 1}`, state: i < now ? 'done' : i === now ? 'now' : i === now + 1 ? 'ready' : 'wait' }));
const S7 = stagesOf(7, 1);
const S16 = stagesOf(16, 8);
const road = (all, cur) => (n) => roadTiles(all, '', cur, n);
const tools = (ids) => ids.map((c) => ({ icon: C[iconName(c)], isOff: false }));
const groups = [
  { label: 'Praca', tools: tools([...GROUPS[0].commands, FEATURED[2]]) }, { label: 'Wiedza', tools: tools(GROUPS[1].commands) },
  { label: 'Porządek', tools: tools(GROUPS[2].commands) }, { label: 'Mody', tools: Object.values(M).map((icon, i) => ({ icon, isOff: i > 6 })) },
];
const docs = ['core', 'knowledge', 'plan', 'plans', 'other', 'archive'].map((key, g) => ({ key, docs: Array.from({ length: 8 + g * 3 }, (_, i) => ({ path: `${key}/${i}.md`, name: i ? `DOKUMENT_${i}.md` : 'DZIENNIK.md', isEdited: i < 2 && g < 4, isHot: i === 0 && g === 1, isNew: i === 1 && g === 2 })) }));
const phrases = ['kontynuujemy pracę', 'sprawdź status', 'kończymy na dziś', 'gotowi do wydania?', 'zapisz pracę'].map((phrase, i) => ({ phrase, isReading: i < 2 }));
const costs = [['cost', 1, 'ok', '$12.48', 'ta sesja'], ['five', 0.62, 'ok', '62 %', 'limit 5 h'], ['week', 0.08, 'bad', '8 %', 'tydzień'], ['cache', 0.4, 'mid', '24 min', 'cache']].map(([key, left, tone, value, label]) => ({ key, left, tone, value, label, title: label }));

const scenes = (px) => [
  sceneNow({ px, project: { name: 'RelAI', branch: 'main' }, stages: 7, tiles: road(S7, 'E2'), isWorking: true, agents: [{ role: 'developer', hue: 2 }] }),
  sceneCommands({ px, featured: { icon: C.stage, name: 'Etap planu', hue: 'amber' }, groups }),
  sceneCosts({ px, objects: costs }),
  sceneDocs({ px, isMoving: true, groups: docs }),
  sceneMap({ px, stages: 7, closed: 1, tiles: road(S7, 'E2'), branches: [{ stage: 'E1', isOpen: false }, { stage: 'E4', isOpen: true }, { stage: 'E4', isOpen: false }] }),
  sceneMap({ px, stages: 16, closed: 8, tiles: road(S16, 'E9'), branches: [{ stage: 'E8', isOpen: true }] }),
  sceneHelp({ px, phrases }),
];
const pieces = (px) => [
  tabBar(px, [['commands', 'clay', 'Komendy'], ['costs', 'teal', 'Koszty'], ['savings', 'green', 'Oszczędności'], ['docs', 'blue', 'Dokumenty'], ['map', 'amber', 'Mapa'], ['lifebuoy', 'clay', 'Pomoc']].map(([i, hue, label], k) => ({ icon: P[i], hue, label, isOn: k === 1 }))),
  heading(px, { icon: C.stage, title: 'Etapy w tej sesji', count: '4 · 2 ze zmianami', isOpen: true }),
  list(px, [1, 0.6, 0.2].map((share, i) => ({ icon: C.stage, hue: ['amber', 'teal', 'blue'][i], name: `NOWY_WYGLAD · E${i + 1}`, note: 'docs/plany', end: [{ words: '$4.20', tone: 't' }], share, isOpen: i === 1 }))),
  card(px, { icon: C.stage, hue: 'amber', eyebrow: 'NOWY_WYGLAD · E2 z 7', title: 'Rysunki i wspólny kod', note: 'w toku · 6 z 17 punktów', tone: 'ok', done: 6, total: 17, foot: 0 }),
  grid(px, GROUPS[1].commands.map((c) => ({ icon: C[iconName(c)], hue: 'blue', name: NAMES[c][0], note: NAMES[c][1] }))),
  (() => { const t = tile(Math.min(px, 300), { icon: P.costs, hue: 'amber', label: 'Koszt tej sesji', value: '$12.48', note: 'na tym etapie: $4.20', go: 'Koszty', isStart: true }); return { svg: t.base, width: t.width, height: t.height }; })(),
];
const col = (px) => `<div style="width:${px}px">${[...scenes(px), ...pieces(px)].map((d) => (d ? `<div style="margin:0 0 12px"><img alt="" width="${d.width}" height="${d.height}" src="data:image/svg+xml;base64,${Buffer.from(d.svg).toString('base64')}"></div>` : '<p style="color:red">brak</p>')).join('')}</div>`;
const widths = [232, 345, 450, 705];
writeFileSync(process.argv[2], `<!doctype html><meta name="color-scheme" content="dark light"><style>body{margin:14px;display:flex;gap:26px;background:#1f1f1e}@media (prefers-color-scheme:light){body{background:#fff}}</style>${widths.map(col).join('')}`);
for (const px of widths) console.log(px, scenes(px).map((s) => (s ? `${s.height}:${(s.svg.length / 1000).toFixed(0)}k` : '-')).join(' '), '|', pieces(px).map((s) => (s ? `${(s.svg.length / 1000).toFixed(0)}k` : '-')).join(' '));
