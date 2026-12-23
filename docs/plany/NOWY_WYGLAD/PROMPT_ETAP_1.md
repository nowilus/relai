# PROMPT_ETAP_1 — Wzór w aplikacji: trzy sceny na prawdziwych danych i wybór Łukasza

Plan: NOWY_WYGLAD • Etap: **E1 z E7** • Wygenerowano: 2026-12-23 (autor: Opus 5.6, przy akceptacji planu; stan wyjściowy uzgodniony z repo 2026-12-23, przy zamknięciu E4 panelu) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (projekt wyglądu z twardymi granicami rysowania i kilka rund poprawek).

> **Bramka kolejności (Aneks D planu USPRAWNIENIA_PANELU):** etap rusza dopiero, gdy E4 tamtego planu ma status
> `ZREALIZOWANY`. Nie ma → zatrzymaj się przed pierwszym zapisem i powiedz to człowiekowi.

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/NOWY_WYGLAD/PLAN.html` | sekcje 2, 4, 5, 6 (wiersz E1), 7 i 8. Pierwsze linie to osadzone pismo: szukaj `id="s5"` i czytaj zakresami |
| `docs/plany/USPRAWNIENIA_PANELU/STATUS.md` i `docs/DZIENNIK.md` | status E4 i wyłącznie wpisy „USPRAWNIENIA_PANELU E4” oraz „Plan NOWY_WYGLAD” |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | 1, 2, 3 (paski: wzorzec stylu), 4.1a, 4.2, 6, 8, 9, 12 |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/D_proba_E3.md` | wybór odmiany A, sekcja 6 (budżet kafli) i sposób prowadzenia próby |
| `core/panel/{slurps.mjs,stageart.mjs,signpost.mjs,agentfigure.mjs,objectrow.mjs,drawntext.mjs,drawnbutton.mjs,pathrule.mjs}` | gotowe rysunki, z których składasz pierwszy wzór |
| `panel/hooks/pane-now.tsx`, `pane-costs.tsx`, `pane-docs.tsx`, `pane-parts.tsx` | jakie dane ma dziś każda z trzech zakładek i jak stoi pas z E4 |
| `docs/zasoby/PANEL_RELAI/GRAFIKI/` i `docs/zasoby/PANEL_RELAI/narzedzia/README.md` | arkusze, droga od arkusza do kształtów, zrzuty okna |
| `docs/LEKCJE.md` | pełne brzmienie zasad 4, 5, 13 i 15 oraz L-0395, L-0397, L-0398, L-0400, L-0401, L-0402 |
| `docs/PULAPKI.md` | P-018, P-023, P-041, P-042, P-043, P-044, P-064, P-085, P-086, P-089, P-091, P-092, P-093 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Styl trzech pasków obejmuje cały RelAI, strona i film na końcu (D-97, D-98).
- Scena to niski obraz u góry zakładki, pod nim kafle odmiany A i listy. Jedna mapa wyprawy i stół z przedmiotami
  odrzucone (Łukasz, 2026-12-23).
- Wszędzie Nunito. Kalam i Hanken Grotesk znikają (Łukasz, 2026-12-23).
- Ruch tylko wtedy, gdy coś się dzieje; „ogranicz ruch” wyłącza go w całości.
- Rysuje Codeks, `gpt-6.2-sol`, jeden arkusz w jednym zleceniu, a każde zlecenie zapowiadasz i czekasz na „tak”.
- Długie teksty, listy i podgląd dokumentu zostają zwykłym tekstem aplikacji.
- Trzy paski są przyjęte. Nie przerysowujesz ich.
- Odrzucone na stałe: konsola monospace, panel administracyjny, blueprint, plakat brutalistyczno-szwajcarski.
- **Granica:** pozostałe sceny, 16 ikon, nagłówki i wspólny kod to E2. Zakładki w wydanym panelu buduje E5 i E6 planu
  USPRAWNIENIA_PANELU. W tym etapie nic nie trafia do `panel/`, `core/` ani do wydania.

## Stan wyjściowy (co realnie zastajesz)

> Uzgodniony z repo 2026-12-23, przy zamknięciu E4 panelu.

