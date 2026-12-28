// The sections of the page as HTML. Pure functions: words (tresc/*.json), sizes of the drawings and the base path
// come in with the context `c`, a string comes out. zbuduj.mjs puts them on a page and saves it.
import { TABS } from "./okno.mjs";

const REPO = "https://github.com/nowilus/relai";
/** Where the six waymarks stand on the drawing of the plan: centre and width, percent of its width. */
export const WAYMARKS = Object.freeze([[14.2, 60.5, 11], [26.9, 51.5, 9.4], [47.6, 41, 9.4], [62.5, 29.7, 6.6], [71.4, 20.5, 5.4], [80, 15.1, 5]]);
const TICK = '<svg class="znaczek" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.4l3 3 6-6.4"/></svg>';

const box = ({ width, height }) => `width="${width}" height="${height}"`;

/** A drawing of the mods: the wide one, and the slim one on a window up to `from` px. */
function panelPicture(c, name, alt, extra = "", from = 760) {
  const [wide, slim] = ["szeroki", "waski"].map((size) => `${name}-${size}-${c.lang}.svg`);
  return `<picture><source media="(max-width:${from}px)" srcset="${c.base}grafika/okno/${slim}" ${box(c.windowSize(slim))}><img src="${c.base}grafika/okno/${wide}" ${box(c.windowSize(wide))} alt="${alt}"${extra}></picture>`;
}

const art = (c, name, alt, extra = "") =>
  `<picture${extra}><source type="image/avif" srcset="${c.base}grafika/strona/${name}.avif"><img src="${c.base}grafika/strona/${name}.webp" ${box(c.artSize(name))} alt="${alt}" loading="lazy" decoding="async"></picture>`;

const logo = (c, px, alt, extra = "") => `<img src="${c.base}grafika/logo-120.webp" width="${px}" height="${px}" alt="${alt}"${extra}>`;
const modIcon = (c, plugin, px) => `<img src="${c.base}grafika/mody/${plugin}.webp" width="${px}" height="${px}" alt="" loading="lazy">`;

function header(c) {
  const { t, other } = c;
  const links = t.nav.map(([id, name]) => `<a href="#${id}">${name}</a>`).join("");
  return `<a class="pomin" href="#tresc">${t.skip}</a>
<header class="gora"><a class="znak" href="#tresc" aria-label="RelAI">${logo(c, 36, "")}<span>RelAI</span></a>
<nav class="szeroka" aria-label="${t.menu}">${links}</nav>
<a class="jezyk" href="${c.otherHref}" lang="${other}" hreflang="${other}" aria-label="${other === "en" ? "EN, English" : "PL, polski"}" data-jezyk="${other}">${other.toUpperCase()}</a>
<a class="guzik guzik--maly" href="#instalacja">${t.install}</a>
<button class="menu" type="button" popovertarget="menu" aria-label="${t.open}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg></button>
<nav class="waska" id="menu" popover aria-label="${t.open}">${links}</nav></header>`;
}

function productWindow(c) {
  const w = c.t.window;
  const buttons = TABS.map((id, i) => `<button type="button" role="tab" id="zakladka-${id}" aria-controls="karta-${id}" aria-selected="${i === 0}"${i === 0 ? "" : ' tabindex="-1"'}><span>${w.tabs[i]}</span></button>`).join("");
  const cards = TABS.map((id, i) => `<div class="karta" id="karta-${id}" role="tabpanel" aria-labelledby="zakladka-${id}"${i === 0 ? "" : " hidden"}>${panelPicture(c, id, w.panels[i], i === 0 ? "" : ' loading="lazy"')}</div>`).join("\n");
  return `<div class="okno" data-okno><div class="belka"><i></i><i></i><i></i><b>${w.project}</b><small>${w.sample}</small></div>
<div class="czat"><div class="watek"><p class="ja">${w.said}</p><div class="relai" data-odpowiedz>${logo(c, 32, "RelAI")}${w.reply.map((line) => `<p>${line}</p>`).join("")}</div></div>
<div class="pole">${panelPicture(c, "paski", w.bars, ' class="paski"')}<p class="wpis" aria-hidden="true">${w.prompt}</p></div></div>
<div class="panel"><div class="zakladki" role="tablist" aria-label="${w.tablist}" data-zakladki>${buttons}</div>${cards}</div></div>`;
}

const hero = (c) => `<section class="start"><div class="wstega" aria-hidden="true"></div>
<div class="slowa"><h1>${c.t.h1}</h1><p>${c.t.lead}</p><div class="guziki"><a class="guzik" href="#instalacja">${c.t.cta}</a><a class="guzik guzik--cichy" href="${REPO}">${c.t.code}</a></div><p class="czym">${c.t.what}</p></div>
${productWindow(c)}</section>`;

