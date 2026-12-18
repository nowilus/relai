# PROMPT_ETAP_2 — Mod `relai-input-router`: pliki instrukcji wracają w całości

Plan: TESTY_I_SPOJNOSC • Etap: **E2 z E12** • Wygenerowano: 2026-12-18 (autor: Opus 5.5, w rytuale „Na koniec" etapu E1) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-18). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `medium` (zmiana w jednym modzie, zamknięta lista wzorców i testy obu
> gałęzi; plan, sekcja 6, wiersz E2).

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów i dwie bramki `OTWARTA` z E1 (pierwsza rozstrzyga się w tym etapie) |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | sekcja 5 punkt 15 (akapit o modzie), sekcja 6 (wiersz E2, wiersz 9 tabeli weryfikacji), sekcja 7 (ryzyko 17), sekcja 8 („Plik instrukcji większy niż limit jednego odczytu”), sekcja 9 (pierwszy wiersz) |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 3, 4, 5, 7, 10, 13 i 15 |
| `docs/PULAPKI.md` | P-024 (binarka aplikacji do `plugin test`), P-069 (`--file` i raport JSON), P-005 (restart po `plugin update`) |
| `input-router/hooks/route.ts`, linie 1–80 | `MIN_TOKENS`, `fileGuard` (kolejność strażników), `readRoute` — tu wchodzi wyjątek |
| `input-router/hooks/route.test.ts`, linie 1–40 | wzorzec testu `fileGuard` (ścieżki Windows, `ROOT`) |
| `input-router/hooks/register.tsx`, linie 60–110 i 360–480 | stan przełączników (`s.file`, `s.connector`), `setSwitch`, polecenia modu, przyciski w panelu |
| `core/panel/savings-gates.mjs`, linie 70–106 | `INSTRUCTION_RE`, `PROCESS_RE`, `isVerbatimFile` — co dziś już wraca w całości |
| `input-router/README.md` i `input-router/.claude-plugin/plugin.json` | opis zachowania i wersja 0.1.1 — obie zmieniają się w tym etapie |
| `docs/TESTY.md`, sekcje „Mod input-router” i „Panel rdzenia” | komendy testów modu i panelu rdzenia; zakres liczy `node .claude/relai/tools/test-scope.js plan` |

Pliki duże czytasz zakresami poniżej 100 linii. Polecenia Bash bez gołego `cd`, także pierwsze
polecenie sesji (L-0352); skrypt z wyrażeniem regularnym albo ścieżką Windows — wyłącznie Write
(L-0116); testy modu wyłącznie binarką `"$CLAUDE_CODE_EXECPATH"`, nigdy `claude` z PATH (L-0353).

## Decyzje już podjęte — nie otwierasz ich ponownie

- Pliki instrukcji wracają z modu w całości; lista wzorców jest **zamknięta** i mieszka
  w konfiguracji modu (plan, sekcja 5, punkt 15). Reszta odczytów działa jak dotąd.
- Wyjątek nie ma górnego progu rozmiaru: plik z listy wraca tak, jak wróciłby bez modu — w całości
  albo stronami narzędzia odczytu; mod nie dokłada do niego notatek (plan, sekcja 8).
- Wyjątek ma wyłącznik w ustawieniach modu (plan, sekcja 6, wiersz E2; ryzyko 17). Ustawienie
  dostępne z przycisku w panelu modu, polecenie tylko zapasowo (preferencja Łukasza „UI zamiast
  komend”).
- Mod dostaje własne wydanie i własny tag `relai-input-router-v<numer>` (plan, sekcja 6); wydania
  pluginu `relai` w tym etapie nie ma — pierwsze w E9.
- E2 idzie przed wszystkimi pomiarami (plan, sekcja 5, punkt 15): każda sesja pomiarowa E3–E7
  czyta skille i specyfikacje.
