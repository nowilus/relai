// Behaviour of the page. Each drawing plays once, when half of it is on the screen; scrolling drives nothing,
// and a click or a key from the person always stops what plays by itself.
import { zamontujJezyk } from "./jezyk.js";
import { zamontuj } from "./konfigurator.js";

zamontujJezyk();

const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const onceSeen = (el, part, run) => {
  const eye = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) return; eye.disconnect(); run(); }, { threshold: part });
  eye.observe(el);
};

// ---- tabs: mouse, touch, arrows, Home and End ------------------------------------------------------------

/** @param {HTMLElement} list @param {(index: number) => void} [changed] @returns {(index: number) => void} */
function tabs(list, changed = () => {}) {
  const all = [...list.querySelectorAll('[role="tab"]')];
  const isColumn = list.getAttribute("aria-orientation") === "vertical";
  const [forward, back] = isColumn ? ["ArrowDown", "ArrowUp"] : ["ArrowRight", "ArrowLeft"];
  const open = (index) => {
    all.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = i !== index;
    });
    changed(index);
  };
  all.forEach((tab, i) => {
    tab.addEventListener("click", () => open(i));
    tab.addEventListener("keydown", (event) => {
      const next = { [forward]: i + 1, [back]: i - 1, Home: 0, End: all.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const index = (next + all.length) % all.length;
      open(index);
      all[index].focus();
    });
  });
  return open;
}

// ---- the window: the question stands there from the start, the answer comes line by line ---------------------

async function playWindow(box) {
  await wait(450);
  for (const line of box.querySelectorAll("[data-odpowiedz] p")) { line.classList.add("jest"); await wait(520); }
  box.classList.remove("gra");
}

// ---- memory: threads follow the real places of the elements, so they hold at every width --------------------

const SVG = "http://www.w3.org/2000/svg";
const LANE = 13; // px between two threads where they meet at the guide

