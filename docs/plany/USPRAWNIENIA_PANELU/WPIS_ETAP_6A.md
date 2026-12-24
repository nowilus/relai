# WPIS_ETAP_6A — komplet dla sesji prowadzącej

Plan USPRAWNIENIA_PANELU, etap E6, część A: zakładka Koszty. Gałąź `claude/panel-e6a-koszty-ed6861`, baza `2e6f2b7`.
Wspólnych dokumentów, statusu i promptu ta część nie ruszała; wszystko, co mają dostać, jest niżej.

## 1. Linia dziennika wdrożenia (`STATUS.md`)

- 2026-12-24 — E6 część A zamknięta na własnej gałęzi: Koszty i Oszczędności to jedna zakładka w stylu Szlaku, z częścią „Kontekst”.
  Mod panel 657/657 na 2.1.355; na 2.1.295 pięć znanych porażek i żadnej nowej. Niewydana. Zostaje obejrzenie w aplikacji po scaleniu.

## 2. Wpis do `docs/DZIENNIK.md`

### 2026-12-24 — USPRAWNIENIA_PANELU E6, część A: Koszty i Oszczędności w jednej zakładce

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Zakładka Koszty zaczyna się sceną: koszt sesji, ile zostało z limitu 5 godzin i tygodnia, udział pamięci podręcznej. Pod nią pięć
  części: „Wydane”, „Zaoszczędzone”, „Limity planu”, „Kontekst” i „Cennik”. Każda pokazuje swoją najważniejszą liczbę także zamknięta.
- Zakładek jest sześć, klawisze 1–6. Kto miał otwarte „Oszczędności” w 0.26.1, trafia do części „Zaoszczędzone” z tym samym filtrem.
- „Wydane” dzieli się na pięć sposobów: etapy, modele, agenci, rodzaj tekstu, w czasie. Modele i agenci rozwijają się do składników.
- Nowa część „Kontekst”: ile okna zajmuje rozmowa, przy ilu tokenach Claude sam ją skróci, co ją wypełnia i trzy najcięższe pozycje.
- Zdania są napisane od nowa prostym językiem (U17). Linia „Środowisko” zniknęła. Koszt zmierzony i oszczędność szacowana stoją
  w osobnych częściach i żadna liczba ich nie łączy.
- W wąskim panelu karta „Zaktualizować cennik?” pokazuje najpierw pytanie i przyciski, a fakty pod nimi. Pierwszy krok tylko czyta
  stronę cennika; karta drugiego kroku, który zapisuje plik, nadal ma wszystkie fakty nad „Tak”.

**Decyzje i powody:**

- **Jedna część otwarta naraz**, jak grupy w Komendach. Wszystkie razem ważą 505 tys. znaków, a aplikacja rysuje 280 tys.
- **Przedmiot „z cache” na scenie mówi, jaka część tekstu przyszła z pamięci podręcznej.** Czas do jej wygaśnięcia pokazuje już pasek
  strażnika cache; plan zakazuje go powtarzać.
- **Próg skracania rozmowy podajemy jako „około”.** Wzór pochodzi z P-046, a binarka 2.1.355 nie dała się odczytać na tyle, żeby
  potwierdzić go drugi raz.
- **„Kontekst” działa od 2.1.353**, ustalone próbą na żywo: 2.1.295 oddaje wiersze bez pola `id`, 2.1.353 i 2.1.355 z nim. Starsza
  wersja nie pokazuje tej części, reszta zakładki działa.
- **Załączniki nie wchodzą do trzech najcięższych pozycji.** Ich suma w odpowiedzi silnika nie zgadza się z wierszem „Rozmowa”
  (71 tys. wobec 13 tys. w próbie), więc nie wiadomo, co znaczy.
- **Listy pokazują 12 pozycji i jedno zdanie o reszcie**, także lista modów w „Zaoszczędzonych”, która przy 30 wierszach przekraczała budżet.
- **Trzy albo więcej modeli bez ceny to jedno ostrzeżenie** z ich nazwami. Dotąd każdy miał własną linię i w wąskim panelu spychały treść.

