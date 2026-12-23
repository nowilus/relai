# PROMPT_ETAP_2 — Szlak we wspólnym kodzie: rysunki, ikony, nagłówki Nunito i trzy brakujące sceny

Plan: NOWY_WYGLAD • Etap: **E2 z E7** • Wygenerowano: 2026-12-23 (autor: Opus 5.6, w rytuale „Na koniec” etapu E1) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (wspólny kod dla trzech modów, twarde granice rysowania i zgodność ze starą wersją silnika).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/NOWY_WYGLAD/WZOR.md` | wybór „Szlak”, uwagi dosłownie, progi, wagi, materiał dla E2 |
| `docs/plany/NOWY_WYGLAD/PLAN.html` | sekcje 5, 6 (wiersz E2), 7, 8 i 10 (Aneks A). Pierwsze linie to osadzone pismo: szukaj `id="s5"` i czytaj zakresami |
| `docs/plany/NOWY_WYGLAD/WZOR/kod/` | `kit.mjs`, `looks.mjs`, `pieces.tsx`, `scene.mjs`, `view.tsx`; `iconart.mjs` (354 KB) tylko przez `grep` |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | 4.1a, 4.1b, 6, 8, 9, 12 |
| `core/panel/theme.mjs`, `core/tools/build-panel-headings.js`, `core/tools/sync-panel-core.js` | lista nagłówków i ikon, generator nagłówków, kopie dla modów |
| `core/panel/{drawntext.mjs,letters.mjs,drawnbutton.mjs,slurps.mjs,stageart.mjs}` | pismo jako kształty i rysunki, które już są wspólne |
| `panel/hooks/{since.ts,pane-strip.tsx,pane-parts.tsx,pane-commands.tsx,skin.ts}` | tabela wersji silnika i miejsca, w których dziś stoją ikony i nagłówki Kalam |
| `docs/zasoby/PANEL_RELAI/GRAFIKI/` | cztery arkusze `panel-1.webp` do `panel-4.webp`, `wektor.mjs`, `zapisz-art.mjs` |
| `docs/LEKCJE.md` | pełne brzmienie zasad 4, 5, 13 i 15 oraz L-0400, L-0402, L-0404, L-0405, L-0406, L-0407 |
| `docs/PULAPKI.md` | P-024 (ze sprostowaniami), P-064, P-088, P-089, P-091, P-092, P-094 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Wygląd panelu to **Szlak**, barwy spokojne, ikony mniejsze (Łukasz, 2026-12-23). Pozostałe cztery odmiany i przełącznik
  zostają we wzorze i nie trafiają do `core/` ani do `panel/`.
- Sceny „Teraz”, „Koszty” i „Dokumenty” oraz przyciski rysowane jak w paskach są przyjęte.
- Wszędzie Nunito; Kalam i Hanken Grotesk znikają (Łukasz, 2026-12-23).
- Ruch tylko wtedy, gdy coś się dzieje; „ogranicz ruch” wyłącza go w całości.
- Rysuje Codeks, `gpt-6.2-sol`, jeden arkusz w jednym zleceniu, same obrazy. Każde zlecenie zapowiadasz i czekasz na „tak”.
- Trzy paski nad polem są przyjęte. Nie przerysowujesz ich.
- Lista jest rysunkiem, więc pełna ścieżka dokumentu stoi zwykłym tekstem w otwartym dokumencie (WZOR.md).
- **Granica:** nowy układ zakładek budują E5 i E6 planu USPRAWNIENIA_PANELU. W E2 zmieniają się ikony i nagłówki
  w dzisiejszym panelu, a sceny i elementy Szlaku czekają gotowe we wspólnym kodzie. Wydania w tym etapie nie ma.

## Stan wyjściowy (co realnie zastajesz)

Wydane: `relai` 3.13.1, `relai-panel` 0.26.1. E4 panelu jest w repo i niewydany. Pełny zestaw po E1 (2026-12-23): 19 komend,
2292 testy, 0 porażek; panel 427 z 427 na 2.1.355. Ostatni pomiar na 2.1.295 pochodzi z poprzedniej sesji: 422 z 427,
pięć znanych porażek. E1 nie zmienił kodu w `panel/`, `core/` ani w modach.

```
docs/plany/NOWY_WYGLAD/WZOR/kod/kit.mjs      # 130 linii: pióro, barwy, podstawy pięciu odmian, tylko użyte style
docs/plany/NOWY_WYGLAD/WZOR/kod/looks.mjs    # 327 linii: kafel, lista, nagłówek, karta, zakładki, siatka, galeria
docs/plany/NOWY_WYGLAD/WZOR/kod/pieces.tsx   # 142 linie: rysunki jako drzewo z polami do kliknięcia
docs/plany/NOWY_WYGLAD/WZOR/kod/scene.mjs    # 195 linii: trzy sceny, HEIGHTS i kolejność ustępowania
docs/plany/NOWY_WYGLAD/WZOR/kod/iconart.mjs  # 48 ikon pełnych i 48 uproszczonych
docs/plany/NOWY_WYGLAD/WZOR/narzedzia/       # pomiar w aplikacji, zrzut, kontrast, drzewo jako strona, treść zleceń
docs/zasoby/PANEL_RELAI/GRAFIKI/panel-1.webp … panel-4.webp
core/panel/headings.mjs, hanken.mjs          # nagłówki Kalam i pismo Hanken, do zastąpienia
.claude/relai/work/USPRAWNIENIA_PANELU/cli-2.1.295/   # stare CLI do testów zgodności
```

Kalam jest dziś w `core/panel/{theme,charts,documents}.mjs`, `panel/hooks/{pane-commands,pane-costs,pane-map,pane-parts,register}.tsx`,
`panel/hooks/skin.ts` i `mods/hooks/views.tsx`. Stałą 8,2 px mają `panel/hooks/pane-costs.tsx:150` i `narrow.test.ts:22`.

**Czego jeszcze nie ma (zakres tego etapu):** Szlaku w `core/panel/`, wpisów czterech arkuszy w `wektor.mjs`, nagłówków
literami Nunito, scen dla Komend, Mapy i Pomocy, testu wysokości przy 31 kolumnach.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 4, 5, 13, 15.
**Ryzyka etapu:** NW1 i UP1 (tabela w dzienniku); R1, R2, R3, R5, R6 i R7 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/NOWY_WYGLAD/E2/`.** Wszystko tymczasowe — skrypty pomiarowe, zrzuty,
> arkusze robocze, wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi leżeć **poza** projektem (`%TEMP%`,
> katalog domowy, `~/.claude/dev-mods/`), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od `relai-`.