function drawThreads(road) {
  const svg = road.querySelector(".nitki");
  const base = road.getBoundingClientRect();
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left - base.left, right: r.right - base.left, top: r.top - base.top, bottom: r.bottom - base.top, x: (r.left + r.right) / 2 - base.left, y: (r.top + r.bottom) / 2 - base.top };
  };
  const [guide, files, talk] = [".przewodnik", ".pliki", ".rozmowa"].map((s) => box(road.querySelector(s)));
  const [notes, rows] = [".rozmowa li", ".pliki li"].map((s) => [...road.querySelectorAll(s)].map(box));
  const isColumn = talk.bottom <= guide.top;
  const book = guide.top + (guide.bottom - guide.top) * 0.4; // the threads end at the open logbook, not at the boots
  const line = (d, kind) => ["", " iskra"].map((k) => {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", d);
    path.setAttribute("class", kind + k);
    return path;
  });
  const pairs = notes.map((note, i) => {
    const lane = (i - (notes.length - 1) / 2) * LANE;
    if (isColumn) return [line(`M${guide.x + lane * 2} ${talk.bottom + 6}L${guide.x + lane} ${guide.top - 6}`, "a"), line(`M${guide.x + lane} ${guide.bottom + 4}L${guide.x + lane * 2} ${files.top - 4}`, "b")];
    const curve = (x1, y1, x2, y2) => `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
    const width = guide.right - guide.left;
    return [line(curve(note.right + 10, note.y, guide.left + width * 0.1, book + lane), "a"), line(curve(guide.right - width * 0.18, book + lane, files.left - 6, rows[i].y), "b")];
  });
  svg.replaceChildren(...pairs.flat(2));
  return pairs.map(([a, b]) => ({ dots: [a[0], b[0]], sparks: [a[1], b[1]] }));
}

const runSpark = (path, ms) => path.animate([{ strokeDashoffset: 34, opacity: 1 }, { strokeDashoffset: 10 - path.getTotalLength(), opacity: 1 }], { duration: ms, easing: "cubic-bezier(.45,.05,.35,1)" }).finished;

function mountRoad(road) {
  const notes = [...road.querySelectorAll(".rozmowa li")];
  const rows = [...road.querySelectorAll(".pliki li")];
  let threads = [];
  const redraw = () => { threads = drawThreads(road); };
  const mark = (i, isOn) => [notes[i], rows[i], ...(threads[i]?.dots ?? [])].forEach((el) => el.classList.toggle("gra", isOn));
  redraw();
  new ResizeObserver(redraw).observe(road);
  // pointing at a sentence shows where it went, and the other way round
  [notes, rows].forEach((side) => side.forEach((el, i) => { el.addEventListener("pointerenter", () => mark(i, true)); el.addEventListener("pointerleave", () => mark(i, false)); }));
  if (isCalm) return;
  // the words stand in the files all the time; a spark that lands writes its row once more
  const carry = async (i) => {
    notes[i].classList.add("gra");
    await runSpark(threads[i].sparks[0], 520);
    notes[i].classList.remove("gra");
    await wait(160);
    await runSpark(threads[i].sparks[1], 520);
    rows[i].classList.add("jest");
  };
  onceSeen(road.querySelector(".przewodnik"), 0.6, async () => { for (let i = 0; i < notes.length; i += 1) { carry(i); await wait(620); } });
}

// ---- plan: the waymarks of the drawing and the list open the same stage ---------------------------------------

function mountPlan(route) {
  const ring = route.querySelector(".tu");
  const spots = [...route.querySelectorAll("[data-etap]")];
  const place = (i) => { const { left, top, width } = spots[i].style; [["--x", left], ["--y", top], ["--d", width]].forEach(([name, value]) => ring.style.setProperty(name, parseFloat(value))); };
  const open = tabs(route.querySelector("[data-zakladki]"), place);
  const stages = [...route.querySelectorAll('[role="tab"]')];
  const now = stages.findIndex((tab) => tab.classList.contains("now"));
  let isTouched = false;
  ["pointerdown", "keydown", "focusin"].forEach((kind) => route.addEventListener(kind, () => { isTouched = true; }));
  // the waymarks are for the pointer only and hidden from a screen reader, so the focus goes to the stage on the list
  spots.forEach((spot, i) => spot.addEventListener("click", () => { open(i); stages[i].focus({ preventScroll: true }); }));
  if (isCalm) return;
  onceSeen(route, 0.5, async () => {
    for (let i = 0; i <= now && !isTouched; i += 1) { open(i); await wait(900); }
  });
}

// ---- the link for later ---------------------------------------------------------------------------------------

function mountLink(button) {
  const status = button.parentElement.querySelector('[role="status"]');
  button.addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}#instalacja`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ title: document.title, url }); return; } catch (error) { if (error.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); status.textContent = button.dataset.gotowe; } catch { status.textContent = button.dataset.blad; }
  });
}

// ---- header: where I am, and the same place in the other language ---------------------------------------------

function mountHeader() {
  const links = [...document.querySelectorAll('.gora nav a')];
  const sections = [...document.querySelectorAll("main > section")];
  const header = document.querySelector(".gora");
  const say = (id) => { links.forEach((a) => { if (id && a.hash === `#${id}`) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); header.classList.toggle("zjechane", !sections[0].matches("[data-tu]")); };
  // a line one third down the window: the section it crosses is the one being read
  const eye = new IntersectionObserver((entries) => { entries.forEach((e) => e.target.toggleAttribute("data-tu", e.isIntersecting)); say(sections.find((s) => s.matches("[data-tu]"))?.id); }, { rootMargin: "-33% 0px -66% 0px" });
  sections.forEach((s) => eye.observe(s));
  const language = document.querySelector("[data-jezyk]");
  language.addEventListener("click", () => { language.hash = document.querySelector("section[data-tu]")?.id ?? ""; });
}

// ---- start ------------------------------------------------------------------------------------------------------

const frame = document.querySelector("[data-okno]");
tabs(frame.querySelector("[data-zakladki]"));
if (!isCalm) { frame.classList.add("gra"); playWindow(frame); }
mountPlan(document.querySelector("[data-trasa]"));
zamontuj(document.querySelector("[data-konfigurator]"), JSON.parse(document.querySelector("[data-teksty]").textContent.replaceAll("&lt;", "<")));
mountLink(document.querySelector("[data-link]"));
const menu = document.getElementById("menu");
menu.addEventListener("click", (event) => { if (event.target.closest("a")) menu.hidePopover?.(); });
mountHeader();
document.fonts.ready.then(() => mountRoad(document.querySelector("[data-droga]")));
