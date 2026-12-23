# PROMPT_ETAP_4 — Rama panelu: jedno miejsce na pytanie i wynik, tabela wersji, podział głównego pliku

Plan: USPRAWNIENIA_PANELU • Etap: **E4 z E8, po E8** (Aneks B) • Wygenerowano: 2026-12-22 (autor: Opus 5.6, w rytuale „Na koniec” E3; poprawiony tego dnia po Aneksie B, stan wyjściowy uzgodniony z repo 2026-12-23, przy zamknięciu E8) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (podział pliku 1550 linii bez zmiany zachowania i zgodność z dwiema wersjami silnika).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/D_proba_E3.md` | całość: wybór i uwagi Łukasza, pomiary, materiał dla E4 (sekcja 5), usterka UP3 (sekcja 2) |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/D_wzor/view.tsx` | `strip()`: stany pasa i słowa; `odmiana-A.png` obok pokazuje, jak to wygląda |
| `docs/DZIENNIK.md` | wyłącznie wpisy „USPRAWNIENIA_PANELU E3” i „USPRAWNIENIA_PANELU E8” |
| `docs/plany/USPRAWNIENIA_PANELU/PLAN.html` | sekcje 5, 6 (wiersz E4), 7 (R1, R5, R9). Pierwsze linie to osadzone fonty: szukaj `id="s5"` i czytaj zakresami |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/B_ux.md` | B3, numery 1, 2, 3, 9, 11, 15, 18, 20, 23 |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | 3 (paski po E8), 4.1a (nowy układ), 5, 7, 9, 12 |
| `panel/hooks/register.tsx` | całość, zakresami: to plik do podziału |
| `panel/hooks/{card-answer.ts,pane-parts.tsx,launch.ts,pane-help.tsx}` | odpowiedź na kartę, rysunek karty i linii wyniku, start sesji, „Formularz” w Pomocy |
| `panel/hooks/{plan-bar.tsx,bar-draw.tsx,band.tsx,next-step.ts,bar-acts.ts,beside.ts}` | pasek planu po E8: rysunek, napisy i przyciski, wersja tekstowa, następny krok, akcje, otwieranie obok i porównanie wersji (`isAtLeast`) |
| `docs/LEKCJE.md` | pełne brzmienie zasad 3, 4, 5, 13 i 15 oraz L-0394, L-0395, L-0397, L-0398, L-0400, L-0401 |
| `docs/PULAPKI.md` | P-017, P-018, P-023, P-041, P-043, P-044, P-068, P-083, P-084, P-085, P-086, P-087, P-088, P-089, P-090 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Układ: odmiana A „kafle z opisem” (Łukasz, 2026-12-22). W E4 powstaje rama, kafle są w E5.
- Pas pod zakładkami jest jedynym miejscem na pytanie, „Pracuję nad tym” i wynik. Dzisiejszą linię na dole Łukasz
  odrzucił: „gdybym nie wiedział, że tam się ma coś pojawić, to bym tam nigdy nie zajrzał”.
- Pasa nie da się przykleić (własne przewijanie `Box` działa tylko w terminalu). Panel przewija się do początku.
- Nową sesję pokazuje „Otwórz obok” (`open_session_in`, `target: 'split'`). Bez linku `claude://` i bez „w nowym oknie”.
- Panel działa na Claude Code od 2.1.295. Nowszy element wchodzi wyłącznie z rysunkiem zapasowym, a `$` nie idzie do
  funkcji z innego pliku: aplikacja sprzed 2.1.299 nie załadowałaby panelu.
- „Tak” wykonuje akcję raz, a klik na nieaktualnej karcie nie jest niemy (E3). Oba zachowania zostają.
- Pasek nad promptem: karta z ostrzeżeniem ma „Zobacz” zamiast „Tak”.
- Wygląd trzech pasków i cienka kreska między nimi są przyjęte (Łukasz, 2026-12-23). E4 ich nie przerysowuje.
- Styl pasków obejmie cały RelAI osobną przebudową; o jej zakresie decyduje Łukasz przed startem E4 (bramka w `STATUS.md`).
  Strona i film czekają do jej końca (D-97).
