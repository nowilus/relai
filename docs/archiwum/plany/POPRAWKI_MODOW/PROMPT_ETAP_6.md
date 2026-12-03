# PROMPT_ETAP_6 — Komendy modów w panelu: formularze, szare wpisy i sekcja „Mody” w pomocy

Plan: POPRAWKI_MODOW • Etap: **E6 z E6** (Aneks D, wstawiony przed publikacją E5) • Wygenerowano: 2026-12-03 (autor: Opus 5.5, w E5 po Aneksie D) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-02). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `medium` — wzorzec formularzy już jest (`core/panel/commands.mjs`),
> ryzykiem jest kompletność listy komend i układ na żywo, nie rozumowanie.

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/POPRAWKI_MODOW/STATUS.md` | E5 `W TOKU` (publikacja wstrzymana), E6 — ten etap |
| `docs/plany/POPRAWKI_MODOW/PLAN.html` — sekcja 10, **Aneks D** | zakres i kryteria tego etapu; cztery decyzje Łukasza |
| `docs/DZIENNIK.md` — wyłącznie wpis „POPRAWKI_MODOW E5” z 2026-12-03, jeśli już jest; inaczej `POMIAR_E5.md` | co E5 zrobił przed wstrzymaniem |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 2, 4, 13 i 15 oraz wpisy L-0322, L-0331, L-0340, L-0348 |
| `core/panel/commands.mjs` | wzorzec `FORMS`, `checkForms`, `resolveName`, `buildCommand` — formularze modów idą tym samym torem |
| `panel/hooks/tab-data.ts` (`paneData`), `panel/hooks/pane-commands.tsx`, `panel/hooks/pane-help.tsx` | skąd panel bierze komendy sesji (`$.command.list()`), jak rysuje formularz i pomoc |
| `panel/hooks/register.tsx` — `loadData` (ok. L420) i wysyłka `$.command.run` (ok. L450–L590) | droga od „Wyślij” do komendy; `$` tylko w tym pliku (P-023 pkt 10) |
| rejestracje komend modów: `browser/`, `input-router/`, `model-router/`, `effort/`, `research/`, `progress/`, `mods/`, `cache-keeper/` — `hooks/register.tsx`, wiersze `$.command.register` i parser argumentów komendy | lista komend i ich argumentów — **z kodu**, nie z pamięci (zasada 13) |
| `docs/PULAPKI.md` — P-017, P-022, P-023, P-024 | silnik modów: `$` przez import, `command.run`, binarka aplikacji do `plugin test` |

Pliki duże czytasz zakresami poniżej 100 linii. Polecenia Bash bez `cd` (L-0298, L-0347);
wyrażenie regularne, ścieżka z backslashem, tekst z backtickiem — wyłącznie Write/Edit (L-0116,
L-0198); `python3` z Bash nie wołasz (L-0344). Zmiana w `core/panel/` → `node core/tools/sync-panel-core.js`
(kopia rdzenia w `panel/hooks/core/`), potem `--check`.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Aneks D (2026-12-03, Łukasz): **wszystkie komendy modów** — `/relai-browser`, `/relai-input-router`,
  `/relai-model-router`, `/relai-effort`, `/relai-research`, `/relai-agents`, `/relai-mods`,
  `/relai-cache-keeper` (oraz `-keepwarm`, `-handoff`; aliasy `/cache`, `/keepwarm`, `/handoff`
  i `ckp-*` **nie** dostają osobnych formularzy — to aliasy). Lista domknięta z kodu w tym etapie.
- Mod nieobecny albo wyłączony w sesji (komendy nie ma w `$.command.list()`) → **szary wpis
  z linią instalacji**, bez aktywnego „Wyślij”. Świadomy wyjątek od zasady 15 — decyzja Łukasza,
  nie otwierasz jej.
- Pomoc: **osobna sekcja „Mody”** z treścią w kodzie panelu (co mod robi, kiedy użyć, główne
  komendy, przycisk „Formularz”). `docs/KOMENDY.md` projektów, `SPEC_KOMENDY.md` i `/relai-update`
  — bez zmian.
- Formularze modów: ten sam tor co komendy RelAI (`Form`, `buildCommand`, podgląd dokładnego tekstu,
  wysyłka `$.command.run` po „Wyślij”); test zgodności pilnuje, że każdy formularz odpowiada
  komendzie zarejestrowanej w kodzie modu i jej argumentom (odpowiednik `checkForms` — źródłem
  jest kod modów, nie `adapters/claude-code/commands/`).
- Wersje: numer `relai-panel` stoi w drzewie jako 0.23.1 (podbity w E5); **numeru nie zmieniasz**
  — rozstrzyga ponowny raport w E5 (H2, spodziewany minor 0.24.0, SZACUNEK). Kod modów innych niż
  panel — zamknięty; komendy modów czytasz, nie zmieniasz.
- Granica: publikacja (commit wydania, tagi, push, `gh release`, marketplace, `plugin update`) to
  **E5 po tym etapie** — tu jej nie robisz. Nowe funkcje modów, film i KOMENDY.md — poza zakresem.

## Stan wyjściowy (co realnie zastajesz)

Wydany RelAI 3.9.1. E1–E4 w commitach na `main` (ostatni `e560d5f`). E5 (2026-12-03): pomiar na
żywo 7/7 ZGODNY (`docs/plany/POPRAWKI_MODOW/POMIAR_E5.md`), naprawy bezpieczne wydania wykonane —
numery w drzewie: `relai` 3.10.0, `relai-panel` 0.23.1, `relai-browser`/`relai-input-router`/
`relai-model-router` 0.1.1, `relai-effort` 0.2.1, `relai-research` 0.1.2, wpis historii 3.10.0,
fakty strony; raport `--wydanie` zielony przed Aneksem D. Sprawdź `git log` i `git status`: jeśli
Łukasz przyjął lokalny commit stanu E5, drzewo jest czyste poza `.claude/launch.json`; jeśli nie —
zmiany E5 są niezacommitowane i **nie są twoje** (R5) — nie ruszasz ich i nie commitujesz.
Claude Code aplikacji 2.1.332; mody zainstalowane i włączone lokalnie w tym repo.

```
core/panel/commands.mjs        # FORMS (16 komend RelAI), checkForms, resolveName, buildCommand
core/panel/tests/commands.test.js  # 8 testów formularzy (FAKT 2026-12-03, grep -c "test(")
core/panel/phrases.mjs         # parseSheet/searchSheet — pomoc z docs/KOMENDY.md
panel/hooks/tab-data.ts        # paneData(list, text): names/descriptions tylko dla FORMS
panel/hooks/pane-commands.tsx  # zakładka „Komendy” (245 linii)
panel/hooks/pane-help.tsx      # zakładka „Pomoc” (118 linii): frazy + zwinięta ściąga komend
panel/hooks/register.tsx       # loadData: $.command.list(); wysyłka $.command.run
<mod>/README.md                # linia „Instalacja w projekcie: `claude plugin install relai-<mod>@relai --scope local`.”
                               # — tylko browser, input-router, model-router, effort, research;
                               # progress, mods, cache-keeper README nie mają (FAKT) — linię
                               # instalacji ustalasz z README głównego / marketplace
