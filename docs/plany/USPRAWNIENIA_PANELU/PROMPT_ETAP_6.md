# PROMPT_ETAP_6 — Koszty z Oszczędnościami, Dokumenty, Mapa i Pomoc w stylu Szlaku

Plan: USPRAWNIENIA_PANELU • Etap: **E6 z E8** • Wygenerowano: 2026-12-24 (autor: Opus 5.6, w rytuale „Na koniec” etapu E5) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (nowy układ zakładek, twarde granice rysowania i zgodność ze starą wersją silnika).

Etap wykonują trzy sesje naraz, każda na własnej gałęzi: **część A** (Koszty), **część B** (Dokumenty), **część C** (Mapa i Pomoc).
Swoją część znasz z polecenia startowego. Domknięcie etapu (sekcja „Domknięcie”) robi sesja prowadząca po scaleniu.

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/USPRAWNIENIA_PANELU/WPIS_ETAP_5.md` | sekcje 3, 4, 5 i 9: lekcje z E5, układ zakładek i co zastajesz |
| `docs/plany/USPRAWNIENIA_PANELU/PLAN.html` | sekcje 5, 7, 8 i Aneksy D, E, F; pierwsze linie to osadzone pismo, więc szukaj `id="s5"` i czytaj zakresami |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | 4.1a, 4.1b, 5, 6, 8, 9, 12 |
| `docs/plany/NOWY_WYGLAD/WZOR.md` i `docs/plany/NOWY_WYGLAD/WZOR/kod/view.tsx` | uwagi Łukasza dosłownie; Twoje zakładki z przyjętego wzoru: dane, kolejność, słowa |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/B_ux.md` | znaleziska B3 swojej części (numery w zakresie) |
| `panel/hooks/{pane-now.tsx,pane-commands.tsx,pane-parts.tsx,pane-frame.tsx,trail-draw.tsx}` | gotowy wzór zakładki w Szlaku: `TabView`, `Parts.draw`, `Parts.act` |
| pliki zakładki swojej części i jej scena `core/panel/scene-*.mjs` | to, co zmieniasz |
| `docs/LEKCJE.md` | pełne brzmienie zasad 4, 5, 6, 13 i 15 oraz L-0406, L-0407, L-0415, L-0416 |
| `docs/PULAPKI.md` | P-024, P-064, P-089, P-091, P-092, P-094, P-098 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Wygląd to **Szlak**; sceny, ikony i części są przyjęte przez Łukasza („przyjmuje”, 2026-12-24). Nie rysujesz własnych.
- Kolejność zakładki: zakładki z ikoną, pas na pytanie i wynik, scena, karta tego, co trwa, kafle, listy.
- „Koszty” i „Oszczędności” to jedna zakładka „Koszty” z częściami „Wydane” i „Zaoszczędzone”, każda z własnym nagłówkiem.
  Dwóch miar nie sumujesz (R6 dawnego planu); zmierzone i szacowane zostają rozdzielone.
- Sekcja „Kontekst” w Kosztach **powstaje** (Łukasz, 2026-12-24: „Tak, dodaj”; D-100).
- „Zmienione / Wszystkie” w Dokumentach ma naprawdę filtrować (U8), domyślnie „Zmienione”, gdy jakieś są.
- Start etapu z Mapy idzie tą samą kartą „Tak / Nie” co z „Teraz”; drugiej drogi zapisu nie tworzysz.
- Łukasza nie ma przy komputerze (D-100). Nie pytasz go i nie czekasz: rozstrzygasz według planu, `DESIGN.md` i wzoru, a wybór
  z powodem wpisujesz do wpisu etapu. Sprawa spoza planu trafia do „Świadomie odłożone” z propozycją.
- **Granica:** wydania nie ma, angielskie napisy i odczyt angielskich dokumentów to E7, logo i README całego RelAI to NOWY_WYGLAD E5.

## Stan wyjściowy (co realnie zastajesz)

