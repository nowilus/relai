// The mock-ups of the bars above the prompt and of a plan sheet, computed by the panel's own code
// (core/panel) on labelled sample data -> site/dane/makiety.json and the drawings in site/grafika/paski/.
// The pages render them at build time, so the mock-ups are in the HTML without JavaScript. No colour is
// written here by hand: every one comes from core/panel (BAND, INK, ROOT, the drawn objects).
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = resolve(HERE, "..", "..");
export const OUTPUT = "site/dane/makiety.json";
export const DRAWINGS = "site/grafika/paski";

// ---- sample data (what a session of an example shop project would show) ------------------------

// The STATUS.md of the example plan, read by the same parser the panel uses.
export const SAMPLE_STATUS = [
  "# STATUS — plan PLATNOSCI",
  "",
  "[PLAN.html](PLAN.html) · utworzony 2026-10-02 · **ZAAKCEPTOWANY 2026-10-02**",
  "",
  "| Etap | Nazwa | Status |",
  "|---|---|---|",
  "| E1 | Koszyk | ZREALIZOWANY 2026-10-05 |",
  "| E2 | Faktury | ZREALIZOWANY 2026-10-09 |",
  "| E3 | Płatności kartą | W TOKU |",
  "| E4 | Zwroty | OCZEKUJE |",
  "| E5 | Wdrożenie | OCZEKUJE |",
].join("\n");

// English names of the same stages, by id (the statuses stay the plan's own words, translated below).
const STAGE_NAMES_EN = Object.freeze({ E1: "Cart", E2: "Invoices", E3: "Card payments", E4: "Refunds", E5: "Release" });
const STATUS_WORDS_EN = Object.freeze({ ZREALIZOWANY: "done", "W TOKU": "in progress", OCZEKUJE: "waiting", "GOTOWY DO STARTU": "ready", "POMINIĘTY": "skipped" });

// The six measures of the cache bar: `left` is the share still left, `mark` the auto-compact threshold.
export const SAMPLE_CACHE = Object.freeze([
  { name: "cache", label: "cache", value: "52 min", left: 0.87, tone: "ok" },
  { name: "five", label: "limit 5 h", value: "19 %", left: 0.81, tone: "ok" },
  { name: "reset", label: "reset za", value: "3 h 12 min", minutes: 192, tone: "ok" },
  { name: "week", label: "limit tygodnia", value: "74 %", left: 0.26, tone: "mid" },
  { name: "ctx", label: "kontekst", value: "480k / 1M · 48 %", left: 0.52, mark: 0.36, tone: "mid" },
  { name: "cost", label: "sesja", value: "$1.84", tone: "ok" },
]);
// CSS px of the cache drawing: one row of six for a wide window, two in a row for a phone.
const CACHE_WIDTHS = Object.freeze({ "cache.svg": 720, "cache-waski.svg": 340 });

// The agents of the sample session, by role (core/panel/mascots.mjs).
export const SAMPLE_AGENTS = Object.freeze([
  { role: "developer", hue: 0, status: "running", phase: 0 },
  { role: "reviewer", hue: 1, status: "running", phase: 1 },
  { role: "tester", hue: 2, status: "done", phase: 0 },
]);
const AGENT_GAP = 10; // px between two figures

// The app's own surfaces around the bars, sampled from the same screenshot (not RelAI colours:
// the desktop draws them): the card under the bars, the window, the prompt field.
export const APP_SURFACES = Object.freeze({ karta: "#212121", okno: "#151515", prompt: "#20201f" });

// ---- computed with core/panel ------------------------------------------------------------------

async function loadCore(repoRoot) {
  const mod = (name) => import(pathToFileURL(join(repoRoot, "core", "panel", name)).href);
  const parts = await Promise.all(["theme.mjs", "plan-state.mjs", "stageart.mjs", "agentfigure.mjs", "mascots.mjs", "slurps.mjs", "objectrow.mjs"].map(mod));
  return Object.assign({}, ...parts);
}

// ---- the drawings ------------------------------------------------------------------------------

/** The mock-up is a dark window on any page, so its drawings keep the dark palette only. */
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