```

**Czego jeszcze nie ma (zakres tego etapu):** formularzy komend modów, szarego wpisu dla modu
nieobecnego, sekcji „Mody” w pomocy, testu zgodności formularzy z rejestracjami komend modów,
pomiaru na żywo tych zmian.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 4, 13, 15.
**Ryzyka etapu:** C1, C8 (wiersze w tabeli skrótu startu); plan, sekcja 7: R5.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/POPRAWKI_MODOW/E6/`.** Wszystko tymczasowe —
> kopia ustawień przed pomiarem, skrypty liczące, wyjścia `plugin test` — powstaje tam. Artefakt,
> który musi leżeć poza projektem (kopia panelu w `~/.claude/dev-mods/<sesja>/`), wpisujesz do
> wpisu dziennika **z nazwy**.

1. **`core/panel/commands.mjs`** (+ kopia przez `sync-panel-core.js`) — formularze komend modów
   (osobna lista albo pole `mod` przy formularzu — wybór techniczny twój, opisany w dzienniku):
   każda komenda modu z listy decyzji, pola z argumentów, które jej parser naprawdę przyjmuje
   (zamknięte listy jako `choice`, reszta jako `text` ze wzorcem); nazwa modu i linia instalacji
   przy każdej. Funkcja zgodności (odpowiednik `checkForms`) porównuje formularze z rejestracjami.
2. **Test zgodności** w `core/panel/tests/` — czyta `$.command.register` z kodu modów w repo
   (nazwa, `description`, `argumentHint`) i zgłasza: komendę bez formularza, formularz bez komendy,
   rozjazd opisu argumentów. Kontrola pozytywna: podłożona fikcyjna komenda bez formularza →
   czerwień (zasada 5/3).
3. **`panel/hooks/tab-data.ts`, `panel/hooks/pane-commands.tsx`** — zakładka „Komendy” pokazuje
   formularze modów w osobnej grupie „Mody”; komenda w `$.command.list()` → formularz aktywny jak
   dziś; brak → wpis szary: nazwa, jedno zdanie, linia instalacji, bez „Wyślij”.
4. **`panel/hooks/pane-help.tsx`** — sekcja „Mody”: dla każdego modu co robi, kiedy użyć, główne
   komendy i „Formularz” (otwiera go w zakładce Komendy); mod nieobecny — szary z linią instalacji.
   Wyszukiwarka pomocy obejmuje też tę sekcję.