Wydane: `relai` 3.13.1, `relai-panel` 0.26.1. Na `main`, niewydane: E4 i E5 tego planu, E2–E4 planu NOWY_WYGLAD oraz poprawka
modelu etapu otwieranego obok (`3413aa3`). Liczby testów po scaleniu E5 są we wpisie dziennika E5.

```
panel/hooks/register.tsx                  # 798 linii przy limicie 800: nowe rzeczy w osobnych plikach
panel/hooks/pane-parts.tsx                # TABS, tabOf, TabView { scene, body }, Parts (draw, act, stripHead, px)
panel/hooks/pane-frame.tsx                # wholePane: scena rysowana na końcu z reszty budżetu; stara kartka dla zakładek bez sceny
panel/hooks/pane-{costs,savings}.tsx      # część A; dane: limits.ts, limit-ruler.ts, costs-watch.ts, data.ts
panel/hooks/pane-docs.tsx, docs-shelf.ts  # część B
panel/hooks/pane-{map,help}.tsx           # część C
core/panel/scene-{costs,docs,map,help}.mjs# sceny gotowe, żadna z czterech nie jest jeszcze wpięta
panel/hooks/{tabs-fixture,drawn-fixture,commands-fixture}.ts  # świat testowy i odczyt słów z rysunku
docs/plany/NOWY_WYGLAD/WZOR/narzedzia/    # podglad.mjs, drzewo-html.mjs, kontrast.mjs, foto.ps1, zamkniecie.mjs
```

