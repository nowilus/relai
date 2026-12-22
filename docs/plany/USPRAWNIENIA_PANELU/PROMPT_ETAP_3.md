# PROMPT_ETAP_3 — Próba na żywo i wzór: karta, która zostaje po „Tak”, granice panelu i dwie odmiany do wyboru

Plan: USPRAWNIENIA_PANELU • Etap: **E3 z E7** • Wygenerowano: 2026-12-22 (autor: Opus 5.6, w rytuale „Na koniec” E2) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (przyczyny usterki nie znamy, a testy jej nie pokazują; wzór wymaga decyzji o układzie).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/DZIENNIK.md` | wyłącznie wpis „USPRAWNIENIA_PANELU E2”: wynik sprawdzenia na żywo i uwagi Łukasza |
| `docs/plany/USPRAWNIENIA_PANELU/PLAN.html` | sekcje 5, 6 (wiersz E3), 7 (R4, R6, R7), 8 i 10 (Aneks A). Pierwsze linie to osadzone fonty: szukaj `id="s5"` i czytaj zakresami |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/B_ux.md` | B3 (nr 1, 2, 3, 14, 15), B4 (pomysły na układ), B5 (lista rzeczy do sprawdzenia na ekranie) |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/A_mozliwosci.md` | A1a i A1b: od której wersji działa kafel-przycisk, rozmiary tekstu, `$.ui.scroll`, `$.ui.toast` |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | zasady wyglądu panelu; zrzuty dzisiejszego stanu w `zrzuty/` obok |
| `panel/hooks/register.tsx` | `offer`, `decide`, `openSession`, `launch`, rysowanie panelu i paska (`confirm`) |
| `panel/hooks/{card-answer.ts,pane-parts.tsx,band.tsx,launch.ts}` | odpowiedź na kartę, rysunek karty i linii wyniku, pasek, start sesji |
| `docs/LEKCJE.md` | pełne brzmienie zasad 3, 4, 13 i 15 oraz L-0389, L-0394 i L-0395 |
| `docs/PULAPKI.md` | P-018, P-023, P-041, P-043, P-044, P-050, P-057, P-082, P-083, P-084 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Wariant A: przebudowa z zakładką „Teraz”. Łukasz potwierdził kierunek po sprawdzeniu wydania 1: dzisiejszy panel
  jest dla niego „zupełnie nieużywalny”.
- Etap zaczyna się od usterki karty (Aneks A, „Tak, do E3”, 2026-12-22). Najpierw przyczyna, potem poprawka: bez
  odtworzenia nie zmieniasz kodu na próbę (`debugging.md` skilla `relai-core`).
- Stały pas pod zakładkami jest jedynym miejscem na kartę, „Wczytuję…” i wynik (sekcja 5).
- Panel działa na Claude Code od 2.1.295. Nowszy element wchodzi wyłącznie z rysunkiem zapasowym, a `$` nie idzie do
  funkcji z innego pliku.
- Kliknięcie ma być bezpieczne: „Tak” wykonuje akcję raz. To działa i ma zostać.
- Dwie odmiany wzoru, nie więcej. Obie odrzucone: komendy zostają w wierszach, a plan dostaje aneks (R4).
- Desktop jest ważny, terminal ma pokazać te same informacje jako tekst. Ustawienia i akcje mają przyciski.
- **Granica:** wzór nie jest kodem produkcyjnym. Stały pas, tabela wersji i podział `register.tsx` to E4; zakładka
  „Teraz” i kafle E5; pozostałe zakładki E6; angielski E7. Wydania w tym etapie nie ma.

## Stan wyjściowy (co realnie zastajesz po E2)

RelAI 3.12.1 i `relai-panel` 0.25.1 są wydane i zainstalowane (2026-12-22, commit `fdecf60`). Testy panelu: 313 z 313
na 2.1.353; na 2.1.295 311 z 313, dwie porażki zastane („no raw color on a Box or a Text…”, „a RelAI bar beneath:
a rule between them…”).

**Usterka, od której zaczynasz (UP3).** Łukasz po restarcie aplikacji i `/reload-plugins` otworzył `/relai-panel`,
wybrał start etapu E2 (`W TOKU`, więc karta miała ostrzeżenie) i kliknął „Tak”:

- FAKT: log aplikacji `main.log` ma o 20:59:05 jedno „side session (fresh)”, bez kolejnych. Plik zgody powstał w tej
  samej sekundzie, z identyfikatorem jednej karty.
- FAKT (relacja Łukasza): karta została otwarta, kolejne „Tak” i „Nie” nic nie zmieniały, a pasek po kilku minutach
  nadal pokazywał „Zobacz” i „Nie”. Komunikatu z ✓ nie zauważył.
- FAKT: w `plugin test` ten sam przebieg (panel i pasek naraz, `start_session`, etap `W TOKU`) zdejmuje kartę
  w obu miejscach i pokazuje ✓. Linia wyniku stoi na samym dole panelu i znika najpóźniej po 10 s.
- FAKT: w `claude.ai-web.log` nie ma o tej porze „ui_press not handled”. O 20:58:44 jest za to ostrzeżenie „showing an
  Svg's alt text instead of its drawing”, możliwy trop rozjechanego układu.
- NIE WIADOMO: czy karta stała w `$.state`, czy tylko na nieodświeżonym rysunku. Łukasz nie sprawdził, czy znika po
  ponownym otwarciu panelu.

**Uwagi Łukasza do panelu:** po „Tak” brak przejścia i potwierdzenia; nowa sesja pojawiła się jako „podsekcja” i nikt
o tym nie powiedział; nie wiadomo, co robią „Zobacz” i „Nie”; przyciski nie prowadzą tam, gdzie by chciał; układ
wygląda na rozjechany, wszystko źle się czyta.

```
panel/hooks/register.tsx        # 1407 linii: stan, kolektor, akcje, rysowanie panelu i paska
panel/hooks/card-answer.ts      # claim → refusal → runSteps → komunikat
panel/hooks/pane-parts.tsx      # confirmCard, sentLine, zakładki, przyciski
panel/hooks/band.tsx            # wiersz karty na pasku: „Zobacz”/„Tak” i „Nie”
panel/hooks/clicks.test.ts      # 49 testów kliknięć; `world`, `leftBehind`
panel/hooks/decisions.test.ts   # testy N1–N3 startu w nowej sesji, atrapa `start_session`
.claude/relai/work/USPRAWNIENIA_PANELU/cli-2.1.295/   # stare CLI, 248 MB, zostaje do końca planu
```

**Czego jeszcze nie ma (zakres tego etapu):** przyczyny usterki karty i jej poprawki; pomiaru granic panelu na żywo;
wzoru „Teraz” i „Komend” w dwóch odmianach; wyboru Łukasza.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 13, 15.
**Ryzyka etapu:** UP1, UP3 i C1 (wiersze w tabeli skrótu startu); R4, R6 i R7 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/USPRAWNIENIA_PANELU/E3/`.** Wszystko tymczasowe — mod próbny,
> wzór, zrzuty, wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi leżeć **poza** projektem (`%TEMP%`,
> katalog domowy, wpis w ustawieniach pluginów), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz
> od `relai-`. Folder piętro wyżej (CLI 2.1.295) zostaje do końca planu.