Wydane: `relai` 3.13.1, `relai-panel` 0.26.1. E4 panelu jest w repo, ale niewydany: zainstalowany panel wygląda inaczej niż
kod, z którego składasz wzór. Testy panelu 427 z 427 na 2.1.355 i 422 z 427 na 2.1.295 (pięć znanych porażek: trzy
„the band order”, „the desktop: every stage a tile…”, „no raw color on a Box or a Text…”).

```
panel/hooks/register.tsx                 # 787 linii: hooki, stan, składanie panelu; jedyny plik z `$`
panel/hooks/host.ts                      # `Host`: wszystko, o co wolno prosić silnik z innych plików
panel/hooks/pane-strip.tsx               # pas pod zakładkami: pytanie, praca, wynik; scena staje pod nim
panel/hooks/pane-frame.tsx, pane-acts.ts # rama panelu i kliknięcia
panel/hooks/since.ts                     # tabela wersji silnika i `drawnFor`; nowsza cecha tylko przez nią (P-091)
panel/hooks/collector.ts, costs-watch.ts, docs-shelf.ts, files.ts, limits.ts, session-focus.ts, stage-session.ts, once.ts
core/panel/slurps.mjs, slurpart.mjs      # stoper, fiolki, słój, budzik, moneta, but, robot
core/panel/stageart.mjs                  # szlak etapów: droga, mostki, drzewa, pinezka, flaga
core/panel/signpost.mjs                  # drogowskaz projektu i gałęzi
core/panel/agentart.mjs, agentfigure.mjs # postacie agentów i ich ruch
core/panel/letters.mjs, drawntext.mjs    # Nunito jako kształty, pomiar szerokości napisu
core/panel/drawnbutton.mjs, pathrule.mjs # przycisk „Znaczek”, cienka kreska
docs/zasoby/PANEL_RELAI/GRAFIKI/         # trzy arkusze webp, wektor.mjs, zapisz-art.mjs, litery.py, pismo
.claude/relai/work/USPRAWNIENIA_PANELU/cli-2.1.295/   # stare CLI do testów zgodności
```

Granice rysowania w aplikacji: 131 072 znaki na jeden `Svg` (P-089), waga drzewa 1 200, 280 tys. znaków na zakładkę,
wysokość rysunku do 4 096 px. Panel Łukasza ma zwykle 46–67 kolumn, a bywa szeroki na 31.