**Zweryfikowane — jak dokładnie:**

- Mod panel: 657/657 na 2.1.355. Na 2.1.295 652 z 657; pada pięć znanych testów: trzy „the band order”, „the plan bar, calm”
  i „the bar in the tool's own colors”.
- Panel rdzenia 380/380, w tym `mods-parity` i `sync`; Spójność adapterów bez porażki. Zakres z `test-scope.js plan --base main`,
  przebiegi zapisane przez `record`. Pełnego zestawu ta część nie uruchamiała, robi to sesja prowadząca.
- Kopie rdzenia zgodne (47 plików), `plugin validate panel` przechodzi z ostrzeżeniami.
- Liczby i przyciski dawnych zakładek: porównanie z wersją sprzed zmiany na tych samych pomiarach (sekcja 4).
- Najcięższe dane: 30 etapów, 24 agentów, 14 modeli, 900 wywołań, 31 zapisów rejestru, przy 31, 48, 94 i 200 kolumnach. Test najpierw
  sprawdza, że program je widzi. Najcięższe drzewo ma 276,6 tys. znaków przy granicy 280 tys. Scena zostaje w każdym stanie.
- Podgląd prawdziwych drzew w Edge bez okna: osiem stanów przy 31, 38, 46, 60, 75 i 94 kolumnach. Każdy stan obejrzany w ciemnym
  i jasnym wyglądzie; nic się nie ucina poza liczbą przy „Limitach planu” przy 31 kolumnach („zostało 3…”), którą scena podaje w całości.
- Kontrast słów narysowanych w tych drzewach: 294 rysunki, 2880 par barwy z podłożem w obu wyglądach, 0 poniżej 4,5 : 1.
- „Kontekst” sprawdzony próbą na żywo na 2.1.295, 2.1.353 i 2.1.355: odpowiedź przychodzi po 7–16 ms, tylko `summary`.
- Ocena wpływu, recenzent i tester (osobne subagenty): sekcja 5.

**Świadomie odłożone:**

- Przy bardzo małym udziale chorągiewka paska na liście zachodzi na opis wiersza. Rysuje to `trail.mjs`, wspólny z innymi modami i poza
  własnością tej części; ta sama sprawa jest w punkcie 5 części B.
- „Cennik” podaje źródło stawek słowami z rdzenia („odczyt 2026-12-22 (plan USPRAWNIENIA_PANELU, E2)”). To dane w `core/panel/pricing.mjs`,
  nie tekst zakładki. Propozycja: przy najbliższej aktualizacji stawek zapisać źródło bez nazwy planu.
- Ponowne wybranie zakładki czyta od nowa rejestr oszczędności i plik cennika, tak jak robiła to dawna zakładka „Oszczędności”. Same
  koszty zostają w pamięci, dopóki nic się nie ruszyło.
- Kafel limitu na „Teraz” otwiera Koszty na ostatnio otwartej części, nie od razu na „Limitach planu”. Limity widać tam na scenie i w nagłówku.
  Zmiana dotyczyłaby zakładki z E5.
- Po wybraniu „W czasie” scena od 46 kolumn oddaje przedmiot „z cache”, bo wykres zajmuje budżet rysunku. Ta sama liczba stoi wtedy na kaflu
  „Z pamięci podręcznej”.
- Gdyby silnik nie odpowiedział na pytanie o „Kontekst” (zawieszenie, nie błąd), czekałaby cała zakładka. W próbach odpowiedź przychodziła
  po kilku milisekundach, więc limitu czasu nie ma. Propozycja: dodać go, gdy taki przypadek się pokaże.
- Rysunki panelu mają najmniej 225 px, więc przy 20 kolumnach są szersze niż panel. Próg jest wspólny dla wszystkich zakładek od E5.

