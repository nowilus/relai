// The Claude Code window of the page: the three bars above the prompt and the six tabs of the panel, put together from
// the very functions the mods draw with (core/panel), on the sample project of okno-dane.mjs. One drawing is one file:
// a tab in one language at one width. The order of the pieces follows panel/hooks/pane-*.tsx; no colour, icon or word of
// the panel is written here. Pure functions: makiety.mjs saves what they return.
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PLUGINY } from "../js/konfigurator.js";
import * as SAMPLE from "./okno-dane.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = resolve(HERE, "..", "..");

export const LANGUAGES = Object.freeze(["pl", "en"]);
/** The tabs by id with the panel's own words for them (TABS in panel/hooks/pane-parts.tsx). */
export const TAB_LABELS = Object.freeze({ now: "Teraz", commands: "Komendy", costs: "Koszty", docs: "Dokumenty", map: "Mapa", help: "Pomoc" });
export const TABS = Object.freeze(Object.keys(TAB_LABELS));
/** CSS px of the drawings: the panel beside a chat and the panel of a phone; the bars likewise. */
export const WIDTHS = Object.freeze({ panel: Object.freeze({ szeroki: 520, waski: 336 }), paski: Object.freeze({ szeroki: 640, waski: 336 }) });
const GAP = 12; // px between two pieces of a tab
const LINE = Object.freeze({ font: 12, height: 17 });

const CORE_FILES = Object.freeze([
  "agentfigure.mjs", "drawnbutton.mjs", "drawntext.mjs", "icons-commands.mjs", "icons-mods.mjs", "icons-panel.mjs", "lang.mjs", "mascots.mjs",
  "objectrow.mjs", "pathrule.mjs", "plan-state.mjs", "scene-commands.mjs", "scene-costs.mjs", "scene-docs.mjs", "scene-help.mjs", "scene-map.mjs",
  "scene-now.mjs", "signpost.mjs", "slurps.mjs", "stageart.mjs", "theme.mjs", "trail.mjs",
]);
const WORD_FILES = Object.freeze(["agent-pane", "bar", "command-form", "commands", "costs", "docs", "frame", "help", "map", "now", "plan", "theme"]);

/** Everything of core/panel the window is drawn with, and the road's own rule of the panel (a file of types and pure code). */
export async function loadCore(repoRoot = DEFAULT_ROOT) {
  const load = (...parts) => import(pathToFileURL(join(repoRoot, ...parts)).href);
  const parts = await Promise.all(CORE_FILES.map((name) => load("plugin", "core", "panel", name)));
  const kit = await load("plugin", "core", "panel", "trailkit.mjs");
  const words = await Promise.all(WORD_FILES.map((name) => load("plugin", "core", "panel", `words-${name}.mjs`)));
  const commands = await load("plugin", "core", "panel", "commands.mjs");
  const road = await load("panel", "hooks", "plan-road.ts");
  return { ...Object.assign({}, ...parts), kit, roadTiles: road.roadTiles, MOD_FORMS: commands.MOD_FORMS, words: words.map((w) => w.EN) };
}

// ---- putting drawings together -------------------------------------------------------------------

/** The page is dark whatever the system says, so its drawings keep the dark palette only. */
export function darkOnly(svg) {
  const LIGHT = "@media (prefers-color-scheme:light)";
  let out = svg;
  for (let at = out.indexOf(LIGHT); at >= 0; at = out.indexOf(LIGHT)) {
    let end = out.indexOf("{", at) + 1;
    for (let depth = 1; depth > 0 && end < out.length; end += 1) depth += out[end] === "{" ? 1 : out[end] === "}" ? -1 : 0;
    out = out.slice(0, at) + out.slice(end);
  }
  return out;
}