1. **Karta, która zostaje po „Tak”** (Aneks A, UP3) — `panel/hooks/register.tsx`, `card-answer.ts`.
   a. Odtwórz na żywo z Łukaszem, na zainstalowanym panelu: karta, „Tak”, potem zamknięcie i ponowne otwarcie panelu.
      Karta znika po otwarciu → rysunek się nie odświeżył; stoi dalej → trzyma ją `$.state`.
   b. Hipotezy sprawdzasz po jednej, sondą, która zapisuje wartość `confirm` i chwile rysowania do pliku w katalogu
      roboczym: nieodświeżony rysunek po zapisie stanu; zapis `null` cofnięty przy niezgodnej wersji (P-083); wpływ
      `/reload-plugins`; wpływ `start_session` wołanego z kliknięcia. Po trzech odrzuconych → raport i pytanie.
   c. Najmniejsza poprawka i test, który bez niej pada. Gdy silnik testowy nie umie tego pokazać, mówisz to wprost,
      a dowodem jest ta sama próba na żywo. Poprawka wychodzi z wydaniem 2 albo wcześniej, jeśli Łukasz tak zdecyduje.
2. **Mod próbny** — `.claude/relai/work/USPRAWNIENIA_PANELU/E3/mod/`: mierzy na żywo i zapisuje liczby:
   a. ile elementów zniesie panel (dziś 1200 w kodzie, dokumentacja mówi 20 000; `Komendy` mają 615) (R6);
   b. czy `Button` z `Box` i `Svg` w środku działa jako klikalny kafel, także `hover` i dymek;
   c. czy `$.ui.scroll` przewija do pasa i czy klik sam powoduje przeskok listy (R7);
   d. rozmiary i grubości tekstu, równe kolumny liczb, w jasnym i ciemnym wyglądzie;
   e. czy wynik przy pasku (`$.ui.toast` z `place: 'bar'`) widać przy zamkniętym i przewiniętym panelu;
   f. czy z panelu da się przenieść człowieka do nowej sesji albo pokazać do niej link; jeśli nie, jakim zdaniem
      powiedzieć, gdzie ona jest (P-084).
   Każda rzecz dostaje najniższą wersję, na której działa (plik typów i CLI 2.1.295), jako materiał do tabeli wersji E4.
3. **Wzór** — w tym samym modzie: „Teraz” i „Komendy” ze stałym pasem, w dwóch odmianach z przełącznikiem, na
   przykładowych danych. Każda odmiana pokazuje cały przebieg: klik → karta w pasie → „Wczytuję…” → wynik ze zdaniem,
   co się stało i co dalej. Przyciski mówią, dokąd prowadzą. Szerokość normalna i 31 kolumn, jasny i ciemny wygląd.
   Przed pokazaniem układ liczy silnik albo test, nie oko: nic nie wystaje, nie nachodzi i nie łamie się w środku słowa.