const frame = (width, height, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>\n`;
const placed = (svg, x) => svg.replace("<svg ", `<svg x="${x}" `);

/** The road of the sample plan, its current stage chosen: one drawing of its tiles. */
function roadOf(core, stages) {
  const { STAGE_TILE, stageTileSvg } = core;
  const stateOf = { ZREALIZOWANY: "done", "W TOKU": "now", "GOTOWY DO STARTU": "ready" };
  const states = stages.map((s) => stateOf[s.status] ?? "wait");
  const joint = (i) => (i < 0 || i >= stages.length - 1 ? "none" : states[i] === "done" ? "walked" : "bare");
  const tiles = stages.map((s, i) => placed(stageTileSvg({
    id: s.id, at: i, state: states[i], isChosen: states[i] === "now", isLast: i === stages.length - 1, way: { in: joint(i - 1), out: joint(i) },
  }), i * STAGE_TILE.width));
  return { width: stages.length * STAGE_TILE.width, height: STAGE_TILE.height, body: tiles.join("") };
}

function agentFiles(core) {
  const { TILE, agentTileSvg, ROLES } = core;
  return SAMPLE_AGENTS.map((a) => ({
    file: `agent-${a.role}.svg`, width: TILE.width, height: TILE.height,
    svg: `${agentTileSvg(a.role, a.hue, { status: a.status, phase: a.phase, caption: ROLES[a.role].names[0].split(" ")[1], isChosen: false })}\n`,
  }));
}

function cacheFiles(core) {
  const { objectRow, objectWidth, stopwatch, alarmClock, coin, slurp } = core;
  const drawingOf = (m) => (m.name === "cache" ? stopwatch(m.left, m.tone) : m.name === "reset" ? alarmClock(m.minutes) : m.name === "cost" ? coin() : slurp(m.name, m.left, m.tone, m.mark ?? null));
  const objects = SAMPLE_CACHE.map((m) => ({ key: m.name, drawing: drawingOf(m), width: objectWidth(m.name), label: m.label, value: m.value, tone: m.tone, title: `${m.label}: ${m.value}` }));
  return Object.entries(CACHE_WIDTHS).map(([file, width]) => {
    const { svg, height } = objectRow(objects, width);
    return { file, width, height, svg: frame(width, height, svg) };
  });
}

/** Every drawing of the bars: name, size in CSS px and source. */
export function buildDrawings(core) {
  const { stages } = core.parseStatus(SAMPLE_STATUS);
  const road = roadOf(core, stages);
  return [
    { file: "szlak.svg", width: road.width, height: road.height, svg: frame(road.width, road.height, road.body) },
    ...agentFiles(core),
    ...cacheFiles(core),
  ].map((d) => ({ ...d, svg: darkOnly(d.svg) }));
}

const LIGHT_OF_ITEM = Object.freeze({ done: "done", running: "running", pending: "muted", unknown: "muted" });

export function buildMakiety(core) {
  const { BAND, INK, FLOW, parseStatus } = core;
  const ink = INK.dark;
  const { planStatus, stages } = parseStatus(SAMPLE_STATUS);
  const current = stages.find((s) => s.status === "W TOKU");
  const closed = stages.filter((s) => s.status === "ZREALIZOWANY").length;

  // The plan sheet is paper, so its marks take the light palette, by the map's own item kind.
  const stageRow = (s, jezyk) => {
    const look = FLOW.stage[s.status] ?? FLOW.stage.OCZEKUJE;
    return {
      id: s.id,
      nazwa: jezyk === "en" ? STAGE_NAMES_EN[s.id] ?? s.name : s.name,
      status: jezyk === "en" ? STATUS_WORDS_EN[s.status] ?? s.status : s.status.toLowerCase(),
      znak: look.mark,
      kolor: INK.light[LIGHT_OF_ITEM[look.item] ?? "muted"],
    };
  };

  const size = Object.fromEntries(buildDrawings(core).map((d) => [d.file, { plik: d.file, szer: d.width, wys: d.height }]));
  // The three bars in the order the app shows them (relai-panel, relai-progress, relai-cache-keeper). Every bar
  // carries every section key; the ones it does not draw are false.
  const paski = [
    {
      klucz: "plan", etykieta: BAND.panel.label,
      plan: { szlak: size["szlak.svg"], nazwa: `${current.id} · ${current.name}`, status: "w toku", temat: "PLATNOSCI" },
      agenci: false, cache: false,
      licznik: { liczba: `${closed}/${stages.length}`, jednostka: "etapów" },
    },
    {
      klucz: "agenci", etykieta: "agenci",
      plan: false, agenci: { postacie: SAMPLE_AGENTS.map((a) => size[`agent-${a.role}.svg`]) }, cache: false,
      licznik: { liczba: String(SAMPLE_AGENTS.filter((a) => a.status === "running").length), jednostka: "pracują" },
    },
    {
      klucz: "cache", etykieta: BAND.cache.label,
      plan: false, agenci: false, cache: { szeroki: size["cache.svg"], waski: size["cache-waski.svg"] },
      licznik: false,
    },
  ];

  const kolory = {
    tekst: ink.text, wyciszony: ink.muted, linia: ink.rule, tor: ink.track, w_toku: ink.running,
    karta: APP_SURFACES.karta, okno: APP_SURFACES.okno, prompt: APP_SURFACES.prompt,
  };
  const opis = {
    pl: "Makieta trzech pasków RelAI nad promptem na danych przykładowych: szlak etapów planu, agenci sesji oraz cache, limity, kontekst i koszt.",
    en: "Mock-up of the three RelAI bars above the prompt on sample data: the road of the plan's stages, the session's agents, and the cache, limits, context and cost.",
  };
  const forLanguage = (jezyk) => ({
    opis: opis[jezyk],
    kolory,
    plan: { status: planStatus, etapy: stages.map((s) => stageRow(s, jezyk)) },
    paski,
  });
  return { pl: forLanguage("pl"), en: forLanguage("en") };
}

export async function main(repoRoot = DEFAULT_ROOT) {
  try {
    const core = await loadCore(repoRoot);
    mkdirSync(join(repoRoot, DRAWINGS), { recursive: true });
    const files = [
      [OUTPUT, JSON.stringify(buildMakiety(core), null, 2) + "\n"],
      ...buildDrawings(core).map((d) => [`${DRAWINGS}/${d.file}`, d.svg]),
    ];
    for (const [name, text] of files) {
      const path = join(repoRoot, name);
      const same = existsSync(path) && readFileSync(path, "utf8") === text;
      if (!same) writeFileSync(path, text);
      console.log(`${same ? "bez zmian" : "zapisano"} ${name}`);
    }
    return 0;
  } catch (err) {
    console.error(err.message);
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main();
}