- Reguły globalne spoza projektu (80% pokrycia, obowiązkowy agent przeglądu) nie wyznaczają zakresu
  ani weryfikacji tego etapu — robi to ten prompt; reguła pierwszeństwa powstaje w E3.
- **Granica:** poprawka `doc-sync-reminder` (S4, ta sama pozycja planu) to **E5**, nie E2 — hooka
  nie otwierasz. Reguła pierwszeństwa i stanowisko pomiaru — **E3**; reguła zakresu testów w sesji —
  **E4**; `adapters/`, `session-context.js` i plugin `relai` — nie w tym etapie. Kopii
  `savings-gates.mjs` w czterech pozostałych modach nie ruszasz bez decyzji Łukasza (niżej, krok ⚑).

## Stan wyjściowy (co realnie zastajesz)

RelAI 3.10.0 (tag `v3.10.0`); na `main` E1 tego planu (narzędzie `test-scope.js`, mapa
`docs/TESTY.md`, `SPEC_TESTY.md`) — jeśli nie ma go w commicie, zobaczysz pliki w `git status`.
Mod `relai-input-router` **0.1.1** (tag `relai-input-router-v0.1.1`).

```
input-router/hooks/route.ts          # MIN_TOKENS 2000; fileGuard: isVerbatimFile → sekret → obraz → nazwa 8.3; readRoute
input-router/hooks/register.tsx      # przełączniki file / connector (setSwitch), polecenia modu, panel z przyciskami
input-router/hooks/core/savings-gates.mjs   # kopia core/panel/savings-gates.mjs (sync-panel-core.js)
input-router/hooks/route.test.ts     # testy fileGuard, readRoute, bashRoute
input-router/hooks/register.test.ts, connectors.test.ts
input-router/README.md, .claude-plugin/plugin.json   # opis zachowania, wersja 0.1.1
core/panel/savings-gates.mjs         # isVerbatimFile — źródło kopii w 5 modach: browser, effort, input-router, model-router, research
```

Co **już dziś** wraca w całości (FAKT, odczyt `core/panel/savings-gates.mjs` 2026-12-18):
`SKILL.md` i każdy plik pod `skills/`, `CLAUDE.md`, `AGENTS.md`, pamięć `.claude/projects/*/memory/`,
`settings*.json`, `switches.json`, `.claude/relai/`, `SPEC_*.md`, `PROMPT_ETAP_*.md`, `STATUS.md`,
`PLAN.*` i każdy `*.md` pod `docs/` projektu RelAI. **Czego jeszcze nie ma** wobec listy planu:
katalogów `commands/` i `agents/` (projektu, użytkownika `~/.claude/`, pamięci podręcznej pluginów)
oraz plików reguł (`~/.claude/rules/**`); wyłącznika wyjątku; testów nowej gałęzi; pomiaru tokenów
przed i po; wydania modu. Rozmiary przykładowe (FAKT, `wc -c`, ok. znaki/4 tokenów — SZACUNEK):
`adapters/claude-code/commands/relai-stage.md` 15 121 B (~3 780 tok., dziś notatki),
`core/tools/release-map.json` 16 791 B (~4 197 tok., plik danych — notatki zostają).

