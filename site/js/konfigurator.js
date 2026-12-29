// Install configurator. Commands follow docs/INSTALACJA.md; deep links open a prefilled prompt only.
// Pure core (zbudujKomendy) has no DOM access; DOM is touched only inside zamontuj / odczytajWybor.

/** Key of the form → plugin of the marketplace; the page shows the mods in this order. */
export const PLUGINY = Object.freeze({
  panel: "relai-panel", postep: "relai-progress", cache: "relai-cache-keeper", mods: "relai-mods", browser: "relai-browser",
  input: "relai-input-router", model: "relai-model-router", effort: "relai-effort", research: "relai-research",
});
export const SKLADNIKI = Object.freeze(["relai", ...Object.keys(PLUGINY)]);
const REPO = "nowilus/relai";
const TRYBY = ["instaluje", "aktualizuje"];
const NARZEDZIA = ["claude", "cursor", "codex"];
const JEZYKI = ["pl", "en"];
const MAX_PROMPT = 5000;
// $HOME, not ~: the PowerShell of Windows hands ~ over to a program as a plain character
const KATALOG = "$HOME/narzedzia/relai";
const KLON = `git clone https://github.com/${REPO}.git ${KATALOG}`;
const AKTUALIZACJA_REPO = `git -C ${KATALOG} pull`; // one command: the PowerShell of Windows does not know &&

function waliduj(wybor, jezyk) {
  if (!wybor || typeof wybor !== "object") throw new TypeError("wybor must be an object");
  if (!TRYBY.includes(wybor.tryb)) throw new TypeError(`unknown tryb: ${String(wybor.tryb)}`);
  if (!NARZEDZIA.includes(wybor.narzedzie)) throw new TypeError(`unknown narzedzie: ${String(wybor.narzedzie)}`);
  if (!Array.isArray(wybor.skladniki)) throw new TypeError("skladniki must be an array");
  for (const s of wybor.skladniki) {
    if (!SKLADNIKI.includes(s)) throw new TypeError(`unknown skladnik: ${String(s)}`);
  }
  if (!JEZYKI.includes(jezyk)) throw new TypeError(`unknown jezyk: ${String(jezyk)}`);
}

function liniePluginuClaude(tryb, rdzen, panele) {
  const linie = [];
  if (tryb === "instaluje") {
    if (rdzen) linie.push(`claude plugin install relai --marketplace ${REPO}`);
    else if (panele.length) linie.push(`claude plugin marketplace add ${REPO}`);
    for (const p of panele) linie.push(`claude plugin install ${p}@relai`);
    return linie;
  }
  if (rdzen || panele.length) {
    linie.push("claude plugin marketplace update relai");
    if (rdzen) linie.push("claude plugin update relai@relai");
    for (const p of panele) linie.push(`claude plugin update ${p}@relai`);
  }
  return linie;
}

function linieAdapteru(narzedzie, tryb, jezyk) {
  // in quotes: a bare < is an operator of the shell, and a path of a project often has a space
  const folder = jezyk === "pl" ? '"<folder-projektu>"' : '"<project-folder>"';
  const instalator = `node ${KATALOG}/plugin/adapters/${narzedzie}/install.js ${folder}`;
  const zrodlo = tryb === "instaluje" ? KLON : AKTUALIZACJA_REPO;
  if (narzedzie === "cursor") return [zrodlo, instalator];
  const wtyczka = tryb === "instaluje"
    ? [`codex plugin marketplace add ${KATALOG}`]
    : ["codex plugin marketplace upgrade"];
  return [zrodlo, ...wtyczka, "codex plugin add relai@relai", instalator];
}

function zbudujPrompt(tryb, linie, jezyk) {
  if (linie.length === 0) return "";
  const lista = linie.join("\n");
  const prompt = jezyk === "pl"
    ? `${tryb === "instaluje" ? "Zainstaluj" : "Zaktualizuj"} RelAI. Uruchom w powłoce po kolei:\n${lista}\nPotem powiedz, czy trzeba zrestartować aplikację.`
    : `${tryb === "instaluje" ? "Install" : "Update"} RelAI. Run these in the shell, in order:\n${lista}\nThen tell me whether the app needs a restart.`;
  if (prompt.startsWith("/")) throw new Error("prompt must not start with /");
  if (prompt.length > MAX_PROMPT) throw new Error(`prompt longer than ${MAX_PROMPT} characters`);
  return prompt;
}