1. **Ikony** — cztery arkusze dopisane do `docs/zasoby/PANEL_RELAI/GRAFIKI/wektor.mjs` z parametrami z `WZOR.md`; kształty
   (pełne i uproszczone) w `core/panel/` przez `zapisz-art.mjs`. Mod dostaje tylko ikony, których używa.
2. **Szlak we wspólnym kodzie** — z `WZOR/kod/kit.mjs` i `looks.mjs` do `core/panel/` przechodzi sama odmiana `trail`:
   kafel, lista, nagłówek, karta, zakładki, siatka i światło pod kursorem. Pliki do 400 linii, testy rdzenia.
3. **Sceny** — `scene.mjs` do `core/panel/` jako wspólna funkcja z limitem wysokości i wagi. Dochodzą trzy sceny według
   tabeli z sekcji 5 planu: Komendy (warsztat), Mapa (cały szlak planu), Pomoc (tablica z pięcioma frazami).
4. **Brakujące rysunki** — najwyżej jeden arkusz z Codeksa dla tych trzech scen, po „tak” Łukasza. Najpierw sprawdź, co
   dają gotowe kształty.
5. **Nagłówki** — `HEADINGS`, cyfry i etykiety z `core/panel/theme.mjs` rysowane literami Nunito (`letters.mjs`); Kalam
   i Hanken znikają z `core/panel/`, panelu i kokpitu `mods/`, razem z generatorem, jeśli nic go już nie używa.
6. **Dzisiejszy panel** — nowe ikony komend i nagłówki stoją w obecnym układzie, bez zmiany kolejności i bez nowych zakładek.
7. **Szerokość kolumny** — zmierz ją w aplikacji i popraw miejsca, które liczą z 8,2 px szerokość rysunku.
8. **Droga zapasowa** — wersja tekstowa dla terminala, VS Code, telefonu i 2.1.295; nowsza cecha silnika tylko przez
   `panel/hooks/since.ts` (P-091, P-094).
9. **Porządki** — nieużywany parametr strzałki w `slurp()` (`core/panel/slurps.mjs`) wypada razem z testami, które go wołają.
10. **`DESIGN.md`** — 4.1b uzgodnione z kodem, wersja w `docs/ARTEFAKTY.md`.
11. **Odbiór** — Łukasz ogląda trzy nowe sceny i dzisiejszy panel z nowymi ikonami. Uwagi zapisujesz dosłownie.