4. **⚑ Bramka: wybór Łukasza.** Ok. 15 minut klikania w prawdziwym panelu. Prośba mówi, co kliknąć, gdzie patrzeć i jak
   długo to widać (L-0395). Wybór i uwagi zapisujesz dosłownie. Obie odrzucone → aneks według R4.
5. **Zapis wyniku** — `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/D_proba_E3.md`: tabela pomiarów z wersjami, wybrana
   odmiana ze zrzutami i uzasadnieniem, uwagi Łukasza, materiał dla E4 (pas, tabela wersji) i E5 (budżet kafli).

Rzecz potrzebna spoza listy → sygnał odchylenia: odnoga, aneks albo „świadomie odłożone”. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_3.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji ma klasę `strong` albo wyższą; `git status --short` przed pracą pokazuje najwyżej
      `.claude/launch.json` albo niezacommitowane zamknięcie E2 (inaczej zatrzymaj się i zapytaj).
- [ ] Usterka karty: wpis podaje przyczynę z dowodem z żywej aplikacji (zapis sondy), nie z czytania kodu.
- [x] Po poprawce ta sama próba na żywo: „Tak” zdejmuje kartę z panelu i z paska, a otwiera się jedna sesja. Potwierdza
      Łukasz na modzie uruchomionym z katalogu roboczego, nie na wydanym.
- [x] Test usterki pada na kodzie z tagu `relai-panel-v0.25.1` albo wpis mówi wprost, czego silnik testowy nie pokazuje.
- [x] Pomiary a–f mają liczbę albo odpowiedź tak/nie, wersję aplikacji i zrzut lub zapis; „z dokumentacji” nie wystarcza.
- [x] Obie odmiany rysują się w jasnym i ciemnym wyglądzie, w szerokości normalnej i przy 31 kolumnach; kontrola układu
      nie zgłasza elementu poza ramką ani dwóch na sobie.
- [x] Wybór Łukasza zapisany dosłownie w `D_proba_E3.md`, z datą.
- [x] Testy: sekcje wskazane przez `test-scope.js plan` („Mod panel”, a przy zmianie rdzenia „Panel rdzenia” i mody z jego
      kopią); zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`. `plugin test panel` na 2.1.295
      bez porażek poza dwiema zastanymi. Sam wzór w katalogu roboczym testów projektu nie wymaga.
- [x] Mod próbny odinstalowany: lista pluginów i ustawienia przed i po takie same.
- [x] Podstawy bezpieczeństwa na zmianie: sonda nie zapisuje poza katalogiem roboczym i nie wysyła nic do sieci;
      `git grep` po wzorcu klucza nic nie zwraca. Zależności etap nie dodaje.
- [x] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`.
      Film pominięty za zgodą Łukasza z 2026-12-22 (BZ1). Nowa porażka nie przechodzi.
- [x] Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E3/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija — wtedy `find`/`du`)
      i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza katalogu wypisane z nazwy.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

1. `docs/plany/USPRAWNIENIA_PANELU/STATUS.md`: E3 → `ZREALIZOWANY <data>`, E4 → `GOTOWY DO STARTU`, linia w dzienniku
   wdrożenia; link do `PROMPT_ETAP_4.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E3/` — raport, „tak”, kasowanie; liczby przed i po do wpisu
   z kroku 2, artefakty spoza katalogu z nazwy. Wzór, którego potrzebuje E4, najpierw trafia do `ROZPOZNANIE/`.
2. `docs/DZIENNIK.md`: wpis (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez
   człowieka), podpis `Autor: RelAI (<model>) + Lukasz`; przegląd ryzyk UP1, UP3 i C1; lekcje do `docs/LEKCJE.md`,
   zachowanie silnika do `docs/PULAPKI.md` (także rozstrzygnięcie przyczyny w P-084).
3. Bramki manualne: „Sprawdzenie panelu na żywo” i „Wybór odmiany wzoru” w `STATUS.md` → rozstrzygnięte; nowe pozycje
   „Do zrobienia przez człowieka” dopisane.
4. `docs/STATE.md` i pozostałe dokumenty, których dotknął etap (`docs/zasoby/PANEL_RELAI/DESIGN.md`, gdy wybór zmienia
   zasady wyglądu).
5. **Wygeneruj `PROMPT_ETAP_4.md`** wg `.claude/relai/templates/SPEC_PROMPT_ETAPU.md`: z `PLAN.html` (sekcja 5, wiersz E4
   listy znalezisk; sekcja 6; ryzyka R1, R5 i R9), `D_proba_E3.md`, realnego stanu po tym etapie i jego lekcji.
6. Commit — propozycja, conventional po angielsku.