function zbudujUwagi({ tryb, narzedzie, wybrane, rdzen, panele, linie }) {
  const uwagi = [];
  if (linie.length === 0 && wybrane.length === 0) uwagi.push("brakWyboru");
  if (narzedzie === "claude" && !rdzen && panele.length) uwagi.push("panelBezRelai");
  if (narzedzie !== "claude" && tryb === "aktualizuje" && linie.length) uwagi.push("innyFolder");
  return uwagi;
}

/**
 * @param {{ tryb: "instaluje" | "aktualizuje", narzedzie: "claude" | "cursor" | "codex", skladniki: string[] }} wybor
 * @param {"pl" | "en"} [jezyk]
 */
export function zbudujKomendy(wybor, jezyk = "en") {
  waliduj(wybor, jezyk);
  const wybrane = SKLADNIKI.filter((s) => wybor.skladniki.includes(s));
  const rdzen = wybrane.includes("relai");
  const panele = wybrane.filter((s) => s in PLUGINY).map((s) => PLUGINY[s]);

  let linie = [];
  if (wybor.narzedzie === "claude") linie = liniePluginuClaude(wybor.tryb, rdzen, panele);
  else if (rdzen) linie = linieAdapteru(wybor.narzedzie, wybor.tryb, jezyk);

  const prompt = wybor.narzedzie === "claude" ? zbudujPrompt(wybor.tryb, linie, jezyk) : "";
  const q = encodeURIComponent(prompt);
  const maLinki = prompt !== "";
  return Object.freeze({
    linie: Object.freeze(linie),
    prompt,
    linkTerminal: maLinki ? `claude-cli://open?q=${q}` : null,
    linkAplikacja: maLinki ? `claude://code/new?q=${q}` : null,
    uwagi: Object.freeze(zbudujUwagi({ tryb: wybor.tryb, narzedzie: wybor.narzedzie, wybrane, rdzen, panele, linie })),
  });
}

/** Reads the form state; browser only (FormData). */
export function odczytajWybor(form) {
  const dane = new FormData(form);
  return {
    tryb: dane.get("tryb") || "instaluje",
    narzedzie: dane.get("narzedzie") || "claude",
    // a mod switched off by the choice of the tool stays ticked, so it comes back with Claude Code
    skladniki: Array.from(form.querySelectorAll('[name="skladnik"]:checked'), (pole) => pole.value),
  };
}

function ustawLink(el, href) {
  if (!el) return;
  if (href) {
    el.setAttribute("href", href);
    el.removeAttribute("hidden");
  } else {
    el.removeAttribute("href");
    el.setAttribute("hidden", "");
  }
}

function wypiszUwagi(lista, uwagi, teksty, doc) {
  if (!lista) return;
  lista.textContent = "";
  for (const klucz of uwagi) {
    const tekst = teksty.uwagi?.[klucz];
    if (!tekst) continue;
    const li = doc.createElement("li");
    li.textContent = tekst;
    lista.appendChild(li);
  }
}

/** One line, one element; a line that was not there a moment ago lights up for a while. */
function wypiszLinie(el, linie, poprzednie, doc, folder) {
  el.replaceChildren(...linie.map((linia) => {
    const wiersz = doc.createElement("span");
    // word by word, so a narrow screen breaks a command only at its spaces
    linia.split(" ").forEach((slowo, i) => {
      const el = doc.createElement(slowo.includes(folder) ? "mark" : "span");
      el.textContent = slowo;
      wiersz.append(i ? " " : "", el);
    });
    if (poprzednie && !poprzednie.includes(linia)) wiersz.className = "nowa";
    return wiersz;
  }));
}