- **Granica:** zakładka „Teraz” i kafle Komend to E5; Koszty, Dokumenty, Mapa, Pomoc i wydanie 2 to E6; angielski E7.
  Wydania w tym etapie nie ma.

## Stan wyjściowy (co realnie zastajesz po E8)

Wydane i zainstalowane: wersje z wydania E8 (numery w `docs/STATE.md`). Testy panelu na 2.1.355: 397 z 397. Na 2.1.295
392 z 397: pięć porażek to testy rzeczy, których tamten silnik nie zna (trzy o kolejności i kresce z `AbovePromptList`,
jedna o szlaku z rysunkiem w `Button`, jedna zastana „no raw color on a Box or a Text…”).

**Punkt przejęty z E8:** przycisk „Zaczynamy” na pasku planu nie był klikany w wydanej wersji. Start tego etapu jest jego
próbą: zapisz we wpisie, czy etap ruszył z przycisku i czy zgoda padła raz, i zamknij bramkę w `STATUS.md`.

```
panel/hooks/register.tsx        # 1550 linii: stan, kolektor, akcje, rysowanie panelu i paska
panel/hooks/card-answer.ts      # claim, claimPress → refusal → runSteps → komunikat
panel/hooks/pane-parts.tsx      # confirmCard, sentLine, zakładki, przyciski, DRAW_LIMIT 1200, DRAW_CHARS 280000
panel/hooks/plan-bar.tsx        # rysowany pasek planu (aplikacja); plan-road.ts liczy układ i szlak
panel/hooks/bar-draw.tsx        # napisy i przyciski „Znaczek”; holdsDrawing. Trzy równe kopie w trzech modach
panel/hooks/bar-card.tsx        # wersja tekstowa paska, kolejność pasków i kreska między nimi (stackBars). Trzy kopie
panel/hooks/band.tsx            # pasek tekstowy: terminal, VS Code, telefon, starsza aplikacja
panel/hooks/next-step.ts, bar-acts.ts, beside.ts, repo-state.ts   # następny krok, jego akcje, sesja obok, git
panel/hooks/launch.ts           # startSessionArgs z modelem i effort, openedWords, link zapasowy
panel/hooks/clicks.test.ts      # testy kliknięć; `world`, `leftBehind`, `hold`
.claude/relai/work/USPRAWNIENIA_PANELU/cli-2.1.295/   # stare CLI, 248 MB, zostaje do końca planu
docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/D_wzor/    # wzór, naglowki.py, uklad.ps1 i pomiar.ps1
```

Dziś karta stoi na górze kartki (`top` w rysowaniu panelu), a wynik (`sentLine`) pod nią, na samym dole, i znika po
`SENT_MS` = 10 s. W Komendach z otwartym formularzem wynik rysuje szuflada (`isSentInDrawer`).

**Czego jeszcze nie ma (zakres tego etapu):** pasa, tabeli wersji, podziału `register.tsx`, jednego słownictwa,
przycisku „Panel” na pasku planu.

**Rozstrzygnięte Aneksem B (2026-12-22):** nagłówki Kalam, których aplikacja nie rysuje (P-086), naprawia ten etap
(punkt 9 zakresu). Pytania na starcie nie ma. E8 dowiózł otwieranie sesji obok i wybór modelu; sprawdź w kodzie, zanim
zaczniesz punkt 3 (`launch` w `register.tsx`, `beside.ts`).

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 5, 13, 15.
**Ryzyka etapu:** UP1, UP3 i C1 (tabela w dzienniku); R1, R5 i R9 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy etapu:** `.claude/relai/work/USPRAWNIENIA_PANELU/E4/`. Wszystko, co nie jest rezultatem — sondy,
> zrzuty, wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi leżeć **poza** projektem (`%TEMP%`, katalog
> domowy, `~/.claude/dev-mods/`), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od `relai-`.
> Folder piętro wyżej (CLI 2.1.295) zostaje do końca planu.