**Do zrobienia przez człowieka:**

- Obejrzeć zakładkę w aplikacji po scaleniu (lista w sekcji 9).

## 3. Weryfikacja części A

- [x] Model sesji ma klasę `strong` albo wyższą (Opus 5.6), a E5 ma status `ZREALIZOWANY`.
- [x] Spis „przed → po”: każda akcja i liczba dawnej zakładki jest osiągalna; test wypisuje brakujące i ma przypadek, który musi paść.
- [x] Każdy punkt zakresu swojej części ma test zachowania (`costs-tab.test.ts`, `costs-edges.test.ts`, `context-use.test.js`).
- [x] Przy 31 kolumnach pytanie i pierwszy przycisk stoją bez przewijania, ze sceną (ryzyko NW1); model układu w teście, nie żywa aplikacja.
- [x] Najcięższe dane: program je widzi, rysunek < 131 072 znaków, zakładka ≤ 280 tys. znaków, waga ≤ 1 200.
- [x] Stan z 0.26.1 (zapisana zakładka, rozwinięcia, filtr, czekająca karta) otwiera się bez błędu.
- [x] Podgląd zakładek części w Edge przy sześciu szerokościach od 31 do 94 kolumn, ciemny i jasny; kontrast napisów co najmniej 4,5 : 1.
- [x] Testy sekcji „Mod panel” i „Panel rdzenia” ze zdaniem „Zakres testów” i zapisem `record`; panel także na 2.1.295, bez nowej porażki.
  Zdanie padło przed testami zakresowymi, ale panel był w trakcie budowy uruchamiany wcześniej, także w całości.
- [x] `sync-panel-core.js --check` bez różnic; `claude plugin validate panel` bez błędów; `mods-parity.test.js` przechodzi.
- [x] Raport testera i recenzenta: sekcja 5.
- [x] Dowód negatywny: `git diff --stat main...HEAD` pokazuje tylko `panel/`, `core/panel/` i ten wpis; żadnego pliku zakładki innej części.
- [x] Podstawy bezpieczeństwa: wzorzec klucza nic nie zwraca; nazwy modeli, etapów i plików z `< > & "` trafiają do rysunku jako kształty
  liter albo zamieniony tekst (test w `costs-edges.test.ts`). Zależności bez zmian.
- [x] Wpis części z kompletem dla sesji prowadzącej.
- [x] Katalog roboczy zmierzony, bez kasowania; artefakty spoza niego wypisane w sekcji 13.

## 4. Spis „przed → po”

Liczby dawnych zakładek odczytane z wersji `2e6f2b7` na tym samym projekcie testowym i porównane z nową zakładką na pulpicie, w terminalu
i w VS Code: 65 liczb z „Kosztów”, 11 z „Oszczędności”, brakujących 0. Kontrola: trzy liczby spoza danych test zgłasza jako brakujące.

| Przed | Po |
|---|---|
| zakładka „Oszczędności” (klawisz 4) | Koszty → „Zaoszczędzone” |
| filtry „Ta sesja”, „Dziś”, „Wszystko” | te same trzy, w „Zaoszczędzone” |
| kafle szacunku, kosztu pomocników i Model Routera; bilans | cztery kafle w „Zaoszczędzone” |
| lista modów z liczbą zapisów i tokenów | lista w Szlaku, 12 największych i zdanie o reszcie |
| odrzucone zapisy, uszkodzone linie, brak ceny, brak podziału cache | zdania pod listą |
| suma sesji, wywołania, tury | kafel „Zmierzone przez panel” |
| kwota z Claude Code i różnica do pomiaru | nagłówek „Wydane”, scena i pierwsze zdanie części |
| udział cache, zapłacone zamiast ceny bez cache | scena, kafel „Z pamięci podręcznej” i zdanie pod kaflami |
| koszt projektu, liczba sesji, dziś | kafle „Cały projekt” i „Dzisiaj” |
| legenda: wejście, odczyt i zapis cache, wyjście | podział „Rodzaj tekstu” |
| sekcja etapów z kontrolą sumy | podział „Etapy” |
| sekcja agentów i ich składniki | podział „Agenci”, po kliknięciu wiersza |
| sekcja modeli i ich składniki | podział „Modele”, po kliknięciu wiersza |
| wykres wywołań z dymkiem, najdroższe wywołanie | podział „W czasie” |
| progi limitów, „Inna…”, linijka | „Limity planu”, te same wartości i komendy |
| cennik, „Zaktualizuj cennik”, modele bez ceny, wyciszenie | „Cennik”, ta sama karta |
| linia „Środowisko” (kanał startu sesji) | usunięta zgodnie z U17 |
| słowo o liczbie pozycji w zwiniętej sekcji | usunięte; nagłówek podaje najważniejszą liczbę części |
| brak | „Kontekst” |