function zaznaczTekst(el, doc, win) {
  const zakres = doc.createRange();
  zakres.selectNodeContents(el);
  const sel = win.getSelection();
  sel.removeAllRanges();
  sel.addRange(zakres);
}

// If the page keeps focus after the link click, no app handled the custom scheme.
function obserwujLink(el, doc, win, przyBraku) {
  if (!el) return;
  el.addEventListener("click", () => {
    let timer = null;
    const anuluj = () => {
      clearTimeout(timer);
      win.removeEventListener("blur", anuluj);
      doc.removeEventListener("visibilitychange", anuluj);
    };
    win.addEventListener("blur", anuluj);
    doc.addEventListener("visibilitychange", anuluj);
    timer = setTimeout(() => {
      anuluj();
      if (doc.hasFocus() && doc.visibilityState === "visible") przyBraku();
    }, 1500);
  });
}

/** Wires the configurator form; browser only. */
export function zamontuj(form, teksty) {
  const doc = form.ownerDocument;
  const win = doc.defaultView;
  const wyjscie = form.querySelector("[data-komendy]");
  const kopiuj = form.querySelector("[data-kopiuj]");
  const terminal = form.querySelector("[data-terminal]");
  const aplikacja = form.querySelector("[data-aplikacja]");
  const uwagi = form.querySelector("[data-uwagi]");
  const status = form.querySelector("[data-status]");
  const mody = form.querySelector("[data-mody]");
  let tekstKomend = "";
  let poprzednie = null;
  const objasnienie = form.querySelector("[data-miejsce]");

  /** One short sentence for a screen reader after each choice. */
  const powiedz = (ile, bezModow) => {
    if (!ile) return teksty.brakWyboru;
    const [jedno, kilka, wiele] = teksty.zmiana;
    const slowo = ile === 1 ? jedno : ile % 10 >= 2 && ile % 10 <= 4 && (ile < 10 || ile > 20) ? kilka : wiele;
    return `${ile} ${slowo}. ${bezModow ? teksty.bezModow : ""}`.trim();
  };
  let timerKopiuj = null;

  const ustawStatus = (t) => { if (status) status.textContent = t; };

  function odswiez() {
    const wybor = odczytajWybor(form);
    const wynik = zbudujKomendy(wybor, teksty.jezyk);
    if (mody) mody.disabled = wybor.narzedzie !== "claude";
    tekstKomend = wynik.linie.join("\n");
    if (tekstKomend) wypiszLinie(wyjscie, wynik.linie, poprzednie, doc, teksty.folder);
    else wyjscie.textContent = teksty.brakWyboru;
    if (kopiuj) kopiuj.disabled = !tekstKomend;
    if (objasnienie) objasnienie.hidden = !tekstKomend.includes(teksty.folder);
    const isFirst = poprzednie === null;
    poprzednie = [...wynik.linie];
    const glos = form.querySelector("[data-glos]");
    if (glos && !isFirst) glos.textContent = powiedz(wynik.linie.length, wybor.narzedzie !== "claude");
    ustawLink(terminal, wynik.linkTerminal);
    ustawLink(aplikacja, wynik.linkAplikacja);
    wypiszUwagi(uwagi, wynik.uwagi, teksty, doc);
    ustawStatus("");
  }

  async function skopiuj() {
    if (!tekstKomend) return;
    try {
      await win.navigator.clipboard.writeText(tekstKomend);
      kopiuj.textContent = teksty.skopiowano;
      ustawStatus(teksty.skopiowano);
    } catch {
      zaznaczTekst(wyjscie, doc, win);
      ustawStatus(teksty.zaznaczono);
    }
    clearTimeout(timerKopiuj);
    timerKopiuj = setTimeout(() => { kopiuj.textContent = teksty.kopiuj; }, 1600);
  }

  form.addEventListener("change", odswiez);
  form.addEventListener("submit", (e) => e.preventDefault());
  kopiuj?.addEventListener("click", skopiuj);
  obserwujLink(terminal, doc, win, () => ustawStatus(teksty.brakSchematu));
  obserwujLink(aplikacja, doc, win, () => ustawStatus(teksty.brakSchematu));
  odswiez();
}