1. **Podział `panel/hooks/register.tsx`** (R9) — najpierw, jako osobny commit bez zmiany zachowania. Czyste obliczenia
   i rysowanie idą do plików w `panel/hooks/`; wszystko, co używa `$`, zostaje w `register.tsx` jako domknięcia. Pliki
   mają do 800 linii, a gdy reguła `$` na to nie pozwala, mówisz to wprost z liczbą linii. Testy bez zmian treści.
2. **Tabela wersji** (R1, UP1) — jeden plik w `panel/hooks/`: od której wersji działa `Text size/weight/tabular`
   (2.1.299), `maxLines` (2.1.326), `Button` z `Box` (2.1.337), `$.ui.toast` z `place` (2.1.333). E8 ma już
   `isAtLeast` i `SINCE_CONSENT` w `beside.ts` oraz `holdsDrawing` w `bar-draw.tsx`: tabela je zbiera. Wersję czytasz z silnika, nieznana znaczy najstarsza. Rysunek odrzucony mimo tabeli → drugi rysunek bez nowości.
3. **Pas** (U1, U2, U9, U18) — `register.tsx`, `pane-parts.tsx`, `card-answer.ts`:
   a. stany: pusty, pytanie, „Pracuję nad tym”, wynik, niepowodzenie; na każdej zakładce w tym samym miejscu;
   b. wynik i niepowodzenie zostają do „Schowaj” albo następnej akcji; treść mówi, co się stało, gdzie i co dalej;
   c. karta, praca i wynik przewijają panel do początku; `sentLine` na dole i `isSentInDrawer` znikają;
   d. po „Tak” na nową sesję: zdanie, gdzie ona jest i że zapyta jeszcze raz (P-084), oraz „Otwórz obok”, gdy aplikacja
      ma to narzędzie. Start, identyfikator sesji i otwarcie obok bierzesz z kodu E8, bez drugiej wersji;
   e. model planu przekazuje już start z E8; pas pokazuje ostrzeżenie tylko wtedy, gdy sesja wołająca ma słabszą klasę;
   f. podwójny klik w „Wyślij do czatu” i we frazę wysyła raz (odłożone z E1).
4. **Formularz z Pomocy** (U3) — „Formularz” otwiera formularz widoczny od razu, nad listą komend.
5. **Słownictwo** (U15, U20) — „Rozwiń/Zwiń” dla sekcji, „Otwórz/Zamknij” dla rzeczy, jeden zapis statusu etapu, jedno
   słowo na sesję, we wszystkich plikach `pane-*.tsx`, `band.tsx` i `plan-bar.tsx`.
6. **Przycisk „Panel” na pasku planu** (U11) — `plan-bar.tsx` (przycisk „Znaczek”, jak „Panel” na pasku agentów) i `band.tsx`; opis komendy `/relai-panel` wymienia wszystkie zakładki.
7. **Klawisze** (U23) — najpierw sonda, czy desktop je honoruje. Nie → wpis „świadomie odłożone”, bez kodu.
8. **Zapisane wartości** (R5) — wartość `$.state`, która zmienia kształt, dostaje znacznik `shape`; test startuje ze
   stanem z 0.25.1 i z wersji wydanej w E8, także z wynikiem i kartą zostawionymi w sesji.
9. **Nagłówki Kalam** (P-086, Aneks B) — `core/tools/panel-headings.py` i pliki, które generuje (`core/panel/heading-art.mjs`,
   `headings-mods.mjs`, `headings-progress.mjs`), oraz ich kopie w modach: aplikacja nie rysuje kroju osadzonego w `Svg`,
   więc litery idą jako ścieżki. Wzór: `ROZPOZNANIE/D_wzor/naglowki.py`. `core/panel/charts.mjs` też ma `font-face`: sprawdź.

Rzecz potrzebna spoza listy → sygnał odchylenia: odnoga, aneks albo „świadomie odłożone”. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_4.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Model sesji ma klasę `strong` albo wyższą; `git status --short` przed pracą pokazuje najwyżej
      `.claude/launch.json` albo niezacommitowane zamknięcie E8 (inaczej zatrzymaj się i zapytaj).