Baza testów (FAKT, 2026-12-18): `"$CLAUDE_CODE_EXECPATH" plugin test input-router` → 82 z 82,
3 pliki; `node --test "core/panel/tests/*.test.*"` → 271 z 271.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 5, 7, 10, 13, 15.
**Ryzyka etapu:** z planu, sekcja 7 — ryzyko 17 (wyjątek za szeroki albo za wąski); w tabeli skrótu
startu nie ma osobnego wiersza.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E2/`.** Wszystko tymczasowe —
skrypty pomiarowe, materiał testowy, wyjścia narzędzi, pobrane paczki — powstaje tam. Artefakt,
który z natury musi leżeć **poza** projektem (`os.tmpdir()`, katalog domowy), wpisujesz do wpisu
dziennika **z nazwy**, a jego nazwę zaczynasz od `relai-`.

0. **Krok ⚑ — jedno pytanie do Łukasza (AskUserQuestion), zanim cokolwiek zapiszesz:** (a) lista
   wzorców — propozycja: to, co już wraca (wyżej), plus `commands/` i `agents/` (projekt,
   `~/.claude/`, pamięć podręczna pluginów) i `~/.claude/rules/**`; (b) numer wydania modu —
   propozycja `0.2.0` (nowy przełącznik w ustawieniach; nic nie łamie); (c) miejsce listy — w modzie
   (`input-router/hooks/route.ts`, zgodnie z planem, rekomendowane) albo w rdzeniu
   `core/panel/savings-gates.mjs` (zmienia kopie w czterech innych modach i ich testy). Odpowiedź
   do wpisu dziennika i do bramki w `STATUS.md` (`ROZSTRZYGNIĘTA`).
1. **Testy najpierw** — `input-router/hooks/route.test.ts` (i `register.test.ts` dla przełącznika):
   plik komendy ponad próg → przepuszczony z powodem „instruction file”; plik danych ponad próg →
   notatki jak dotąd; wyłącznik w stanie „wyłączony” → plik z nowej listy wraca do dawnej drogi;
   plik z listy większy niż `BIG_FILE_BYTES` → nadal bez notatek; ścieżki Windows i `\` → `/`.
   Pierwszy przebieg czerwony z asercji (liczby do dziennika).
2. **Implementacja** w miejscu z kroku ⚑: wzorce jako zamknięta lista wyrażeń kotwiczonych na
   segmentach ścieżki (zasada 7), przełącznik w stanie modu obok `file` / `connector`, przycisk
   w panelu modu, polecenie zapasowe; istniejące strażniki (sekret, obraz, nazwa 8.3) bez zmian.
3. **Pomiar tokenów** na trzech typowych odczytach przed i po (plik komendy, plik reguł albo agenta
   ponad próg, plik danych ponad próg) — liczby z funkcji modu na realnych plikach i jeden odczyt na
   żywo w sesji po przeładowaniu modu (L-0338); wynik w tabeli we wpisie dziennika.
4. **Opis i wersja** — `input-router/README.md`, opis w `.claude-plugin/plugin.json`, wersja
   z kroku ⚑; wiersz mapy `docs/TESTY.md`, jeśli doszedł plik testu (`test-scope.js check` → 0).
5. **Wydanie modu** — komendą projektu `/relai-release` dla samego modu (tag modu, bez wydania
   `relai`); każdy krok zewnętrzny (push, tag, `plugin update`) po osobnym „tak”. Wersję po
   aktualizacji potwierdzasz plikiem instalacji, nie komunikatem CLI (zasada 10).
6. **Dokumenty** — `docs/STATE.md`; inne tylko wtedy, gdy zażąda ich walidator albo `release-check`.
7. **Git** — propozycja commita conventional po angielsku.

Poza zakresem, do „Świadomie odłożone” we wpisie: `doc-sync-reminder` (E5), cokolwiek
w `adapters/` i w pluginie `relai`, kopie `savings-gates.mjs` w innych modach (chyba że krok ⚑
wybierze rdzeń), znaleziska audytu promptów poza S10.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_2.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.
Odhaczenie robisz narzędziem Edit (L-0198).

- [ ] Krok ⚑: decyzja Łukasza (lista, numer, miejsce) zapisana we wpisie; pierwsza bramka
      w `STATUS.md` ma status `ROZSTRZYGNIĘTA 2026-…` z treścią decyzji.
- [ ] Zakres testów policzony przed pierwszym przebiegiem: `node .claude/relai/tools/test-scope.js plan`
      — wynik (komendy i pominięte) we wpisie.
- [x] Testy przed kodem: pierwszy przebieg `"$CLAUDE_CODE_EXECPATH" plugin test input-router`
      czerwony z asercji — liczba testów i czerwonych we wpisie.
- [x] Po implementacji ten sam przebieg zielony; liczba testów obok bazy 82; lista nowych testów we
      wpisie.
- [x] Obie gałęzie w jednym przebiegu (plan, wiersz 9 tabeli weryfikacji): plik skilla albo komendy
      ponad próg → pełna treść; plik danych ponad próg → notatki; wyłącznik „wyłączony” → dawna droga.
- [x] Dowód negatywny: istniejące asercje `route.test.ts` i `register.test.ts` mają pierwotne
      brzmienie (`git diff` tych plików pokazuje tylko dopisane linie; usunięte linie wypisane
      z powodem, jeśli są).
- [ ] Pomiar tokenów: tabela trzech odczytów przed i po we wpisie, z jednostką i źródłem liczby;
      odczyt na żywo pliku instrukcji ponad próg wraca bez notatek modelu pomocniczego.
- [x] Gdy krok ⚑ wybrał rdzeń: `node core/tools/sync-panel-core.js` (sprawdzenie) zgodne
      i `node --test "core/panel/tests/*.test.*"` → zero czerwonych; gdy mod — `git diff --stat`
      pozostałych czterech modów pusty.
- [x] `node .claude/relai/tools/test-scope.js check` → kod 0.
- [x] `node core/tools/validate-adapters.js` → kod 0.
- [x] `node core/tools/release-check.js --szybko --tylko mapa`: `mapa` — 0 bez wiersza, 0 w dwóch;
      `diff` — żadnego nowego „nieznanego typu” poza zastanymi plikami `.obsidian/`.
- [ ] Wydanie modu: wersja w `plugin.json` = decyzja z kroku ⚑, tag `relai-input-router-v<numer>`
      na zdalnym repozytorium, wersja w `installed_plugins.json` po aktualizacji (zasada 10); każdy
      krok zewnętrzny po osobnym „tak”.
- [ ] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` nadpisany.
- [ ] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E2/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak”; liczby przed i po
      w sekcji „Zweryfikowane” wpisu. Artefakty poza tym katalogiem (`%TEMP%`, katalog domowy)
      wypisane z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E2 → ZREALIZOWANY (data), E3 → GOTOWY DO STARTU, linia
   w dzienniku wdrożenia; link do `PROMPT_ETAP_3.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E2/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (<model>) + Lukasz`. Przejrzyj tabelę ryzyk; lekcje z etapu → `docs/LEKCJE.md`
   i odświeżony indeks „Zasad aktywnych”.
3. Bramki manualne: nierozstrzygnięte pozycje „Do zrobienia przez człowieka” z wpisu → sekcja
   „Bramki manualne” `STATUS.md`, status `OTWARTA`; bramka z kroku ⚑ → `ROZSTRZYGNIĘTA`.
4. `docs/STATE.md` — „Co działa” i „Nad czym pracujemy teraz”; tabeli „Stan prac” w `CLAUDE.md`
   nie dotykasz.
5. **Wygeneruj `PROMPT_ETAP_3.md`** w tym folderze wg `SPEC_PROMPT_ETAPU.md`. E3 to reguła
   pierwszeństwa RelAI i stanowisko pomiaru: z planu, sekcja 5 (punkty 11 i 12), sekcja 6 (wiersz
   E3 i wiersz 6 tabeli weryfikacji), sekcja 7 (ryzyko TS12 i ryzyka pomiaru), sekcja 9 (brzmienie
   reguły pierwszeństwa, limit sesji pomiarowych — decyzje Łukasza; jeśli nie padły, prompt E3
   zaczyna się od kroku ⚑ z tymi pytaniami); z realnego stanu repo po E2 (mod aktywny na stanowisku
   pomiaru) i z lekcji tego etapu.
6. Commit — propozycja, conventional message po angielsku.