Rzecz potrzebna spoza listy → sygnał odchylenia: odnoga, aneks albo „świadomie odłożone”. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_2.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Model sesji ma klasę `strong` albo wyższą, a E1 ma status `ZREALIZOWANY`.
- [ ] Każda z 16 komend i każda z sześciu zakładek ma własną ikonę z arkuszy; test wypisuje brakujące i ma przypadek, który
      musi paść.
- [ ] `grep -ri` po `kalam` i `hanken` w `core/panel/`, `panel/`, `mods/`, `progress/` i `cache-keeper/` nic nie zwraca poza
      świadomie zostawionymi miejscami wypisanymi z powodem. Obok kontrola pozytywna tego samego wzorca.
- [ ] Sześć scen: dane zmieniają obraz (para rysunków na scenę), brak danych daje brak obrazu.
- [ ] Test: przy 31 kolumnach pytanie i pierwszy przycisk stoją bez przewijania (ryzyko NW1).
- [ ] Najcięższe dane: test najpierw potwierdza, że program je widzi (L-0406), potem rysunek < 131 072 znaków, zakładka
      ≤ 280 tys. znaków i waga ≤ 1 200.
- [ ] Szerokość kolumny zmierzona w aplikacji, liczba w `PULAPKI.md` (P-024); prostokąty przy sześciu szerokościach, 0 usterek.
- [ ] Zrzuty dzisiejszego panelu w ciemnym i jasnym wyglądzie; kontrast napisów co najmniej 4,5 : 1.
- [ ] Reakcja pod kursorem i jasny wygląd obejrzane w samej aplikacji (w E1 sprawdzone tylko poza nią).
- [ ] Ruch poza zgodą systemu na ruch: 0 rysunków; bez pracy scena stoi.
- [ ] Testy panelu, kokpitu, `relai-progress` i `relai-cache-keeper` na bieżącej wersji i na 2.1.295, jedna po drugiej (P-092);
      na starej wersji żadnej nowej porażki poza opisanymi.
- [ ] `sync-panel-core.js --check` bez różnic; `claude plugin validate` czterech modów bez błędów.
- [ ] Łukasz obejrzał nowe sceny i panel; jego zdanie zapisane dosłownie.
- [ ] Podstawy bezpieczeństwa na zmianie: `git grep` po wzorcu klucza nic nie zwraca, nazwy plików i etapów trafiają do
      rysunku jako tekst. Zależności etap nie dodaje.
- [ ] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem.
- [ ] Testy przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Film i strona pominięte (D-97).
      Nowa porażka nie przechodzi.
- [ ] Katalog roboczy `.claude/relai/work/NOWY_WYGLAD/E2/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija — wtedy `find`/`du`)
      i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza katalogu wypisane z nazwy.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

1. `docs/plany/NOWY_WYGLAD/STATUS.md`: E2 → `ZREALIZOWANY <data>`, linia w dzienniku wdrożenia. E3 zostaje `OCZEKUJE`:
   rusza dopiero po E5–E7 planu USPRAWNIENIA_PANELU (D-98).
1a. Katalog roboczy `.claude/relai/work/NOWY_WYGLAD/E2/` — raport, „tak”, kasowanie; liczby przed i po do wpisu
   z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md`: wpis (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez
   człowieka), podpis `Autor: RelAI (<model>) + Lukasz`; przegląd ryzyk NW1 i UP1; lekcje do `docs/LEKCJE.md`,
   zachowanie silnika do `docs/PULAPKI.md`.
3. Bramki manualne w `STATUS.md`: rozstrzygnięte zamykasz, nowe pozycje „Do zrobienia przez człowieka” dopisujesz.
4. `docs/STATE.md`, linia „Aktywny plan” w `CLAUDE.md` (na USPRAWNIENIA_PANELU, E5 → `GOTOWY DO STARTU`),
   `DESIGN.md` i wiersz w `docs/ARTEFAKTY.md`.
5. **Wygeneruj prompt następnego etapu według kolejności obu planów:** `docs/plany/USPRAWNIENIA_PANELU/PROMPT_ETAP_5.md`
   wg `.claude/relai/templates/SPEC_PROMPT_ETAPU.md`, z realnego stanu po E2 i z `WZOR.md`. `PROMPT_ETAP_3.md` tego
   planu powstaje dopiero po E7 panelu; zapisz to w kolumnie `Uwagi` przy E3.
6. Commit — propozycja, conventional po angielsku.