- [ ] Podział: osobny commit; `git diff` testów w nim pusty, 397 z 397 na bieżącej wersji, a na 2.1.295 te same porażki co w stanie wyjściowym.
- [ ] Pas: test na każdej zakładce potwierdza, że karta, praca i wynik stoją pod zakładkami, a pod kartką nic się nie
      pojawia. Test pada na kodzie sprzed zmiany.
- [ ] Wynik nie znika sam: test po 60 s zegara nadal go widzi, a „Schowaj” go zdejmuje.
- [ ] Tabela wersji: testy obu rysunków; na 2.1.295 żadnych nowych porażek.
- [ ] Podwójny klik we frazę i w „Wyślij do czatu” wysyła raz; test pada bez poprawki.
- [ ] Próba na żywo na modzie z katalogu roboczego: Łukasz potwierdza, że widzi pytanie i wynik bez przewijania, „Otwórz
      obok” niczego nie zamyka, a przycisk „Panel” otwiera panel. Prośba mówi, co kliknąć i gdzie patrzeć (L-0395);
      warunki próby sprawdzasz sam (L-0397).
- [ ] Układ: `uklad.ps1` przy 31, 46, 54, 60 i 67 kolumnach zgłasza 0 usterek na pasie w każdym stanie; ciemny i jasny
      wygląd na zrzutach.
- [ ] Nagłówki: zrzut z aplikacji pokazuje tekst nagłówka w piśmie Kalam w panelu i w każdym modzie z jego kopią, w jasnym
      i ciemnym wyglądzie; test pilnuje, że w `Svg` nie ma `@font-face`.
- [ ] Testy: sekcje wskazane przez `test-scope.js plan` („Mod panel”, „Panel rdzenia”, przy zmianie generatora
      nagłówków także mody z jego kopią); zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`.
- [ ] Mody próbne zdjęte: lista pluginów i ustawienia takie jak przed etapem. Listę przed pracą zapisujesz do pliku.
- [ ] Podstawy bezpieczeństwa na zmianie: `git grep` po wzorcu klucza nic nie zwraca, teksty z plików projektu trafiają do
      rysunku jako tekst, a argumenty komend nie idą przez powłokę. Zależności etap nie dodaje.
- [ ] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem.
- [ ] Pełny zestaw jednostkowy raz, przed ostatnim commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku
      z `record`. Film pominięty za zgodą Łukasza z 2026-12-22 (BZ1). Nowa porażka nie przechodzi.
- [ ] Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E4/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija — wtedy `find`/`du`)
      i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza katalogu wypisane z nazwy.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

1. `docs/plany/USPRAWNIENIA_PANELU/STATUS.md`: E4 → `ZREALIZOWANY <data>`, E5 → `GOTOWY DO STARTU`, linia w dzienniku
   wdrożenia; link do `PROMPT_ETAP_5.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E4/` — raport, „tak”, kasowanie; liczby przed i po do wpisu
   z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md`: wpis (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez
   człowieka), podpis `Autor: RelAI (<model>) + Lukasz`; przegląd ryzyk UP1, UP3 i C1; lekcje do `docs/LEKCJE.md`,
   zachowanie silnika do `docs/PULAPKI.md`.
3. Bramki manualne w `STATUS.md`: rozstrzygnięte zamykasz, nowe pozycje „Do zrobienia przez człowieka” dopisujesz.
4. `docs/STATE.md` i pozostałe dokumenty, których dotknął etap (`docs/zasoby/PANEL_RELAI/DESIGN.md`: opis pasa z 4.1a
   uzgodniony z kodem).
5. **Wygeneruj `PROMPT_ETAP_5.md`** wg `.claude/relai/templates/SPEC_PROMPT_ETAPU.md`: z `PLAN.html` (wiersz E5 w sekcji
   5 i 6), `D_proba_E3.md` (sekcja 6, budżet kafli), realnego stanu po tym etapie i jego lekcji.
6. Commit — propozycja, conventional po angielsku.