function memory(c) {
  const m = c.t.memory;
  const said = m.pairs.map(([line]) => `<li>${line}</li>`).join("");
  const files = m.pairs.map(([, icon, name, note]) => `<li><img src="${c.base}grafika/ikony/${icon}.svg" width="40" height="40" alt=""><div><b>${name}</b><span>${note}</span></div></li>`).join("");
  return `<section class="pamiec" id="pamiec"><div class="wstep"><h2>${m.h2}</h2><p>${m.p}</p></div>
<div class="droga" data-droga><svg class="nitki" aria-hidden="true"></svg><div class="rozmowa"><h3>${m.talk}</h3><ul>${said}</ul></div>
${art(c, "zapis", m.guide, ' class="przewodnik"')}
<div class="pliki"><h3>${m.files}</h3><ul>${files}</ul></div></div></section>`;
}

/** State of one check: everything of a closed stage is done; in the open one, the first `closed` are. */
const checkState = (stage, n) => (stage.state === "done" || n < (stage.closed ?? 0) ? "done" : n === stage.closed ? "now" : "wait");

function plan(c) {
  const p = c.t.plan;
  const open = p.stages.findIndex((stage) => stage.state === "now");
  const [x, y, d] = WAYMARKS[open];
  const spots = WAYMARKS.map(([left, top, width], i) => `<button type="button" tabindex="-1" data-etap="${i}" style="left:${left}%;top:${top}%;width:${width}%"></button>`).join("");
  const list = p.stages.map((stage, i) => `<button type="button" role="tab" id="etap-${i}" aria-controls="punkty-${i}" aria-selected="${i === open}"${i === open ? "" : ' tabindex="-1"'} class="${stage.state}">${TICK}<b>E${i + 1}</b> <span>${stage.name}</span> <small>${p.states[stage.state]}</small></button>`).join("");
  const checks = p.stages.map((stage, i) => `<div class="punkty" id="punkty-${i}" role="tabpanel" aria-labelledby="etap-${i}"${i === open ? "" : " hidden"}><p>${stage.note}</p><ul>${stage.checks.map((line, n) => `<li class="${checkState(stage, n)}">${TICK}${line}</li>`).join("")}</ul></div>`).join("\n");
  return `<section class="plan" id="plan"><div class="wstep wstep--slup"><h2>${p.h2}</h2><p>${p.p}</p></div>
<div class="trasa" data-trasa><div class="mapa">${art(c, "plan", p.map)}<i class="tu" style="--x:${x};--y:${y};--d:${d}"></i><div aria-hidden="true">${spots}</div></div>
<div class="etapy"><h3>${p.name}</h3><div class="lista" role="tablist" aria-orientation="vertical" aria-label="${p.list}" data-zakladki>${list}</div><div class="szczegoly">${checks}</div></div></div>
<ul class="zasady">${p.points.map(([lead, rest]) => `<li><b>${lead}</b> ${rest}</li>`).join("")}</ul></section>`;
}

function mods(c) {
  const m = c.t.mods;
  const limits = `limity-waski-${c.lang}.svg`;
  const all = c.mods.map((plugin) => `<li>${modIcon(c, plugin, 64)}<b>${m.all[plugin].name}</b><span>${m.all[plugin].note}</span></li>`).join("\n");
  return `<section class="mody" id="mody"><div class="wstep"><h2>${m.h2}</h2><p>${m.p}</p></div>
<div class="para"><article class="zespol"><h3>${m.team[0]}</h3><p>${m.team[1]}</p><div class="pasek">${panelPicture(c, "agenci", m.agentsBar, ' loading="lazy"', 1160)}</div>${art(c, "zespol", m.teamAlt)}</article>
<article class="limity"><h3>${m.limits[0]}</h3><p>${m.limits[1]}</p><div class="pasek"><img src="${c.base}grafika/okno/${limits}" ${box(c.windowSize(limits))} alt="${m.limitsBar}" loading="lazy"></div>${art(c, "fiolki", m.limitsAlt)}</article></div>
<ul class="siatka" aria-label="${m.list}">${all}</ul><p class="dopisek">${m.note}</p></section>`;
}