Zmienione klawisze przycisków: `tab-savings` → `tab-costs` i `fold-costs:saved`; `fold-costs:stages`, `models`, `agents`, `turns` →
`cost-split-*`. Pozostałe mają te same klucze co przed zmianą.

## 5. Tester, recenzent i ocena wpływu

**Recenzent** (tylko odczyt): 0 wysokich, 4 średnie, 11 niskich. Średnie, wszystkie poprawione:

- „Dzisiaj: brak ceny”, gdy dziś nic nie zmierzono; teraz „nic”, a podpis mówi „sesje zaczęte dziś”,
- „Brak wywołań” przy wywołaniach modelu bez ceny,
- brak ceny pokazany jako „$0” i „0 % sesji” w sześciu miejscach,
- zamknięte „Zaoszczędzone” bez słowa o zakresie, gdy filtr obejmuje dziś albo 14 dni.

Z niskich poprawione dziesięć, m.in. dymek monety z błędnym źródłem kwoty, „23.5k tokeny”, cofanie do Kosztów po szybkim kliknięciu innej zakładki,
„Kontekst” nieświeży po `/compact` i dwa angielskie kody akcji na liście. Z jedenastego zostaje nieużywane `launchViaNow` (sekcja 12).

**Tester**: 0 wysokich, 5 średnich, 4 niskie; trzy średnie i jedną niską znalazł równolegle z recenzentem. Poprawione wszystkie, m.in. strata pokazana jako
oszczędność „~<$0.01”, wina zrzucona na pomocników, którzy nie pracowali, „zostało 110 %”, „$NaN” i lista modeli w Cenniku bez ograniczenia.
Podłożył 36 usterek: 35 złapanych, jedna równoważna (procent skracania 150 daje ten sam wynik). Sześć złapały dopiero testy, które dopisał po
pierwszym przebiegu. Jego 63 testy są w `panel/hooks/costs-edges.test.ts`.

**Ocena wpływu** (przed testami zakresowymi): zakres z planu wystarcza. Znalazła opis komendy `/relai-panel`, który nadal wymieniał „Oszczędności”,
oraz pięć testów wspólnych osłabionych przy przeróbce; wszystkie naprawione. Kontrola: wyłączone oznaczenie wybranego progu i odwrócona
kolejność list pokazują czerwony test.

Bez własnego testu zostaje kolor słoika limitu przy progach 10 % i 30 % (rysunek sprawdza `scene.test.js`, przypisanie barwy w zakładce nie) oraz
zdania o nieczytelnym rejestrze i niezgodnej sumie etapów.

## 6. Lekcje (propozycje do `docs/LEKCJE.md`)

- **Zmierz wagę połączonej zakładki, zanim ułożysz jej części.** Pierwszy układ, z pięcioma rozwijanymi sekcjami, miał 505 tys. znaków na
  zwykłych danych i trzeba było go zmienić. Zasada: najpierw jedna próbka z każdej części i suma, potem układ.