**Czego jeszcze nie ma (zakres tego etapu):** scen i części Szlaku w Kosztach, Oszczędnościach, Dokumentach, Mapie i Pomocy;
połączenia Kosztów z Oszczędnościami; sekcji „Kontekst”; startu etapu z Mapy.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 4, 5, 6, 13, 15.
**Ryzyka etapu:** NW1, NW2, UP1 (tabela w dzienniku); R3, R4, R5 i R6 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/USPRAWNIENIA_PANELU/E6/`.** Każda część ma w nim swój podfolder (`A/`, `B/`,
> `C/`) w swoim folderze gałęzi. Wszystko tymczasowe — skrypty pomiarowe, zrzuty, wyjścia narzędzi — powstaje tam. Artefakt, który
> z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy), wpisujesz do wpisu **z nazwy**, zaczynając ją od `relai-`.

**Własność plików.** Zmieniasz pliki swojej części i jej testy. We wspólnych (`register.tsx`, `pane-parts.tsx`, `tab-data.ts`,
`types/index.d.ts`, `narrow.test.ts`, `pane-v2.test.ts`, `theme.test.ts`, `skin.test.ts`) ruszasz tylko linie swojej zakładki, a `register.tsx` nie może
urosnąć. W `core/panel/` dodajesz nowy plik albo eksport; istniejący zmieniasz tylko przy usterce i wypisujesz to we wpisie. Kopie robi
`node core/tools/sync-panel-core.js`. `trail-draw.tsx`, `bar-draw.tsx`, `drawn-fixture.ts` i `fmt.ts` mają kopie w innych modach: **nie zmieniasz
ich**; potrzebną zmianę wypisujesz we wpisie. Starej kartki (`sheet`) i `headingArt` nie usuwasz, zrobi to domknięcie.

**Część A — Koszty**

1. `sceneCosts` na górze: koszt sesji, limity, cache. Pod nią kafle i części „Wydane” oraz „Zaoszczędzone”, każda z nagłówkiem.
2. `TABS` traci „Oszczędności”; zakładek jest sześć, klawisze 1–6. Zapisana wartość `savings` otwiera „Koszty” na części „Zaoszczędzone”
   (sekcja 8 planu), także gdy ma obok zapisany filtr i rozwinięcia z 0.26.1.
3. Sekcja „Kontekst”: `$.session.usage({ breakdown: 'summary' })`, nigdy `full` (ten liczy przez API). Wiersze według `kind` i `id`, nigdy według
   `name`; polskie nazwy, udział w oknie, próg skracania rozmowy, trzy najcięższe pozycje w środku. Brak pola, stara wersja albo błąd → sekcji nie ma,
   zakładka działa. Odczyt tylko przy otwartej zakładce, raz na turę. Pamięcią cache zajmuje się `relai-cache-keeper`: nie dublujesz go.
   Wersję, od której to działa, ustalasz próbą i wpisujesz do `since.ts`.
4. U17: słowa zrozumiałe bez znajomości kodu; linia „Środowisko” znika, szczegóły w dymku. Podział na zmierzone i szacowane zostaje.
5. Kwoty i liczby muszą zostać te same co przed zmianą: test porównuje dane obu dawnych zakładek z nową na tych samych pomiarach.

**Część B — Dokumenty**

1. `sceneDocs` na górze, kafle zmienionych dokumentów, drzewo jako listy Szlaku.
2. U6: pod nazwą krótki folder, na tyle długi, żeby odróżnić powtórzone nazwy (dwa „STATUS.md”).
3. U7: dokument bez zmian otwiera się na treści; wybór ręczny dalej obowiązuje. Nowy plik spoza gita jest oznaczony jako nowy i pokazuje treść.
4. U8: „Zmienione / Wszystkie” filtruje listę; pusty filtr mówi jednym zdaniem, co zrobić.
5. Długa ścieżka w liście nie zachodzi na chorągiewkę przy małym udziale (odłożone z NOWY_WYGLAD E2). Gdy naprawa musi wejść do `trail.mjs` lub `trail-draw.tsx`,
   wypisujesz ją we wpisie i obchodzisz po stronie zakładki.

**Część C — Mapa i Pomoc**

1. `sceneMap` i lista etapów w Szlaku; „N z M zamkniętych” widać także przy 420–430 px albo mówi to nagłówek; odnoga ukrytego etapu ma znak albo słowo.
2. Start etapu z Mapy: przy etapie `GOTOWY DO STARTU` przycisk „Start etapu…”, przez tę samą kartę i te same sprawdzenia co na „Teraz”
   (etap zamknięty w międzyczasie, wybrana inna praca, drugi klik).
3. U21: po rozwinięciu planu jego nazwa, status, postęp i koszt nie stoją drugi raz.
4. Pomoc: `sceneHelp`, frazy, ściąga. U16: lista modów zwinięta i niepowtarzająca Komend; wyszukiwanie ją rozwija.
5. Test wagi mapy trwa dziś ok. 3 s przy limicie 5 s (pada przy obciążonym komputerze): podziel go na części poniżej 1 s każda, bez osłabienia.

**Wspólne dla każdej części**

- Zakładka oddaje `TabView`; stary układ tej zakładki znika z kodu razem z testami, które opisywały go wprost.
- Waga: zakładka ≤ 280 tys. znaków i ≤ 1 200, rysunek < 131 072 znaków. Test na najcięższych danych najpierw potwierdza, że program je widzi.
- Droga zapasowa (terminal, VS Code, telefon, 2.1.295): te same dane i akcje słowami. Test porównuje listę przycisków na trzech powierzchniach.
- Każda akcja i liczba, którą zakładka miała przed zmianą, jest osiągalna po zmianie; spis „przed → po” trafia do wpisu.
- Tester i recenzent: dwa osobne subagenty. Pierwszy pisze testy i podkłada defekty, drugi czyta diff tylko do odczytu. WYSOKIE i ŚREDNIE poprawiasz
  przed zamknięciem.

Rzecz potrzebna spoza listy → sygnał odchylenia: zapisujesz ją we wpisie jako „świadomie odłożone” z propozycją. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt, który przeszedł, odhaczasz (`- [ ]` → `- [x]`) w **swoim wpisie**, nie w tym prompcie: trzy gałęzie zmieniałyby te same linie.
Prompt odhacza sesja prowadząca po scaleniu.

- [ ] Model sesji ma klasę `strong` albo wyższą, a E5 ma status `ZREALIZOWANY`.
- [ ] Spis „przed → po”: każda akcja i liczba dawnej zakładki jest osiągalna; test wypisuje brakujące i ma przypadek, który musi paść.
- [ ] Każdy punkt zakresu swojej części ma test zachowania.
- [ ] Przy 31 kolumnach pytanie i pierwszy przycisk stoją bez przewijania, ze sceną (ryzyko NW1).
- [ ] Najcięższe dane: program je widzi, rysunek < 131 072 znaków, zakładka ≤ 280 tys. znaków, waga ≤ 1 200.
- [ ] Stan z 0.26.1 (zapisana zakładka, rozwinięcia, filtr, czekająca karta) otwiera się bez błędu.
- [ ] Podgląd zakładek części w Edge przy sześciu szerokościach od 31 do 94 kolumn, ciemny i jasny; kontrast napisów co najmniej 4,5 : 1.
- [ ] Testy: jednostkowe sekcji „Mod panel” i „Panel rdzenia” z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg
      z `record`); panel także na 2.1.295, po bieżącej wersji (P-092), bez nowej porażki.
- [ ] `sync-panel-core.js --check` bez różnic; `claude plugin validate panel` bez błędów; `mods-parity.test.js` przechodzi.
- [ ] Raport testera i recenzenta we wpisie: co znaleźli, co poprawione, co zostaje i dlaczego.
- [ ] Dowód negatywny: `git diff --stat main...HEAD` nie pokazuje plików zakładek innych części ani plików spoza `panel/`, `core/panel/`, kopii i tego planu.
- [ ] Podstawy bezpieczeństwa na zmianie: wzorzec klucza nic nie zwraca; nazwy plików i treść dokumentów idą do rysunku jako kształty liter albo tekst,
      nigdy jako znaczniki. Zależności etap nie dodaje.
- [ ] Wpis części z kompletem dla sesji prowadzącej.
- [ ] Katalog roboczy zmierzony (`find`/`du`), bez kasowania. Artefakty spoza katalogu wypisane z nazwy.

Pełny zestaw testów i sprawdzenie na dwóch wersjach całości robi sesja prowadząca po scaleniu. Claude Code 2.1.295 leży tylko w głównym folderze projektu:
`<główny folder>/.claude/relai/work/USPRAWNIENIA_PANELU/cli-2.1.295/node_modules/.bin/claude`; tylko uruchamiasz, nic tam nie zapisujesz. Trzy sesje obciążają
komputer: test, który przekroczył 5 s, puszczasz jeszcze raz sam, zanim uznasz go za porażkę, i mówisz o tym we wpisie.

## Domknięcie (sesja prowadząca, po scaleniu trzech części)

1. Scalenie po jednej części, po każdej kopie i testy panelu; na końcu pełny zestaw i panel na 2.1.295.
2. Usunięcie starej kartki, `headingArt` i nieużywanych części, gdy żadna zakładka ich nie rysuje.
3. `DESIGN.md` (uwagi z wpisów E4 i E5), `docs/KOMENDY.md`, `panel/README.md` i opisy w manifestach mówią o nowym układzie; rejestr `docs/ARTEFAKTY.md`.
4. Przygotowanie wydania 2 raportem `release-check.js`; tag, wypchnięcie i wydanie dopiero po osobnym „tak” Łukasza.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

Wspólne dokumenty zmienia tylko sesja prowadząca. Ty zostawiasz jej komplet w jednym pliku: `docs/plany/USPRAWNIENIA_PANELU/WPIS_ETAP_6A.md`, `6B` albo `6C`.

1. `STATUS.md`, `docs/STATE.md`, `docs/DZIENNIK.md`, `docs/LEKCJE.md`, `docs/PULAPKI.md`, `docs/DECYZJE.md`, `docs/ARTEFAKTY.md`, `DESIGN.md`, `CLAUDE.md`,
   `AGENTS.md` i ten prompt: nie ruszasz ich.
2. Wpis wg `SPEC_DZIENNIK.md` (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), podpis
   `Autor: RelAI (<model>) + Lukasz`; pod nim odhaczona Weryfikacja, spis „przed → po”, lekcje, pułapki, zmiany do `DESIGN.md`, wpływ na NW1 i UP1,
   lista do obejrzenia w aplikacji.
3. Commit na własnej gałęzi, conventional po angielsku, z linią `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. Zgoda na commity: D-100.
   Niczego nie wypychasz i nie scalasz.