**Czego jeszcze nie ma (zakres tego etapu):** żadnej sceny, rysunków regału i dokumentów, limitu wysokości sceny ani
próbnego moda.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 4, 5, 13, 15.
**Ryzyka etapu:** NW1 i UP1 (tabela w dzienniku); R1, R2, R5, R6 i R7 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/NOWY_WYGLAD/E1/`.** Wszystko tymczasowe — skrypty pomiarowe, zrzuty,
> arkusze robocze, wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi leżeć **poza** projektem (`%TEMP%`,
> katalog domowy, `~/.claude/dev-mods/`), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od `relai-`.

1. **Szkic treści scen** — `E1/sceny.md`: dla „Teraz”, „Koszty” i „Dokumenty” wypisz, jakie dane pokazuje obraz, co się
   rusza i kiedy, co znika najpierw przy zwężaniu, co widać bez danych. Dane bierzesz z tego, co zakładka ma dziś.
2. **Pierwsza wersja z gotowych rysunków** — próbny mod `relai-wzor-sceny` w folderze modów próbnych tej sesji (skill
   `plugin-authoring`): własny panel z trzema zakładkami, scena u góry, pod nią kafle i listy na prawdziwych danych projektu.
   Najpierw wersja cichsza (L-0400).
3. **Brakujące rysunki** — jeden arkusz z Codeksa (regał, zwoje dokumentów, tło sceny), po „tak” Łukasza. Arkusz jako
   webp do `docs/zasoby/PANEL_RELAI/GRAFIKI/`, kształty przez `wektor.mjs`.
4. **Wysokość i zwężanie** — zmierz przy 31, 46, 54, 60, 67 i 94 kolumnach: wysokość sceny, próg jednego obiektu i próg
   zniknięcia. Kryterium: przy 31 kolumnach pytanie i pierwszy przycisk widać bez przewijania.
5. **Waga** — policz znaki i elementy każdej sceny na najgorszych danych (plan z 16 etapami, 12 agentów, 40 zmienionych
   plików).
6. **Rundy z Łukaszem** — każda prośba mówi, co otworzyć, co kliknąć i gdzie patrzeć. Uwagi zapisujesz dosłownie.
7. **Zapis wyboru** — `docs/plany/NOWY_WYGLAD/WZOR/` (kod wzoru, zrzuty ciemny i jasny) oraz
   `docs/plany/NOWY_WYGLAD/WZOR.md`: wybór, uwagi, wysokości i progi, wagi, materiał dla E2 oraz dla E5 i E6 panelu.

Rzecz potrzebna spoza listy → sygnał odchylenia: odnoga, aneks albo „świadomie odłożone”. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_1.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Model sesji ma klasę `strong` albo wyższą, a E4 planu USPRAWNIENIA_PANELU jest `ZREALIZOWANY`.
- [ ] Trzy sceny pokazują prawdziwe dane projektu: zmiana danych (inny etap, inny koszt, nowy zmieniony plik) zmienia
      obraz. Dowód: para zrzutów albo para rysunków na każdą scenę.
- [ ] Pomiar w aplikacji przy sześciu szerokościach z punktu 4: 0 usterek układu, a przy 31 kolumnach pytanie i pierwszy
      przycisk bez przewijania.
- [ ] Zrzuty w ciemnym i jasnym wyglądzie; kontrast napisów co najmniej 4,5 : 1.
- [ ] Waga każdej sceny na najgorszych danych poniżej granic ze „Stanu wyjściowego”, liczby w `WZOR.md`.
- [ ] Ruch: scena bez pracującego agenta i bez etapu w toku stoi; przy „ogranicz ruch” stoi zawsze.
- [ ] Terminal i 2.1.295: wzór ma wersję tekstową z tymi samymi danymi albo `WZOR.md` mówi, jak ją zrobi E2.
- [ ] Próba na żywo w dwóch projektach: z planem i bez planu (L-0402). Łukasz wybiera; zdanie zapisane dosłownie.
- [ ] Dowód negatywny: `git diff --stat` nie pokazuje zmian w `panel/`, `progress/`, `cache-keeper/`, `mods/` ani `core/`.
- [ ] Mod próbny zdjęty po wyborze: lista pluginów taka jak przed etapem. Listę przed pracą zapisujesz do pliku.
- [ ] Podstawy bezpieczeństwa na zmianie: `git grep` po wzorcu klucza nic nie zwraca, nazwy plików i tytuły sesji trafiają
      do rysunku jako tekst. Zależności etap nie dodaje.
- [ ] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem.
- [ ] Testy przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Film i strona pominięte (D-97).
      Nowa porażka nie przechodzi.
- [ ] Katalog roboczy `.claude/relai/work/NOWY_WYGLAD/E1/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija — wtedy `find`/`du`)
      i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza katalogu wypisane z nazwy.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

1. `docs/plany/NOWY_WYGLAD/STATUS.md`: E1 → `ZREALIZOWANY <data>`, E2 → `GOTOWY DO STARTU`, linia w dzienniku wdrożenia;
   link do `PROMPT_ETAP_2.md` w kolumnie `Prompt` po kroku 5. Wzór odrzucony w całości → E2 nie rusza, pytasz Łukasza.
1a. Katalog roboczy `.claude/relai/work/NOWY_WYGLAD/E1/` — raport, „tak”, kasowanie; liczby przed i po do wpisu
   z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md`: wpis (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez
   człowieka), podpis `Autor: RelAI (<model>) + Lukasz`; przegląd ryzyk NW1 i UP1; lekcje do `docs/LEKCJE.md`,
   zachowanie silnika do `docs/PULAPKI.md`.
3. Bramki manualne w `STATUS.md`: rozstrzygnięte zamykasz, nowe pozycje „Do zrobienia przez człowieka” dopisujesz.
4. `docs/STATE.md` i `docs/zasoby/PANEL_RELAI/DESIGN.md` (nowa sekcja o scenie, z progami z `WZOR.md`), wiersz w
   `docs/ARTEFAKTY.md`.
5. **Wygeneruj `PROMPT_ETAP_2.md`** wg `.claude/relai/templates/SPEC_PROMPT_ETAPU.md`: z `PLAN.html` (wiersz E2),
   `WZOR.md` i realnego stanu po tym etapie. Do E2 należy też nieużywany parametr strzałki w `slurp()`.
6. Commit — propozycja, conventional po angielsku.