/** One line of commands, word by word, so a long one breaks at a space and never inside a path. */
const command = (line) => `<span>${line.split(" ").map((word) => `<span>${word.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</span>`).join(" ")}</span>`;
const choice = (name, all) => all.map(([value, label], i) => `<label><input type="radio" name="${name}" value="${value}"${i ? "" : " checked"}><span>${label}</span></label>`).join("");
const attribute = (url) => url.replaceAll("&", "&amp;");
const part = (key, icon, name, isReady, note = "") => `<label class="skladnik${note ? " skladnik--caly" : ""}"><input type="checkbox" name="skladnik" value="${key}"${isReady ? " checked" : ""}>${icon}<span><b>${name}</b>${note ? `<small>${note}</small>` : ""}</span><i aria-hidden="true">${TICK}</i></label>`;

function configurator(c) {
  const s = c.t.setup;
  const { start, ready, keys } = c.commands;
  const parts = c.mods.map((plugin) => part(keys[plugin], modIcon(c, plugin, 36), c.t.mods.all[plugin].name, ready.includes(keys[plugin]))).join("\n");
  return `<form class="wybor" data-konfigurator aria-label="${s.form}"><fieldset><legend>${s.mode}</legend><div class="przelacznik">${choice("tryb", s.modes)}</div></fieldset>
<fieldset><legend>${s.tool}</legend><div class="przelacznik">${choice("narzedzie", s.tools)}</div></fieldset>
<fieldset><legend>${s.parts}</legend>${part("relai", logo(c, 36, "", ' loading="lazy"'), s.core[0], true, s.core[1])}</fieldset><p class="zachety">${s.extra}</p><noscript><p class="uwagi">${s.plain}</p></noscript>
<fieldset class="skladniki" data-mody aria-label="${c.t.mods.list}">${parts}</fieldset>
<div class="polecenia"><div><h3 id="polecenia">${s.commands}</h3><button type="button" class="kopiuj" data-kopiuj>${s.ui.kopiuj}</button></div><pre role="region" aria-labelledby="polecenia"><code data-komendy>${start.linie.map(command).join("")}</code></pre><p class="miejsce" data-miejsce hidden><mark>${s.ui.folder.replace("<", "&lt;")}</mark> ${s.place}</p></div>
<p class="status" role="status" data-status></p><p class="ukryte" role="status" data-glos></p><ul class="uwagi" data-uwagi></ul><ol class="kroki">${s.steps.map((step) => `<li><span>${step}</span></li>`).join("")}</ol><p class="uwagi">${s.needs}</p>
<div class="skrot"><p>${s.shortcut}</p><div class="guziki"><a class="guzik guzik--cichy" data-aplikacja href="${attribute(start.linkAplikacja)}">${s.ui.aplikacja}</a><a class="guzik guzik--cichy" data-terminal href="${attribute(start.linkTerminal)}">${s.ui.terminal}</a></div></div></form>`;
}

function setup(c) {
  const s = c.t.setup;
  return `<section class="instalacja" id="instalacja"><div class="obok"><div class="wstep wstep--slup"><h2>${s.h2}</h2><p>${s.p}</p></div>${art(c, "plecak", s.pack, ' class="plecak"')}</div>
<div class="prawa">${configurator(c)}
<div class="telefon"><div><h3>${s.phone.h3}</h3><p>${s.phone.p}</p></div><button type="button" class="guzik guzik--cichy" data-link data-gotowe="${s.phone.copied}" data-blad="${s.phone.failed}">${s.phone.send}</button><p class="status" role="status"></p></div></div>
<script type="application/json" data-teksty>${JSON.stringify(s.ui).replaceAll("<", "&lt;")}</script></section>`;
}

const questions = ({ t: { questions: q } }) => `<section class="pytania" id="pytania"><h2>${q.h2}</h2><div>${q.list.map(([ask, answer]) => `<details name="pytania"><summary>${ask}</summary><p>${answer}</p></details>`).join("\n")}</div></section>`;
const ending = (c) => `<section class="koniec"><h2>${c.t.end.h2}</h2><a class="guzik" href="#instalacja">${c.t.cta}</a>${art(c, "oboz", c.t.end.camp)}</section>`;
const footer = (c) => `<footer class="stopka"><img src="${c.base}grafika/logo.svg" width="96" height="96" alt="RelAI" loading="lazy"><nav aria-label="${c.t.foot.label}">${c.t.foot.links.map(([name, href]) => `<a href="${href}">${name}</a>`).join("")}</nav><p>${c.t.foot.version} ${c.version}. <a href="${REPO}/blob/main/LICENSE">${c.t.foot.licence}</a></p></footer>`;

/** Everything between <body> and </body>, without the script. */
export const body = (c) => `${header(c)}
<main id="tresc" tabindex="-1">${[hero, memory, plan, mods, setup, questions, ending].map((section) => section(c)).join("\n")}</main>
${footer(c)}`;
