# PROMPT_ETAP_3 — Porządki: linia instalacji, wymaganie silnika, przyczyna braku ceny, martwe `readUrls`, test kontraktu Research

Plan: POPRAWKI_MODOW • Etap: **E3 z E5** • Wygenerowano: 2026-12-02 (autor: Opus 5.5, w rytuale „Na koniec” E2) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-02). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `medium` — pięć drobnych zmian w znanych miejscach; jedyna szersza to
> plik `core/panel/`, który rozchodzi się kopią do dziewięciu drzew.

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/POPRAWKI_MODOW/STATUS.md` | tabela etapów, bramki (E5 — pomiar stopki po Aneksie B) |
| `docs/plany/POPRAWKI_MODOW/PLAN.html` — sekcje 3 (cele: linia instalacji, cena, `readUrls`), 4 (FAKTY o README, marketplace, panelu), 6 (wiersz E3), 8 („Rekord Routera bez podziału cache i bez ceny modelu jednocześnie”), 10 (Aneks A i Aneks B) | zakres, przypadek brzegowy panelu, granica wobec E4–E5 |
| `docs/DZIENNIK.md` — wyłącznie wpis „2026-12-02 — POPRAWKI_MODOW E2” | co dowiózł E2 i co odłożył |
| `docs/PULAPKI.md` — P-024, P-078 | testy i walidacja binarką aplikacji; `agent.report` wymaga 2.1.332 |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 2, 3, 6, 10 i 13 (sekcja „Pełne brzmienie”) oraz L-0343 |
| `browser/README.md`, `input-router/README.md`, `model-router/README.md`, `effort/README.md` — nagłówek i pierwsze 5 linii; `research/README.md` linia 5 | gdzie wstawić linię instalacji; wzór Research |
| `.claude-plugin/marketplace.json` — wpisy `relai-browser`, `relai-input-router`, `relai-model-router`, `relai-effort` (pole `description`, początek) i `*/.claude-plugin/plugin.json` tych czterech modów | „measured on 2.1.325” do poprawy |
| `core/panel/savings-view.mjs` — zakres 70–135 | jak liczy się `router.unpriced` (rekord bez podziału cache = `null`) |
| `panel/hooks/pane-savings.tsx` — zakres 66–82 | tekst „bez ceny w cenniku” dla Routera |
| `research/hooks/register.tsx` wiersz ~148, `research/hooks/workflow.mjs` wiersz ~167, `research/hooks/workflow.test.ts` wiersze 19 i 201 | martwe `readUrls` |
| `research/hooks/runtime-contract.test.mjs` | Aneks A: stała `'0.1.0'` |

Pliki duże czytasz zakresami poniżej 100 linii (na maszynie działa `relai-input-router`). Polecenia
Bash bez `cd` na początku — cwd sesji to korzeń repo (L-0298, L-0342); wyrażenie regularne
i tekst z backtickiem zmieniasz wyłącznie narzędziem Edit (L-0116, L-0198); `python3` z Bash nie
wołasz (L-0344). Testy i walidacja modu: `"$CLAUDE_CODE_EXECPATH"` (P-024).

## Decyzje już podjęte — nie otwierasz ich ponownie

- Plan zaakceptowany 2026-12-02 (D-33): pięć etapów, jedno wydanie w E5, wykonawca Opus 5.5.
- **Aneks A** (2026-12-02): test kontraktu Research czyta wersję z
  `research/.claude-plugin/plugin.json` zamiast stałej albo dostaje aktualną wartość; kryterium
  `node --test research/hooks/*.test.mjs` 7 z 7.
- **Aneks B** (2026-12-02) jest zrobiony w E2 (`effort/hooks/register.tsx`, README „Stopka”) —
  w E3 go nie ruszasz; jego pomiar na żywo to E5.
- H1 (2026-12-02, Łukasz: „Tak, 2.1.332”): `relai-browser` wymaga Claude Code 2.1.332 — ten numer
  idzie do opisu w `plugin.json` i marketplace Browsera. Pozostałe trzy mody (`input-router`,
  `model-router`, `effort`) nie mają hooka `agent.report`: ich opis podaje wersję, na której je
  zmierzono, a nie wymyślone minimum (zasada 2) — zmiana numeru tylko z pomiarem albo testem
  binarką 2.1.332 opisanym w dzienniku.
- Panel: rekord Routera bez podziału cache i rekord bez ceny modelu to **dwie osobne przyczyny**,
  każda z liczbą rekordów (PLAN, sekcja 8).
- Wersji modów nie podbijasz — wydanie wyłącznie w E5. Granica: raport wydania i P-077 — E4;
  pomiar całości, pomiar stopki po Aneksie B i `/relai-release` — E5. Browsera poza
  `README`/`plugin.json`/marketplace (kod E1) nie dotykasz; `input-router` i `effort` poza README
  i opisem — też nie (kod E2).

## Stan wyjściowy (co realnie zastajesz po E2)

E2 zrealizowany 2026-12-02; jeśli `git log` nie pokazuje commita E2, a `git status` pokazuje
`input-router/**`, `effort/**` — zatrzymaj się i zapytaj (R5). Wydane: RelAI 3.9.1, mody
oszczędzania 0.1.0 (`relai-effort` 0.2.0, `relai-research` 0.1.1); E1 i E2 niewydane. Claude Code
aplikacji: 2.1.332.

```
browser|input-router|model-router|effort/README.md   brak linii instalacji — plugin validate: "no line that installs …" (4 mody; FAKT 2026-12-02)
research/README.md:5                                  "Instalacja w projekcie: `claude plugin install relai-research@relai --scope local`." — validate bez uwagi
.claude-plugin/marketplace.json                       4 opisy "Needs Claude Code with mods (measured on 2.1.325)" (wiersze ~96, 112, 128, 144); research już "2.1.332"
<4 mody>/.claude-plugin/plugin.json                   ten sam początek opisu "measured on 2.1.325"
core/panel/savings-view.mjs:94-102                    router: unpriced++ gdy before.usd albo after.usd === null (brak ceny modelu LUB brak podziału cache)
panel/hooks/pane-savings.tsx:~77                      "… ${router.unpriced} bez ceny w cenniku, różnicy nie liczę."
research/hooks/register.tsx:~148                      return { …, readUrls: [] }  — zawsze puste
research/hooks/workflow.mjs:~167                      read: (answer.readUrls || []).includes(url)
research/hooks/runtime-contract.test.mjs:11           assert.equal(manifest.version, '0.1.0')  — czerwony (wydano 0.1.1)
```

**Liczby wyjściowe testów** (FAKT 2026-12-02 po E2, binarka aplikacji 2.1.332): `input-router` 82,
`effort` 38, `browser` 33, `research` 67, `node --test research/hooks/*.test.mjs` 7 (6 zielonych,
1 czerwony — Aneks A). Plan mówił o „sześciu” README bez linii instalacji; realnie walidator zgłasza
cztery (Research ma linię, `mods`/`panel`/`progress`/`cache-keeper` bez uwagi) — kryterium to brak
uwagi u wszystkich modów, nie liczba sześć.

**Czego jeszcze nie ma:** linii instalacji w czterech README; wymagania 2.1.332 w opisie Browsera;
rozróżnienia przyczyn braku ceny w panelu; Research bez `readUrls`; zielonego testu kontraktu.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 3, 6, 10, 13.
**Ryzyka etapu:** R5 (plan); C1 (tabela skrótu startu).

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/POPRAWKI_MODOW/E3/`.** Wszystko tymczasowe
> powstaje tam; artefakt spoza projektu wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę
> zaczynasz od slugu projektu.

1. **Linia instalacji** w `browser/README.md`, `input-router/README.md`, `model-router/README.md`,
   `effort/README.md` — w brzmieniu, które walidator przyjmuje (sprawdź na `research/README.md`
   i na komunikacie `plugin validate`; nazwa marketplace `relai`). Linię uruchamiasz dosłownie
   przynajmniej raz w trybie, który niczego nie zmienia, albo opisujesz w dzienniku, dlaczego nie
   (zasada 2).
2. **Opisy** w `.claude-plugin/marketplace.json` i `<mod>/.claude-plugin/plugin.json` czterech
   modów: Browser → „Needs Claude Code 2.1.332 or later (agent.report)”; pozostałe trzy wg
   „Decyzji” (numer z pomiaru). Opis w marketplace i w `plugin.json` tego samego modu brzmi tak
   samo.
3. **Przyczyna braku ceny** — `core/panel/savings-view.mjs`: router liczy osobno rekordy bez
   podziału cache i rekordy bez ceny modelu; `panel/hooks/pane-savings.tsx`: dwa zdania, każde
   z liczbą. Testy najpierw (czerwone z asercji), w tym rekord z obiema przyczynami naraz. Po
   zmianie `core/panel/` → `node core/tools/sync-panel-core.js` i `plugin test` każdego drzewa
   z kopią rdzenia (L-0264); test panelu sprawdza układ, nie tylko tekst (L-0331).
4. **`readUrls`** — usunięte z `research/hooks/register.tsx` i `workflow.mjs` razem z testami,
   które je niosą (`workflow.test.ts`); `read` źródła liczony tak, jak działa dziś faktycznie
   (sprawdź w kodzie, co daje `true`, zanim usuniesz). Dowód negatywny: `git grep readUrls --
   research/` zwraca 0 w kodzie.
5. **Aneks A** — `research/hooks/runtime-contract.test.mjs` czyta wersję z
   `research/.claude-plugin/plugin.json` (albo stała 0.1.1 — wybierz odporną na wydanie E5 i powiedz
   dlaczego).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_3.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji to Opus 5.5; commit E2 jest w `git log`, a `git status --short` przed pracą
      pokazuje tylko `.claude/launch.json` (inaczej — zatrzymaj się, R5).
- [x] Liczby wyjściowe testów jak w „Stanie wyjściowym” (inna liczba → zatrzymaj się i zapytaj).
- [x] `plugin validate` każdego z dziewięciu modów: zero uwag „no line that installs”; poza nią
      ostrzeżenia identyczne z HEAD (porównanie list w worktree).
- [x] `git grep "measured on 2.1.325" -- .claude-plugin browser/.claude-plugin` → 0 dla Browsera;
      opis Browsera w marketplace i `plugin.json` zawiera „2.1.332”; opisy pozostałych trzech mają
      numer z pomiaru albo bez zmian z adnotacją w dzienniku.
- [x] Panel: nowe testy czerwone przed kodem, zielone po; rekord z obiema przyczynami pokazuje obie
      liczby; `sync-panel-core --check` zgodne; `plugin test` każdego drzewa z kopią rdzenia bez
      spadku liczby testów.
- [x] Research: `git grep readUrls -- research/` → 0 trafień w kodzie i testach; `plugin test
      research` zielony (liczba może spaść o testy `readUrls` — wypisz które);
      `node --test research/hooks/*.test.mjs` 7 z 7.
- [x] Bez spadku: `input-router` 82, `effort` 38, `browser` 33; `node core/tools/validate-adapters.js`
      → „spojne”.
- [x] Granica: `git status --short` pokazuje wyłącznie README i opisy czterech modów,
      `.claude-plugin/marketplace.json`, `core/panel/`, kopie rdzenia z `sync-panel-core`,
      `panel/hooks/`, `research/**`, `docs/plany/POPRAWKI_MODOW/**` i dokumenty rytuału.
- [x] Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E3/` przejrzany
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija —
      wtedy `find`/`du`), skasowany po „tak”, liczby przed i po we wpisie; artefakty spoza katalogu
      (worktree HEAD-a, pliki w `$TMPDIR`) wypisane z nazwy z tym, co się z nimi stało.

Najtwardszy punkt to panel: zmiana w `core/panel/` rozchodzi się do dziewięciu drzew, a tekst
zakładki widać dopiero na żywo. Spadek testów w którymkolwiek drzewie albo rozjazd układu —
zatrzymaj się i pokaż, zamiast łatać po cichu; pomiar zakładki na żywo należy do E5.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/POPRAWKI_MODOW/STATUS.md`: E3 → `ZREALIZOWANY <data>`, E4 → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia; link do `PROMPT_ETAP_4.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E3/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md` — wpis wg `SPEC_DZIENNIK.md` na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.5) + Lukasz`; przegląd tabeli ryzyk; lekcje do `docs/LEKCJE.md`,
   pułapki do `docs/PULAPKI.md`.
3. Bramki manualne w `STATUS.md` — pozycje „Do zrobienia przez człowieka” jako `OTWARTA` albo
   `ROZSTRZYGNIĘTA <data> — <jak>`.
4. `docs/STATE.md` (sekcja „Nad czym pracujemy teraz”) i linia „Aktywny plan” w `CLAUDE.md`
   i `AGENTS.md`.
5. **Wygeneruj `PROMPT_ETAP_4.md`** wg `SPEC_PROMPT_ETAPU.md` i `stage-prompts.md` — z `PLAN.html`
   sekcja 6 (wiersz E4, P-077), realnego stanu repo po E3 i lekcji z E3.
6. Propozycja commita: jeden, conventional, po angielsku. Bez `git push`.