5. **Testy panelu** (`panel/hooks/*.test.*`, `plugin test` binarką aplikacji, P-024) — formularz
   modu buduje dokładny tekst komendy; wpis szary dla nieobecnej komendy nie ma „Wyślij”; układ
   (props pudełek) w progach szerokości jak w istniejących testach (L-0331).
6. **Pomiar na żywo** — `docs/plany/POPRAWKI_MODOW/POMIAR_E6.md`: kopia panelu w dev-mods
   (instalacja wyłączona lokalnie na czas pomiaru, kopia ustawień, wiersz przywrócenia — L-0322,
   L-0340, zgoda Łukasza na przełączenie); wiersze: (a) formularz komendy modu wysłany z panelu
   uruchamia komendę (odpowiedź modu w czacie); (b) mod wyłączony → szary wpis z linią instalacji
   (zrzut człowieka); (c) sekcja „Mody” w pomocy (zrzut); (d) wyszukiwanie w pomocy trafia w mod.
   Instrukcja dla Łukasza nie każe klikać na materiale, który mod z definicji przepuszcza (L-0348).
7. **`README.md`** — wiersz `relai-panel` w tabeli „Panel w Claude Code” mówi o formularzach
   i pomocy modów (jedno zdanie; numer bez zmian).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_6.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji to Opus 5.5; `git status --short` przed pracą zapisany we wpisie, a pliki spoza
      tego etapu (zmiany E5, jeśli niezacommitowane) nietknięte — `git diff --stat` tych plików
      przed i po identyczny.
- [x] Test zgodności zielony dla **wszystkich** komend modów z listy decyzji; liczba komend
      zarejestrowanych w kodzie modów i liczba formularzy wypisane obok siebie (FAKT); podłożona
      fikcyjna komenda → czerwień, cofnięta.
- [x] `node --test core/panel/tests/*.test.js` i `"$CLAUDE_CODE_EXECPATH" plugin test panel` — bez
      spadku wobec liczby wyjściowej zmierzonej na starcie etapu (liczby przed i po we wpisie).
- [x] `node core/tools/sync-panel-core.js --check` i `node core/tools/validate-adapters.js` →
      zgodne / „spojne”; `"$CLAUDE_CODE_EXECPATH" plugin validate panel` → „Validation passed”.
- [x] `POMIAR_E6.md`: wiersze (a)–(d) z wynikiem, dowodem i werdyktem ZGODNY; tabela przywrócenia
      zamknięta — `.claude/settings.local.json` identyczny z kopią sprzed pomiaru, kopia w dev-mods
      usunięta.
- [x] `docs/KOMENDY.md`, `.claude/relai/templates/SPEC_KOMENDY.md` i
      `adapters/claude-code/commands/relai-update.md` bez zmian w tym etapie (`git diff --stat`
      tych plików pusty względem stanu startowego — dowód negatywny).
- [x] Numery wersji w drzewie bez zmian wobec stanu startowego (`git diff` plików `plugin.json`
      i marketplace nie pokazuje linii `"version"` z tego etapu).
- [ ] Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E6/` przejrzany
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija —
      wtedy `find`/`du`) i skasowany po „tak”, liczby przed i po we wpisie; artefakty spoza
      katalogu (kopia panelu w `~/.claude/dev-mods/<sesja>/`) wypisane z nazwy z tym, co się z nimi
      stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

E6 jest etapem z Aneksu D, wstawionym **przed** dokończeniem E5; ostatnim krokiem planu pozostaje
publikacja E5.

1. `docs/plany/POPRAWKI_MODOW/STATUS.md`: E6 → `ZREALIZOWANY <data>`, linia w dzienniku
   wdrożenia; E5 zostaje `W TOKU` z adnotacją „wznowienie po E6”.
1a. Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E6/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, kopia panelu w dev-mods z nazwy.
2. `docs/DZIENNIK.md`: wpis „POPRAWKI_MODOW E6” wg szablonu (Zrobione / Zweryfikowane — jak
   dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.5) + Lukasz`; ryzyka C1/C8 przejrzane; lekcje z etapu do `docs/LEKCJE.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → sekcja „Bramki manualne” `STATUS.md`.
4. `docs/STATE.md` — akapit planu: E6 zrealizowany, E5 do wznowienia; README (punkt zakresu 7).
5. **Promptu następnego etapu nie generujesz** — E5 wznawia się z istniejącego `PROMPT_ETAP_5.md`
   (sekcja „Wznowienie po Aneksie D” na jego początku); sprawdź, że sekcja odpowiada stanowi po E6,
   i dopisz do niej jedno zdanie z wynikiem E6 (testy, `POMIAR_E6`).
6. Commit — propozycja, conventional po angielsku (`feat(panel): …`), tylko pliki tego etapu;
   wykonany wyłącznie po „tak” Łukasza.