/** Two drawings in one file would share their ids: each gets a prefix of its own. */
export function scoped(svg, prefix) {
  return svg
    .replace(/\bid=(["'])([^"']+)\1/g, (_, q, id) => `id=${q}${prefix}${id}${q}`)
    .replace(/\bhref=(["'])#([^"']+)\1/g, (_, q, id) => `href=${q}#${prefix}${id}${q}`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}${id})`);
}

const placed = (svg, x, y, width) => svg.replace(/^<svg /, `<svg x="${x}" y="${y}" `).replace(/width=(["'])100%\1/, `width="${width}"`);
const frame = (width, height, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>\n`;

/** Pieces with their places → one drawing. @param {{ svg: string, x: number, y: number, width: number }[]} pieces */
const together = (width, height, pieces) => frame(width, height, pieces.map((p, i) => placed(scoped(darkOnly(p.svg.trim()), `p${i}`), p.x, p.y, p.width)).join(""));

/** Pieces one under another. @param {number} width @param {readonly ({ svg: string, width: number, height: number, x?: number, gap?: number } | null)[]} pieces */
function stacked(width, pieces) {
  const missing = pieces.findIndex((p) => p === null);
  if (missing >= 0) throw new Error(`okno: element ${missing} zakładki nie dał się narysować przy ${width} px`);
  const laid = pieces.reduce((all, p) => {
    const y = all.y + (all.out.length ? p.gap ?? GAP : 0);
    return { y: y + p.height, out: [...all.out, { svg: p.svg, x: p.x ?? 0, y, width: p.width, height: p.height }] };
  }, { y: 0, out: [] });
  const places = laid.out.map(({ x, y, width: w, height }) => ({ x, y, width: w, height })); // where each piece stands, for one who points at it
  return { width, height: Math.ceil(laid.y), svg: together(width, Math.ceil(laid.y), laid.out), places };
}

// ---- the tools one tab is drawn with ---------------------------------------------------------------

/** The panel's own translator, except that English words nobody wrote are an error here, not Polish on an English page. */
export function strictTranslator(core) {
  const pairs = Object.assign({}, ...core.words);
  const tr = core.translator(pairs);
  const known = (key) => {
    if (core.language() === "en" && !Object.hasOwn(pairs, key)) throw new Error(`okno: brak angielskich słów panelu dla „${key}”`);
  };
  const said = (words, ...values) => {
    known(typeof words === "string" ? words : words.reduce((all, part, i) => `${all}{${i}}${part}`));
    return tr(words, ...values);
  };
  const noun = (n, ...forms) => { known(forms.join("|")); return tr.noun(n, ...forms); };
  return Object.assign(said, { noun, count: (n, ...forms) => `${n} ${noun(n, ...forms)}` });
}

/** @param {typeof SAMPLE} data the project to show: the page's sample, or another one of the same shape (the film's day) */
function toolsOf(core, language, px, data) {
  const { kit } = core;
  const tr = strictTranslator(core);
  const names = data.NAMES[language];
  const { stages } = core.parseStatus(data.SAMPLE_STATUS);
  const own = stages.map((s) => ({ ...s, name: names.stages[s.id] ?? s.name }));
  const STATE = { ZREALIZOWANY: "done", "W TOKU": "now", "GOTOWY DO STARTU": "ready" };
  const states = own.map((s) => ({ id: s.id, state: STATE[s.status] ?? "wait" }));
  const now = own.find((s) => s.status === "W TOKU") ?? own.find((s) => s.status === "GOTOWY DO STARTU");
  /** A sentence the app says in its own letters; here in the page's. */
  const line = (words, tone = "m", font = LINE.font) => {
    const pen = kit.pen();
    const rows = core.wrap(kit.plain(words), font, px - 6, 4);
    const height = rows.length * LINE.height + 2;
    return { svg: pen.done(px, height, rows.map((t, i) => pen.say(t, font, 2, 13 + i * LINE.height, `var(--${tone})`)).join("")), width: px, height };
  };
  /** Drawings side by side, wrapped where the row ends. */
  const row = (all, gap = 14) => {
    const laid = all.reduce((r, d) => {
      const isNext = r.x > 0 && r.x + d.width > px;
      const [x, y] = isNext ? [0, r.y + r.tall + 6] : [r.x, r.y];
      return { x: x + d.width + gap, y, tall: isNext ? d.height : Math.max(r.tall, d.height), out: [...r.out, { svg: d.svg, x, y, width: d.width }] };
    }, { x: 0, y: 0, tall: 0, out: [] });
    const height = laid.y + laid.tall;
    return { svg: together(px, height, laid.out), width: px, height };
  };
  const button = (label, icon, role) => core.drawnButton({ label: kit.plain(label), icon, role });
  /** Tiles in columns of 250 px at least, a road joining those of one column. */
  const tiles = (all) => {
    const cols = px >= 500 ? 2 : 1;
    const width = Math.floor(px / cols) - (cols > 1 ? 6 : 0);
    const placedTiles = all.flatMap((t, i) => {
      const d = core.tile(width, { ...t, isStart: i < cols, isEnd: i + cols >= all.length });
      if (!d) throw new Error(`okno: kafel „${t.label}” ma znak spoza kroju`);
      const at = { x: (i % cols) * Math.floor(px / cols), y: Math.floor(i / cols) * d.height, width };
      return [{ svg: d.base, ...at }, { svg: d.still, ...at }];
    });
    const height = Math.ceil(all.length / cols) * 66;
    return { svg: together(px, height, placedTiles), width: px, height };
  };
  const roadOf = (count) => core.roadTiles(states, "", now.id, count);
  return { core, kit, tr, language, px, data, names, stages: own, states, now, line, row, button, tiles, roadOf, closed: own.filter((s) => s.status === "ZREALIZOWANY").length };
}

const percent = (t, n) => (t.language === "en" ? `${n}%` : `${n} %`);
const usd = (n) => `$${n.toFixed(2)}`;
const callsOf = (t, n) => t.tr.count(n, "wywołanie", "wywołania", "wywołań");

function tabBarOf(t, open) {
  const { core, tr } = t;
  return core.tabBar(t.px, TABS.map((id) => {
    const [icon, hue] = core.TAB_ICONS[id];
    return { icon: core.PANEL_ICONS[icon], hue, label: tr(TAB_LABELS[id]), isOn: id === open };
  }));
}

// ---- the six tabs, in the order of panel/hooks/pane-*.tsx --------------------------------------------

/** The point worked on, else the next one, else that none is left: nowWords of panel/hooks/pane-now.tsx. */
function pointWords({ tr, language, data: { PROGRESS } }) {
  if (PROGRESS.now) return tr`w toku: ${PROGRESS.now[language]}`;
  return PROGRESS.next ? tr`następny: ${PROGRESS.next[language]}` : tr("wszystkie punkty odhaczone");
}

/** The plan's limit with the least left; the choice and the hues are the panel's (panel/hooks/now-figures.ts, pane-now.tsx). */
function nearestLimit(tr, measures) {
  const leftOf = (name) => Math.round(measures.find((m) => m.name === name).left * 100);
  const [five, week] = [{ name: tr("Limit 5 godzin"), left: leftOf("five") }, { name: tr("Limit tygodnia"), left: leftOf("week") }];
  const nearest = week.left < five.left ? week : five;
  return { ...nearest, hue: nearest.left < 10 ? "clay" : nearest.left < 30 ? "amber" : "teal" };
}

function nowTab(t) {
  const { core, tr, px } = t;
  const { AGENTS, BRANCH, COSTS, DOCS, MEASURES, PROGRESS } = t.data;
  const isRunning = t.now.status === "W TOKU";
  const limit = nearestLimit(tr, MEASURES);
  const checks = tr("punktów weryfikacji");
  return [
    core.sceneNow({ px, project: { name: t.names.project, branch: BRANCH }, stages: t.stages.length, isWorking: true, agents: AGENTS, tiles: t.roadOf }),
    core.card(px, {
      icon: core.COMMAND_ICONS.stage, hue: "amber", eyebrow: tr`${t.names.plan} · ${t.now.id} z ${t.stages.length}`, title: t.now.name, tone: isRunning ? "ok" : "run",
      note: [core.statusWords(t.now.status), tr`${PROGRESS.done} z ${PROGRESS.total} ${checks}`, pointWords(t)].join(" · "), done: PROGRESS.done, total: PROGRESS.total, foot: 0,
    }),
    ...(t.data.IS_ASKED ? [] : [{ ...t.button(isRunning ? tr`Wróć do etapu ${t.now.id}…` : tr`Uruchom etap ${t.now.id}…`, "play", "main"), x: px < 320 ? 63 : 79, gap: 0 }]), // one main button at a time: none while a card asks
    t.line(tr`Ta sesja: ${`${t.names.plan} · ${t.now.id}`} — ${tr("aktywny plan")}${""}`),
    t.tiles([
      { icon: core.PANEL_ICONS.costs, hue: "amber", label: tr("Koszt tej sesji"), value: usd(COSTS.session), note: tr`z tego na ten etap: ${usd(COSTS.stage)}`, go: tr("Koszty") },
      { icon: core.PANEL_ICONS.now, hue: limit.hue, label: limit.name, value: tr`zostało ${limit.left} %`, note: tr("najbliższy z limitów planu"), go: tr("Koszty") },
      { icon: core.PANEL_ICONS.docs, hue: "blue", label: tr("Zmienione dokumenty"), value: String(DOCS[t.language].length), note: tr("od ostatniego commita"), go: tr("Dokumenty") },
      { icon: core.PANEL_ICONS.map, hue: "green", label: tr("Postęp planu"), value: tr`${t.closed} z ${t.stages.length}`, note: tr`${t.language === "en" ? "stages" : "etapów"} zamkniętych`, go: tr("Mapa") },
    ]),
  ];
}

function commandsTab(t) {
  const { core, tr, px } = t;
  const iconOf = (command) => core.COMMAND_ICONS[core.iconName(command)] ?? core.MOD_ICONS[core.MOD_ICON_NAMES[command]] ?? core.PANEL_ICONS.commands;
  const LOOK = { work: ["crew", "amber", "Praca"], know: ["help", "blue", "Wiedza"], care: ["security", "green", "Porządek"] };
  const HUES = ["amber", "teal", "clay"];
  const tool = (command) => ({ icon: iconOf(command), isOff: false });
  const cell = (command, hue) => ({ icon: iconOf(command), hue, name: tr(core.NAMES[command][0]), note: tr(core.NAMES[command][1]) });
  const [first, ...others] = core.FEATURED;
  const groups = [
    ...core.GROUPS.map((g, i) => ({ label: tr(LOOK[g.id][2]), tools: [...g.commands, ...(i === 0 ? others : [])].map(tool) })),
    { label: tr("Mody"), tools: core.MOD_FORMS.map((f) => tool(f.command)) },
  ];
  return [
    core.sceneCommands({ px, featured: { icon: iconOf(first), name: tr(core.NAMES[first][0]), hue: "amber" }, groups }),
    core.heading(px, { icon: core.PANEL_ICONS.done, title: tr("Polecane teraz"), count: "", isOpen: null }),
    core.grid(px, core.FEATURED.map((command, i) => cell(command, HUES[i]))),
    ...core.GROUPS.flatMap((g, i) => [
      core.heading(px, { icon: core.COMMAND_ICONS[LOOK[g.id][0]], title: tr(g.title), count: String(g.commands.length), isOpen: i === 0 }),
      ...(i === 0 ? [core.grid(px, g.commands.map((command) => cell(command, LOOK[g.id][1])))] : []),
    ]),
    core.heading(px, { icon: core.MOD_ICONS.mods, title: tr("Mody"), count: tr`${core.MOD_FORMS.length} · ${core.MOD_FORMS.length} w tej sesji`, isOpen: false }),
  ];
}

function costsTab(t) {
  const { core, tr, px } = t;
  const { COSTS } = t.data;
  const icons = core.PANEL_ICONS;
  const most = Math.max(...COSTS.stages.map((s) => s.usd));
  const HUES = ["amber", "teal", "blue"];
  const leftOf = (name) => t.data.MEASURES.find((m) => m.name === name).left;
  const inPercent = (share) => Math.round(share * 100);
  const objects = [
    { key: "cost", left: null, tone: "none", value: usd(COSTS.session), label: tr("ta sesja") },
    { key: "five", left: leftOf("five"), tone: "ok", value: percent(t, inPercent(leftOf("five"))), label: tr("limit 5 h") },
    { key: "week", left: leftOf("week"), tone: "ok", value: percent(t, inPercent(leftOf("week"))), label: tr("Limit tygodnia").toLowerCase() },
    { key: "cache", left: 0.87, tone: "ok", value: percent(t, COSTS.cachePercent), label: tr("z cache") },
  ].map((o) => ({ ...o, title: `${o.label}: ${o.value}` }));
  return [
    core.sceneCosts({ px, objects }),
    core.heading(px, { icon: icons.costs, title: tr("Wydane"), count: usd(COSTS.session), isOpen: true }),
    t.tiles([
      { icon: icons.calls, hue: "amber", label: tr("Zmierzone przez panel"), value: usd(COSTS.session), note: `${callsOf(t, COSTS.calls)}, ${tr.count(COSTS.turns, "tura", "tury", "tur")}`, go: "" },
      { icon: icons.cachehit, hue: "teal", label: tr("Z pamięci podręcznej"), value: percent(t, COSTS.cachePercent), note: tr`oszczędność ${usd(COSTS.cacheSaved)}`, go: "" },
      { icon: icons.project, hue: "blue", label: tr("Cały projekt"), value: usd(COSTS.project), note: tr`${COSTS.sessions} ${tr.noun(COSTS.sessions, "sesja", "sesje", "sesji")} z pomiarem${""}`, go: "" },
      { icon: icons.today, hue: "green", label: tr("Dzisiaj"), value: usd(COSTS.today), note: tr("sesje zaczęte dziś"), go: "" },
    ]),
    t.line(tr("Na co poszło w tej sesji"), "t", 13),
    t.row(["Etapy", "Modele", "Agenci", "W czasie"].map((name, i) => t.button(tr(name), i ? "list" : "yes", i ? "calm" : "main"))),
    core.list(px, COSTS.stages.map((s, i) => ({
      icon: core.COMMAND_ICONS.stage, hue: HUES[i], name: s.id ? `${t.names.plan} · ${s.id}` : tr("Praca poza etapem"), note: `${percent(t, Math.round((s.usd / COSTS.session) * 100))} · ${callsOf(t, s.calls)}`,
      end: [{ words: usd(s.usd), tone: "t" }], share: s.usd / most,
    }))),
    core.heading(px, { icon: icons.savings, title: tr("Zaoszczędzone"), count: usd(COSTS.cacheSaved), isOpen: false }),
    core.heading(px, { icon: icons.now, title: tr("Limity planu"), count: tr`zostało ${inPercent(leftOf("five"))} %`, isOpen: false }),
    core.heading(px, { icon: icons.page, title: tr("Kontekst"), count: tr`zajęte ${percent(t, inPercent(1 - leftOf("ctx")))}`, isOpen: false }),
  ];
}

function docsTab(t) {
  const { core, tr, px } = t;
  const { DOCS, SHELF_REST } = t.data;
  const docs = DOCS[t.language];
  const GROUP_LOOK = { core: ["doc", "amber"], knowledge: ["search", "teal"], plan: ["map", "clay"] };
  const rest = (key, n) => Array.from({ length: n }, (_, i) => ({ path: `${key}/${i * 7}`, name: "", isEdited: false, isHot: false, isNew: false }));
  const groups = Object.entries(SHELF_REST).map(([key, n]) => ({
    key, docs: [...docs.filter((d) => d.group === key).map((d) => ({ path: d.path, name: d.name, isEdited: true, isHot: d.isHot, isNew: false })), ...rest(key, n)],
  }));
  const all = groups.reduce((sum, g) => sum + g.docs.length, 0);
  return [
    core.sceneDocs({ px, isMoving: false, groups }),
    t.row([
      t.button(tr`Zmienione: ${docs.length}`, "yes", "main"), t.button(tr`Wszystkie: ${all}`, "list", "calm"),
      t.button(tr("Lista"), "yes", "main"), t.button(tr("Foldery"), "pane", "calm"),
    ]),
    core.heading(px, { icon: core.PANEL_ICONS.docs, title: tr("Zmienione dokumenty"), count: tr`${docs.filter((d) => d.isHot).length} w tej turze`, isOpen: null }),
    core.list(px, docs.map((d) => ({
      icon: core.PANEL_ICONS[GROUP_LOOK[d.group][0]], hue: GROUP_LOOK[d.group][1], name: d.name, note: d.note,
      end: [{ words: `+${d.plus}`, tone: "ok" }, ...(d.minus ? [{ words: `–${d.minus}`, tone: "bad" }] : [])], share: null,
    }))),
  ];
}

function mapTab(t) {
  const { core, tr, px } = t;
  const { BRANCHES, COSTS } = t.data;
  const icons = core.PANEL_ICONS;
  const LOOK = { ZREALIZOWANY: [icons.done, "green"], "W TOKU": [icons.working, "amber"], "GOTOWY DO STARTU": [core.COMMAND_ICONS.stage, "teal"] };
  return [
    core.sceneMap({ px, stages: t.stages.length, closed: t.closed, branches: BRANCHES, tiles: t.roadOf }),
    core.card(px, {
      icon: icons.map, hue: "amber", eyebrow: tr("Aktywny plan"), title: t.names.plan, tone: "m", done: t.closed, total: t.stages.length, foot: 0,
      note: [tr`${t.closed} z ${t.stages.length} zamkniętych`, usd(COSTS.project), `${t.now.id} ${core.statusWords(t.now.status)}`].join(" · "),
    }),
    core.heading(px, { icon: core.COMMAND_ICONS.stage, title: tr("Etapy planu"), count: String(t.stages.length), isOpen: true }),
    core.list(px, t.stages.map((s) => {
      const [icon, hue] = LOOK[s.status] ?? [icons.doc, "stone"];
      return { icon, hue, name: `${s.id} · ${s.name}`, note: core.statusWords(s.status), end: [], share: null };
    })),
    core.heading(px, { icon: icons.folder, title: tr("Inne plany"), count: "1", isOpen: false }),
    core.heading(px, { icon: icons.archive, title: tr("Archiwum planów"), count: "3", isOpen: false }),
  ];
}

function helpTab(t) {
  const { core, tr, px } = t;
  const icons = core.PANEL_ICONS;
  const phrases = t.data.PHRASES[t.language];
  return [
    core.sceneHelp({ px, phrases }),
    core.heading(px, { icon: icons.calls, title: tr("Gotowe frazy"), count: "", isOpen: null }),
    core.grid(px, phrases.map((p) => ({ icon: p.isReading ? icons.search : icons.question, hue: p.isReading ? "green" : "amber", name: p.phrase, note: `${tr(p.isReading ? "od razu" : "po „Tak”")} · ${p.effect}` }))),
    core.heading(px, { icon: icons.lifebuoy, title: tr("Co robi każda fraza"), count: "12", isOpen: false }),
    core.heading(px, { icon: icons.commands, title: tr("Ściąga komend"), count: String(Object.keys(core.NAMES).length), isOpen: false }),
    core.heading(px, { icon: core.MOD_ICONS.mods, title: tr("Do czego jest który mod"), count: String(Object.keys(PLUGINY).length), isOpen: false }),
  ];
}

const TAB_OF = Object.freeze({ now: nowTab, commands: commandsTab, costs: costsTab, docs: docsTab, map: mapTab, help: helpTab });

// ---- the three bars ------------------------------------------------------------------------------------

function planBar(t) {
  const { core, tr, px } = t;
  const { BRANCH, PROGRESS } = t.data;
  const isNarrow = px < 480;
  const post = core.signpost(t.names.project, BRANCH, 112);
  const panel = t.button("Panel", "pane", "calm");
  const tiles = t.roadOf(Math.min(t.stages.length, Math.floor((px - post.width - 8) / 40)));
  const words = [
    [[tr`${t.closed} z ${t.stages.length}`, "run"], [t.names.plan, "m"]], [[t.now.id, "run"], [t.now.name, "t"]], [[core.statusWords(t.now.status), t.now.status === "W TOKU" ? "ok" : "run"], [`· ${tr`${PROGRESS.done} z ${PROGRESS.total}`}`, "m"]],
  ].map((parts, i) => core.wordsSvg(parts.map(([w, tone]) => ({ words: w, tone })), i === 1 ? 15 : 12));
  const road = tiles.map((tile, i) => ({ svg: core.stageTileSvg(tile), x: post.width + 8 + i * 40, y: 0, width: 40 }));
  const from = isNarrow ? 4 : post.width + 8 + tiles.length * 40 + 14;
  const top = isNarrow ? 70 : 6;
  const height = isNarrow ? 126 : 66;
  return { width: px, height, svg: together(px, height, [
    { svg: post.svg, x: 0, y: 0, width: post.width }, ...road,
    ...words.map((w, i) => ({ svg: w.svg, x: from, y: top + i * 19, width: w.width })),
    { svg: panel.svg, x: px - panel.width, y: isNarrow ? 82 : 20, width: panel.width },
  ]) };
}

function agentsBar(t) {
  const { core, tr, px } = t;
  const { AGENTS, FINISHED_AGENTS } = t.data;
  const taken = [];
  const isNarrow = px < 480;
  const step = isNarrow ? px / 2 : 190;
  const people = AGENTS.flatMap((a, i) => {
    const name = core.nameFor(a.role, taken);
    taken.push(name);
    const x = Math.round(i * step);
    const room = step - 58;
    return [
      { svg: core.agentFigureSvg(a.role, a.hue, { status: "running", phase: i * 0.4, px: 46 }), x, y: 0, width: 46 },
      { svg: core.wordsSvg([{ words: core.sayName(name), tone: "t" }], 13.5, room).svg, x: x + 54, y: 5, width: room },
      { svg: core.wordsSvg([{ words: a.act[t.language], tone: "m" }], 11.5, room).svg, x: x + 54, y: 25, width: room },
    ];
  });
  const said = [
    [AGENTS.length, tr.noun(AGENTS.length, "pracuje", "pracują", "pracuje")], [FINISHED_AGENTS, tr.noun(FINISHED_AGENTS, "skończył", "skończyli", "skończyło")],
  ].filter(([n]) => n > 0).map((pair) => pair.join(" ")).join(" · ");
  const count = core.wordsSvg([{ words: said, tone: "m" }], 12);
  return { width: px, height: 48, svg: together(px, 48, [...people, ...(isNarrow ? [] : [{ svg: count.svg, x: px - count.width, y: 15, width: count.width }])]) };
}

function cacheBar(t, measures = t.data.MEASURES) {
  const { core, px, language } = t;
  const drawingOf = (m) => (m.name === "cache" ? core.stopwatch(m.left, m.tone) : m.name === "reset" ? core.alarmClock(m.minutes) : m.name === "cost" ? core.coin() : core.slurp(m.name, m.left, m.tone, m.mark ?? null));
  const objects = measures.map((m) => {
    const value = language === "en" ? m.value.replace(" %", "%") : m.value;
    return { key: m.name, drawing: drawingOf(m), width: core.objectWidth(m.name), label: m.label[language], value, tone: m.tone, title: `${m.label[language]}: ${value}` };
  });
  return { ...core.objectRow(objects, px), width: px };
}

/** The three bars as the app shows them, a line of the path between two. */
function barsOf(t) {
  const { core, px } = t;
  const agents = t.data.AGENTS.length ? [{ ...core.pathRule(px, 1), gap: 4 }, { ...agentsBar(t), gap: 6 }] : []; // no agents, no bar of theirs
  return stacked(px, [planBar(t), ...agents, { ...core.pathRule(px, 2), gap: 4 }, { ...cacheBar(t), gap: 6 }]);
}

// ---- every drawing of the window ------------------------------------------------------------------------

/** One tab with the tabs on top, as the panel stands beside the chat. */
export function tabDrawing(core, language, tab, px, data = SAMPLE) {
  core.setLanguage(language);
  try {
    const t = toolsOf(core, language, px, data);
    return stacked(px, [tabBarOf(t, tab), ...TAB_OF[tab](t)]);
  } finally { core.setLanguage("pl"); }
}

export function barsDrawing(core, language, px, data = SAMPLE) {
  core.setLanguage(language);
  try { return barsOf(toolsOf(core, language, px, data)); } finally { core.setLanguage("pl"); }
}

const LIMITS = Object.freeze(["five", "reset", "week", "cost"]); // the four measures that section speaks of
/** One bar alone, for the section that tells about its mod. */
export function oneBarDrawing(core, language, which, px) {
  core.setLanguage(language);
  // stacked gives the drawing a frame of its own; without one a picture stretches with its box
  try { return stacked(px, [{ agenci: agentsBar, limity: (t) => cacheBar(t, SAMPLE.MEASURES.filter((m) => LIMITS.includes(m.name))) }[which](toolsOf(core, language, px, SAMPLE))]); } finally { core.setLanguage("pl"); }
}

/** All of them: name of the file, size, source. */
export function windowDrawings(core) {
  return LANGUAGES.flatMap((language) => [
    ...Object.entries(WIDTHS.paski).map(([size, px]) => ({ file: `paski-${size}-${language}.svg`, ...barsDrawing(core, language, px) })),
    ...["agenci", "limity"].flatMap((which) => Object.entries(which === "limity" ? { waski: 236 } : WIDTHS.paski).map(([size, px]) => ({ file: `${which}-${size}-${language}.svg`, ...oneBarDrawing(core, language, which, px) }))),
    ...TABS.flatMap((tab) => Object.entries(WIDTHS.panel).map(([size, px]) => ({ file: `${tab}-${size}-${language}.svg`, ...tabDrawing(core, language, tab, px) }))),
  ]);
}