- **Test ciężaru musi sprawdzać każdą część, także przeniesioną z innej zakładki.** Koszty mieściły się w budżecie, a dopiero 30 wierszy
  rejestru w „Zaoszczędzonych” pokazało zapasowy komunikat zamiast zakładki.
- **Dane testowe odrzucone przez program wyglądają jak błąd testu wagi.** Zapis 90 000 → 300 tokenów rejestr odrzuca jako nieprawdopodobny,
  więc test ciężaru mierzył pustą listę. Wykryło to dopiero sprawdzenie, co program widzi (L-0406).
- **`state.set` podstawiony w teście nie rysuje panelu od nowa.** Nowy stan widać dopiero po odmontowaniu i zamontowaniu.
- Powtórki: L-0116 i L-0130 (heredoc z backslashem lub wyrażeniem regularnym, kilkanaście ostrzeżeń strażnika; pliki sprawdzone, bez szkody),
  L-0298 (dwa razy gołe `cd`).

## 7. Pułapki (propozycje do `docs/PULAPKI.md`)

- **`$.session.usage({ breakdown: 'summary' })`: pole `id` w wierszach istnieje od 2.1.353.** Na 2.1.295 wiersze mają tylko `kind` i angielskie
  `name`. Rozpoznawanie po `name` zadziałałoby pozornie i pękło przy zmianie języka.
- **Suma załączników w `messageBreakdown` nie zgadza się z wierszem Messages.** Nie wolno jej pokazywać jako części rozmowy.
- **Okno limitu po godzinie odnowienia nadal ma stary procent**, dopóki nie przyjdzie nowa odpowiedź modelu. Zakładka mówi wtedy „brak danych
  o zużyciu”, tak jak „Teraz” od E5.

## 8. Zmiany do `docs/zasoby/PANEL_RELAI/DESIGN.md` (4.1b)

- Koszty stoją na samym panelu, bez kartki, jak „Teraz” i Komendy.
- Pięć części pod nagłówkami, jedna otwarta naraz; nagłówek zamkniętej podaje jej główną liczbę. „Wydane” ma jeden podział naraz.
- Kolejność karty w wąskim panelu, dopisek do zasady z E5: karta, której „Tak” tylko czyta, też ma pytanie i przyciski nad faktami.
- Scena kosztów oddaje ostatnie przedmioty, gdy zakładka jest pełna, zamiast znikać w całości.

## 9. Co sprawdzić w aplikacji (propozycje linii bramek manualnych)

- **Koszty: scena, pięć części, jasny i ciemny wygląd, szeroki panel i trzy panele obok siebie** · źródło: wpis dziennika 2026-12-24 (E6A) · **OTWARTA**
- **„Kontekst” na prawdziwej, długiej sesji: liczby zbliżone do `/context`, próg skracania zgodny z chwilą, gdy Claude skraca rozmowę** ·
  źródło: wpis dziennika 2026-12-24 (E6A) · **OTWARTA**
- **Dymek nad słupkiem w „W czasie” i linijki limitów pod kursorem** · źródło: wpis dziennika 2026-12-24 (E6A) · **OTWARTA**
- **Klawisze 1–6 po zniknięciu „Oszczędności”** · źródło: wpis dziennika 2026-12-24 (E6A) · **OTWARTA**
- **Aktualizacja z 0.26.1 przy otwartych „Oszczędnościach”: panel otwiera „Zaoszczędzone”** · źródło: wpis dziennika 2026-12-24 (E6A) · **OTWARTA**

## 10. Ryzyka

- **NW1** — zostaje otwarte do obejrzenia w aplikacji. Przy 31 kolumnach, ze sceną, „Tak” karty cennika kończy się na 336 px (przed poprawką
  596 px), pierwszy nagłówek na 316 px; granica to 480 px.
- **UP1** — zostaje otwarte. Zakładka ma drugą postać słowami z tymi samymi klawiszami. „Kontekst” zależy od pola silnika, które doszło
  w 2.1.353, więc jego zniknięcie albo zmiana chowa tylko tę część.

