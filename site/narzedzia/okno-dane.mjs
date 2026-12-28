// The sample project the page's Claude Code window shows: an online bookshop, its plan, documents, costs and agents.
// All of it is made up and labelled so on the page; the shapes are the ones the panel reads. Words of the panel itself
// are not written here: they come from core/panel in the page's language.

/** The STATUS.md of the sample plan, read by the same parser the panel uses. */
export const SAMPLE_STATUS = [
  "# STATUS — plan KOSZYK",
  "",
  "[PLAN.html](PLAN.html) · utworzony 2026-12-02 · **ZAAKCEPTOWANY 2026-12-02**",
  "",
  "| Etap | Nazwa | Status |",
  "|---|---|---|",
  "| E1 | Ceny i rabaty | ZREALIZOWANY 2026-12-04 |",
  "| E2 | Koszyk | ZREALIZOWANY 2026-12-09 |",
  "| E3 | Płatności kartą | W TOKU |",
  "| E4 | Zwroty | OCZEKUJE |",
  "| E5 | Faktury | OCZEKUJE |",
  "| E6 | Wdrożenie | OCZEKUJE |",
].join("\n");

export const NAMES = Object.freeze({
  pl: Object.freeze({ project: "Księgarnia", plan: "KOSZYK", stages: Object.freeze({}) }),
  en: Object.freeze({
    project: "Bookshop", plan: "CART",
    stages: Object.freeze({ E1: "Prices and discounts", E2: "Cart", E3: "Card payments", E4: "Refunds", E5: "Invoices", E6: "Release" }),
  }),
});
export const BRANCH = "main";

/** The points of the stage in progress: done, all, and the one worked on now. */
export const PROGRESS = Object.freeze({ done: 3, total: 5, now: Object.freeze({ pl: "płatność odrzucona", en: "declined payment" }) });

/** The agents of the session, by role (core/panel/mascots.mjs), and what each does. */
export const AGENTS = Object.freeze([
  { role: "analyst", hue: 0, act: Object.freeze({ pl: "Szuka „rabat”", en: "Searches “discount”" }) },
  { role: "reviewer", hue: 1, act: Object.freeze({ pl: "Czyta PLAN.html", en: "Reads PLAN.html" }) },
]);
export const FINISHED_AGENTS = 1;

/** The six measures of the cache bar: `left` is the share still left. */
export const MEASURES = Object.freeze([
  { name: "cache", label: { pl: "cache", en: "cache" }, value: "52 min", left: 0.87, tone: "ok" },
  { name: "five", label: { pl: "limit 5 h", en: "5 h limit" }, value: "19 %", left: 0.81, tone: "ok" },
  { name: "reset", label: { pl: "reset za", en: "resets in" }, value: "3 h 12 min", minutes: 192, tone: "ok" },
  { name: "week", label: { pl: "limit tygodnia", en: "week limit" }, value: "41 %", left: 0.59, tone: "ok" },
  { name: "ctx", label: { pl: "kontekst", en: "context" }, value: "212k · 42 %", left: 0.58, mark: 0.2, tone: "ok" },
  { name: "cost", label: { pl: "sesja", en: "session" }, value: "$1.84", tone: "ok" },
]);

/** What the session cost and where it went, USD. The parts add up to the whole. */
export const COSTS = Object.freeze({
  session: 1.84, stage: 1.52, project: 14.6, today: 3.1, calls: 46, turns: 9, sessions: 11, cachePercent: 91, cacheSaved: 6.2,
  stages: Object.freeze([
    { id: "E3", usd: 1.52, calls: 37 },
    { id: "", usd: 0.32, calls: 9 },
  ]),
});

/** Changed documents: path, name, group, lines added and removed; `isHot`: written this turn. */
export const DOCS = Object.freeze({
  pl: Object.freeze([
    { path: "docs/STATE.md", name: "STATE.md", note: "gdzie jesteśmy", group: "core", plus: 6, minus: 2, isHot: true },
    { path: "docs/DZIENNIK.md", name: "DZIENNIK.md", note: "co zrobiono i co dalej", group: "core", plus: 24, minus: 0, isHot: true },
    { path: "docs/LEKCJE.md", name: "LEKCJE.md", note: "czego nie powtarzać", group: "knowledge", plus: 5, minus: 0, isHot: false },
    { path: "docs/DECYZJE.md", name: "DECYZJE.md", note: "co ustalono i dlaczego", group: "knowledge", plus: 4, minus: 0, isHot: false },
    { path: "docs/plany/KOSZYK/STATUS.md", name: "STATUS.md", note: "plan KOSZYK", group: "plan", plus: 3, minus: 1, isHot: false },
  ]),
  en: Object.freeze([
    { path: "docs/STATE.md", name: "STATE.md", note: "where we are", group: "core", plus: 6, minus: 2, isHot: true },
    { path: "docs/JOURNAL.md", name: "JOURNAL.md", note: "what was done and what comes next", group: "core", plus: 24, minus: 0, isHot: true },
    { path: "docs/LESSONS.md", name: "LESSONS.md", note: "what not to repeat", group: "knowledge", plus: 5, minus: 0, isHot: false },
    { path: "docs/DECISIONS.md", name: "DECISIONS.md", note: "what was agreed and why", group: "knowledge", plus: 4, minus: 0, isHot: false },
    { path: "docs/plany/CART/STATUS.md", name: "STATUS.md", note: "plan CART", group: "plan", plus: 3, minus: 1, isHot: false },
  ]),
});
/** How many unchanged documents stand behind them on the shelf, by group. */
export const SHELF_REST = Object.freeze({ core: 3, knowledge: 4, plan: 3, plans: 5, other: 4, archive: 6 });

/** A side thread of the plan: the stage it left and whether it is still open. */
export const BRANCHES = Object.freeze([{ stage: "E2", isOpen: false, at: 1 }]);

/** The phrases a person says instead of a command; `isReading`: it changes nothing. */
export const PHRASES = Object.freeze({
  pl: Object.freeze([
    { phrase: "kontynuujemy pracę", isReading: true, effect: "Claude mówi, gdzie jesteśmy, i proponuje następny krok" },
    { phrase: "sprawdź status", isReading: true, effect: "stan, plany, ryzyka i zaległości" },
    { phrase: "przygotuj plan", isReading: false, effect: "wywiad, a po nim plan w etapach" },
    { phrase: "kończymy na dziś", isReading: false, effect: "dokumenty uzupełnione, wpis w dzienniku" },
  ]),
  en: Object.freeze([
    { phrase: "let’s continue", isReading: true, effect: "Claude says where you are and suggests the next step" },
    { phrase: "status check", isReading: true, effect: "state, plans, risks and what is overdue" },
    { phrase: "make a plan", isReading: false, effect: "an interview, then a plan in stages" },
    { phrase: "wrapping up", isReading: false, effect: "documents brought up to date, a journal entry" },
  ]),
});