## 11. Zmiany poza zakładką, wypisane osobno

- `core/panel/scene-costs.mjs`: **usterka**, scena nie słuchała budżetu (`keep`) i znikała cała; teraz oddaje ostatnie przedmioty. Test w `scene.test.js`.
- `core/panel/context-use.mjs` i jego test: nowe.
- `panel/hooks/pane-parts.tsx`: lista zakładek, wartość `savings` → Koszty, kolejność karty cennika w wąskim panelu.
- `panel/hooks/register.tsx`: 798 linii, tyle co przed zmianą; tylko linie Kosztów i wspólny odczyt godziny.
- `panel/hooks/memo.ts`, `host.ts`, `since.ts`: pamięć, odczyt i wersja dla „Kontekstu”.
- `panel/hooks/now-figures.ts`: `limitsNow`, ten sam sposób traktowania limitu po godzinie odnowienia co na „Teraz”.
- Kopie generatora w `panel/hooks/core/`: nowe `context-use`, `scene-costs`, `slurpart`, `slurps`.
- Testy wspólne (`narrow`, `pane-v2`, `pane-strip`, `skin`, `tabs-edges`, `now`, `now-tab`, `map`, `clicks`, `data-safety`, `redraw`): tylko
  przypadki dotyczące Kosztów i listy zakładek.

## 12. Dla sesji prowadzącej

- `launchViaNow` w `panel/hooks/stage-session.ts` nie ma już wywołania; nie usunięte, bo ten plik może zmieniać część C.
- W `theme.mjs` nagłówki `costs-*` i `savings` oraz ikona zakładki `savings` nie są już rysowane przez Koszty: do usunięcia razem ze starą kartką.
- `costBox`, `legend`, `figure`, `bar`, `folded`, `ruled` i `section` w `pane-parts.tsx` używają jeszcze Mapa, Dokumenty i Pomoc.
- `core/tools/release-map.json` (około linii 596) ma wyjątek `film-zakladki` dla zakładki „Oszczędności”, której już nie ma: raport wydania
  pokaże to na czerwono. „Oszczędności” jako zakładkę opisują też `docs/KOMENDY.md` (linia 161) i `README.md` (linie 149 i 199).
- Próg skracania rozmowy liczą dziś dwa miejsca: `core/panel/context-use.mjs` i `cache-keeper/hooks/rings.ts`. Zmiana wzoru musi trafić do obu.
- Możliwy konflikt w `register.tsx`: część C zamienia `body` na `shownTab` (notatka `E6C-register-wspolne-linie.md`). U mnie Koszty weszły do
  gałęzi `trail`; po scaleniu trzech części wystarczy jej wersja z gałęzią `costs ? costsTab(…)` i `...shownTab`.
- W testach wspólnych (listy zakładek w `narrow`, `pane-strip`, `skin`) części B i C zmienią sąsiednie linie: obowiązuje lista bez `savings`.

## 13. Katalog roboczy

`.claude/relai/work/USPRAWNIENIA_PANELU/E6/A/`: około 4400 plików, 228 MB. Najwięcej zajmują profile Edge (`edge-*`) po zrzutach. Są tam też strony
i zrzuty podglądu, wyniki testów, skrypty edycji `ed1.mjs`–`ed26.mjs`, próba „Kontekstu” (`sonda-kontekst/`), dawna wersja panelu (`stara/`) i katalog
`tester/`. Nic nie jest potrzebne po scaleniu; kasowanie po „tak” Łukasza.

Artefakty spoza katalogu:

- `C:\Users\Lukasz\AppData\Local\Temp\claude\s\218188280937\scratchpad\cut.mjs`: skrypt recenzenta mierzący ucinanie słów,
- zapisy próbnych sesji `claude -p` z rozpoznania „Kontekstu” w `C:\Users\Lukasz\.claude\projects\`, jeśli silnik je utworzył.
