# SPEC — `docs/USTAWIENIA.md`

Zawartość: Rola · Odbiorca · Warstwy ustawień (D-23) · Struktura pliku · Wiersz to jedna decyzja, jednym zdaniem (od 1.6.0) · Wpisy tworzone przy inicjalizacji · Wiersz `Rotacja dokumentów` (od 1.2.0) · Wiersz `Budżet startu sesji` (od 1.6.0) · Wiersz `Przegląd spraw człowieka` (od 1.7.0) · Wiersz `Artefakty robocze` (od 1.8.0) · Wiersz `Lista modeli` (od 1.9.0) · Wiersz `Tryb ciągły` (od 2.2.0) · Wiersze `Próg limitu` i `Próg limitu tygodnia` (od 2.9.0) · Wiersz `Humanizacja` (od 3.1.0) · Wiersz `Słownik rzemiosła` (od 4.2.0) · Wiersze warstwy globalnej (od 2.3.0) · Rotacja ustawień (od 1.7.0) · Katalog progów (od 1.7.0) · Polityka aktualizacji · Co tu trafia, a co nie · Zakazy · Przykład (projekt polski).

Specyfikacja dla LLM (D-60). Nie kopiuj tego pliku. Wygeneruj `docs/USTAWIENIA.md` **w języku
projektu** (`docs/SETTINGS.md` dla projektu angielskiego).

## Rola

Rejestr preferencji użytkownika w tym projekcie i **marker struktury RelAI**. Realizuje zasadę
„zapytaj raz, zapisz, respektuj" (D-22): odpowiedź raz udzielona nigdy nie wraca jako pytanie.

Dwie funkcje w jednym pliku:

1. **Marker wersji** — po linii `Wersja RelAI:` RelAI rozpoznaje, że folder jest projektem RelAI,
   a przyszła aktualizacja pluginu wie, od czego liczyć różnicę (Aneks A pkt 4.2).
2. **Rejestr wyborów** — tabela `Data | Czego dotyczy | Decyzja`.

## Odbiorca

Agent (podstawowy) — sprawdza tu preferencje, zanim zapyta o cokolwiek. Użytkownik zagląda, gdy chce
coś zmienić.

## Warstwy ustawień (D-23)

Globalne preferencje użytkownika (`~/.claude/relai/USTAWIENIA.md`, w projekcie angielskim
`~/.claude/relai/SETTINGS.md`) są dziedziczone przez nowe projekty; wpis w `docs/USTAWIENIA.md`
**nadpisuje** wartość globalną. Wpis lokalny wygrywa zawsze.

**Plik globalny** ma **identyczną strukturę** jak projektowy, z trzema różnicami:

1. Nagłówek brzmi `# USTAWIENIA — preferencje globalne` (bez nazwy projektu).
2. **Nie zawiera linii `Wersja RelAI:`** — marker wersji jest cechą projektu, nie użytkownika.
   Umieszczenie go tam sprawiłoby, że katalog domowy zostałby uznany za projekt RelAI.
3. Trafiają do niego wyłącznie preferencje **ponadprojektowe**: język pracy, format planów, model
   wykonawczy etapów, lokalizacja backupów, kierunek designu. Rzeczy z natury projektowe (git
   remote, profil projektu, podejście do testów w tym repo, **nadpisanie lokalne szablonu planu
   HTML** — wskazuje ścieżkę wewnątrz repozytorium) zostają w pliku projektowym.

**Kiedy powstaje:** przy pierwszej inicjalizacji projektu RelAI na danej maszynie, zaraz po paczce
trzech pytań — z ponadprojektowego podzbioru odpowiedzi. Nie zadajesz z tego powodu dodatkowego
pytania (limit trzech jest twardy, D-80); informujesz jednym zdaniem w podsumowaniu.

**Kolejność odczytu przed każdym pytaniem o preferencję:** `docs/USTAWIENIA.md` → plik globalny →
dopiero wtedy pytanie. Znalazłeś odpowiedź — nie pytasz; wspominasz pół zdaniem, skąd ją masz.

### Przykład pliku globalnego

```markdown
# USTAWIENIA — preferencje globalne

Preferencje użytkownika dziedziczone przez nowe projekty RelAI. Wpis w `docs/USTAWIENIA.md`
projektu nadpisuje wartość stąd.

| Data | Czego dotyczy | Decyzja |
|---|---|---|
| 2026-08-07 | Język pracy | Polski — dokumentacja PL, kod EN, commity conventional EN |
| 2026-08-12 | Format planów | Interaktywny HTML dla planów głównych, Markdown dla promptów etapowych |
| 2026-08-20 | Lokalizacja backupów | `D:\Backupy\Projekty` |
```

## Struktura pliku

1. **Nagłówek** — `# USTAWIENIA — <nazwa projektu>`.
2. **Linia markera** — dokładnie: `Wersja RelAI: <semver>` oraz data inicjalizacji. Ta linia
   **musi** znaleźć się w pliku przy inicjalizacji i **musi** być aktualizowana przy aktualizacji
   pluginu. Bez niej RelAI nie rozpozna projektu.
3. **Zdanie o roli pliku** — jedno.
4. **Tabela ustawień** — `Data | Czego dotyczy | Decyzja`. Najstarsze u góry.
5. *(opcjonalnie, gdy się pojawi)* **Sekcja „Ustawienia wycofane"** — wpis zastąpiony nie znika
   z tabeli; przenosisz go tutaj z adnotacją „zastąpione przez … dnia … , powód …" (D-18).
   Od 1.7.0 sekcja ma **rotację** — patrz sekcja „Rotacja ustawień" niżej.

## Wiersz to jedna decyzja, jednym zdaniem (od 1.6.0)

Komórka `Decyzja` niesie **rozstrzygnięcie** — to, co obowiązuje. Nie niesie drogi, którą do niego
doszliśmy: uzasadnienie, odrzucone warianty, historia zmiany zdania i „po czym poznaliśmy, że tak
jest lepiej" mieszkają w `docs/DECYZJE.md`, a przebieg — we wpisie dziennika.

Powód jest ten sam co przy ryzykach: ten plik jest czytany przy **każdym** starcie sesji, a wiersz
z uzasadnieniem kosztuje w każdej z nich. Zmierzone 2026-08-21 w tym repozytorium `FAKT`: jedna
komórka `Decyzja` ważyła 1,3 KB — więcej niż cała reszta tabeli razem.

**Reguła:** jedno zdanie, najwyżej dwa. Trzecie zdanie jest sygnałem, że w komórce siedzi
uzasadnienie.

**Wiersz, który już jest za długi:** przenosisz, nie kasujesz (D-18). Uzasadnienie i odrzucone
warianty idą do `DECYZJE.md` jako decyzja z tą samą datą, a w komórce zostaje rozstrzygnięcie
z odsyłaczem — `(D-61)`. Fakt, który nie ma domu ani tu, ani tam, idzie do wpisu dziennika tej
sesji, zanim skrócisz wiersz.

### Wiersze czytane maszynowo — tej reguły nie dotyczą

Trzynaście wierszy ma **zamknięty format** opisany niżej w tej specyfikacji i jest parsowanych przez hooki, skrypty rdzenia albo procedurę sesji:

| Wiersz | Czyta go |
|---|---|
| `Profil projektu` | hooki `profile-rules` i `config-protection` |
| `Rotacja dokumentów` | procedura rotacji (`SPEC_ARCHIWUM.md`) |
| `Budżet startu sesji` | pomiar warstwy startowej w hooku startu sesji |
| `Przegląd spraw człowieka` | przegląd spraw przeterminowanych w hooku startu sesji |
| `Artefakty robocze` | raport artefaktów w hooku startu sesji i krok 2a rytuału zamknięcia |
| `Lista modeli` | przypomnienie o wieku listy modeli w hooku startu sesji (od 1.9.0) |
| `Tryb ciągły` | hook `prompt-mode` (`UserPromptSubmit`) i zdanie o trybie w hooku startu sesji (od 2.2.0) |
| `Próg limitu` | pasek cache `relai-cache-keeper` (`hooks/limit.ts`), panel `relai-panel` (zakładka Koszty) i `core/process/threshold.js` (od 2.9.0, wiersz opcjonalny) |
| `Próg limitu tygodnia` | te same miejsca co `Próg limitu` (od 2.9.0, wiersz opcjonalny) |
| `Humanizacja` | komenda `/relai-humanize` przez `core/process/humanize-mode.js` (od 3.1.0, wiersz z wywiadu przy pierwszym użyciu) oraz hook `humanize-continuous` w Claude Code: `UserPromptSubmit` dla zakresów `czat` i `zewnętrzne`, `PostToolUse` po zapisie dokumentu dla zakresu `dokumenty` |
| `Zakres testów` | procedura zakresu testów sesji (`relai-core/test-scope.md`): wyłącznik i próg delegacji oceny wpływu do subagenta (od 3.11.0) |
| `Mapa testów` | ta sama procedura: `brak` znaczy, że człowiek odmówił mapy i propozycja nie wraca (od 3.11.0) |
| `Słownik rzemiosła` | hook startu sesji i narzędzie `craft-vocabulary.js`: kopia skilla `craft-anchors` w projekcie (od 4.2.0) |

**Ich nie skracasz.** Człony rozdzielone `·` wyglądają jak rozwlekłość, a są składnią: usunięcie
członu zmienia próg na domyślny, a przeredagowanie kotwicy na początku komórki **wycisza mechanizm
w ciszy** (L-0025). Skrócenie, które wyłącza pomiar albo rotację, jest defektem, nie oszczędnością.

**Nie schodzą też do archiwum** (od 1.7.0) — te trzynaście oraz **`Język projektu`**, razem czternaście
wierszy wypisanych z nazwy w sekcji „Rotacja ustawień". `Język projektu` nie jest parsowany przez
żaden hook, ale rozstrzyga, w jakim języku powstają dokumenty i pliki archiwum; jego nieobecność
kończy się tym samym co brak wiersza czytanego maszynowo — mechanizm robi coś innego, niż projekt
ustalił, i nie mówi o tym ani słowa.

## Wpisy tworzone przy inicjalizacji

Zawsze te trzy, z odpowiedzi na paczkę startową (D-20), plus wersja RelAI w linii markera:

| Czego dotyczy | Skąd |
|---|---|
| Język projektu | pytanie 1 (dokumentacja / kod / commity) |
| Git | pytanie 2 |
| Profil projektu | pytanie 3 |
| Rotacja dokumentów | wartość domyślna `włączona` — **bez pytania**, limit trzech pytań jest twardy (D-80) |
| Budżet startu sesji | wartość domyślna `włączony` — **bez pytania**, tak samo jak rotacja (od 1.6.0) |
| Przegląd spraw człowieka | wartość domyślna `włączony · 30 dni` — **bez pytania**, tak samo jak dwa wyżej (od 1.7.0) |
| Artefakty robocze | wartość domyślna `włączone · 100 MB` — **bez pytania**, tak samo jak trzy wyżej (od 1.8.0) |
| Lista modeli | wartość domyślna `włączona · 30 dni` — **bez pytania**, tak samo jak cztery wyżej (od 1.9.0) |
| Tryb ciągły | wartość domyślna **`wyłączony`** — **bez pytania**; tryb ciągły włącza się **jawnie**, bo przerabia każdy prompt merytoryczny, a jedna przeróbka kosztuje rzędu 60 KB kontekstu i jedną turę więcej — rozbicie w sekcji „Tryb ciągły" niżej (od 2.2.0) |

Wiersz **`Profil projektu`** jest czytany maszynowo — hooki `profile-rules` i `config-protection`
biorą z niego reguły warunkowe (D-50). Kolumna `Decyzja` musi **zaczynać się** od jednej z czterech
wartości, napisanej dosłownie: `app`, `agent-voice`, `flow`, `prompty`. Opis w nawiasie za nią jest
dozwolony i pomijany (`app (Next.js + PostgreSQL)` jest poprawne). Nazwy profilu **nie tłumaczysz**
na język projektu.

Wartość nierozpoznana wycisza reguły profilu — hooki milczą, zamiast zgadywać. Nazwa profilu
wspomniana w prozie środka komórki nie jest wyborem profilu i celowo nie działa.

Wiersz **`Humanizacja`** (od 3.1.0) **nie powstaje** przy inicjalizacji ani przy `/relai-update`:
zapisuje go wywiad przy pierwszym `/relai-humanize`, a jego brak jest sygnałem, że wywiadu jeszcze
nie było.

Wiersz **`Słownik rzemiosła`** (od 4.2.0) powstaje z odpowiedzi na osobne pytanie, zadane raz po
wygenerowaniu struktury (sekcja niżej, aneks do D-20) — nigdy z wartości domyślnej.

Wiersz **`Podejście do testów`** powstaje dopiero przy pierwszym kodzie w profilu `app` (D-25) —
nie przy inicjalizacji. Jego obecność wycisza pytanie o testy, więc nazwy tego wiersza też nie
zmieniasz dowolnie. Odpowiedź mówi, kiedy test powstaje pierwszy, a nie ile testów się uruchamia
(aneks do D-25): o tym rozstrzygają wiersze `Zakres testów` i `Mapa testów` niżej.

## Wiersz `Rotacja dokumentów` (od 1.2.0)

Rotacja przenosi najstarszą historię z żywych dokumentów do `docs/archiwum/` w rytuale zamknięcia
sesji (mechanizm: `SPEC_ARCHIWUM.md`). Ten wiersz jest jej **wyłącznikiem i miejscem na progi**;
powstaje przy inicjalizacji projektu oraz przy `/relai-update` projektu z wcześniejszej wersji.

Format komórki `Decyzja` jest sztywny, bo jest czytana maszynowo (L-0025) — kotwica na **początku**
komórki, człony rozdzielone `·`:

```
włączona · dziennik 150 KB · lekcje 40 wpisów albo 50 KB · STATE 300 linii
```

| Człon | Dozwolone wartości | Znaczenie |
|---|---|---|
| przełącznik (**pierwszy, obowiązkowy**) | `włączona` / `wyłączona` (EN: `on` / `off`) | `wyłączona` → progów nawet nie sprawdzasz, rytuał zamknięcia przebiega bez rotacji i bez komunikatu |
| `dziennik <liczba> KB` | liczba całkowita | próg rozmiaru `DZIENNIK.md` |
| `lekcje <liczba> wpisów albo <liczba> KB` | dwie liczby całkowite | próg `LEKCJE.md` — zadziała ten, który padnie pierwszy |
| `STATE <liczba> linii` | liczba całkowita | próg `STATE.md`; STATE nie jest archiwizowany, tylko pisany zwięźlej |

Człon pominięty znaczy „wartość domyślna" — projekt, który niczego nie stroi, ma w komórce samo
`włączona`. **Wartość przełącznika nierozpoznana → rotacja jest wyłączona** i mówisz o tym jednym
zdaniem. To jedyne miejsce, gdzie nierozpoznana wartość nie kończy się ciszą (L-0025): rotacja
zmienia treść dokumentów, więc niepewność rozstrzyga się na korzyść bezczynności, ale człowiek ma
o tym wiedzieć.

Progi domyślne — `SZACUNEK`, skalibrowane 2026-08-12 na zmierzonych projektach (JiraManager:
dziennik 348 KB / 27 wpisów, lekcje 32 KB / 16 pozycji, STATE 431 linii; PolyFlow: dziennik 223 KB
/ 43 wpisy, lekcje 48 KB / 29 pozycji, STATE 879 linii) — mieszkają w `SPEC_ARCHIWUM.md` i są
jedynym źródłem prawdy o wartościach domyślnych.

## Wiersz `Budżet startu sesji` (od 1.6.0)

**Od E2 planu KONTEKST_STARTU rytuał startu nie czyta plików, tylko wyjście skrótu startu**
(`node .claude/relai/tools/start-digest.js`), i budżet liczy właśnie to wyjście. Pozycje sumy:
`CLAUDE.md` (ładuje go harness) oraz części skrótu pod nazwami progów cząstkowych — `STATE` (cztery
sekcje `STATE.md`), `ryzyka` (tabela ryzyk bez kolumny „Mitygacja”, bez linii-odsyłaczy archiwum,
ostatni wpis dziennika — przy skrócie ponad 28 tys. znaków
sam jego początek z drogowskazem), `ustawienia` (aktywne wiersze tego
pliku), `status` (`STATUS.md` aktywnego planu; brak planu = brak pozycji) i `zasady` (indeks
„Zasad aktywnych”, `SPEC_LEKCJE.md`; projekt bez indeksu — cała sekcja) — plus `skrot` (ramka
i drogowskazy, bez progu). Do E2 suma liczyła całe pliki rytuału.
**Od E2 planu PROWADZENIE_END_TO_END suma liczy też dwie rzeczy, które start realnie płaci:** skill
wymuszany przez adapter na pierwszym prompcie (w Claude Code `relai-core`; ścieżkę podaje adapter)
oraz każdy plik linkowany z **numerowanej listy** sekcji „Rytuał startu sesji" w `CLAUDE.md`
projektu, którego skrót nie streszcza (projekt, który dopisał listę obok polecenia). Te dwie
pozycje nie mają progów cząstkowych — raport wymienia je w linii „W sumie", która mówi, co suma
zawiera. Ten wiersz mówi, ile to wszystko **wolno**, żeby ważyło, i jest **wyłącznikiem**
pomiaru. Powstaje przy inicjalizacji projektu oraz przy `/relai-update` projektu
z wcześniejszej wersji.

Pomiar wykonuje hook startu sesji, nie skill — ma działać przy każdym modelu i bez wyzwalania
czegokolwiek (L-0030). **Poniżej budżetu w kontekście startu nie pojawia się ani jeden znak.**
Raport powstaje wyłącznie powyżej progu i ma najwyżej sześć linii. Pomiar niczego nie blokuje
i niczego nie zmienia w plikach — mówi i proponuje.

Format komórki `Decyzja` jest sztywny, bo jest czytana maszynowo (L-0025) — kotwica na **początku**
komórki, człony rozdzielone `·`:

```
włączony · start 55 KB · CLAUDE 10 KB · STATE 12 KB · ryzyka 12 KB · zasady 5 KB · ustawienia 6 KB · status 10 KB
```

| Człon | Dozwolone wartości | Znaczenie |
|---|---|---|
| przełącznik (**pierwszy, obowiązkowy**) | `włączony` / `wyłączony` (EN: `on` / `off`) | `wyłączony` → nie liczysz nic i nie mówisz nic |
| `start <liczba> KB` | liczba całkowita | budżet całej warstwy startowej — **domyślnie 55** (do 2.3.1: 80; w 2.4.0: 140, gdy suma zaczęła liczyć skill `relai-core`, 65,6 KB; od 2.5.0: 100 — po podziale skilla na pliki doczytywane skill waży 28,6 KB, a repozytorium RelAI 88,8 KB; decyzja człowieka 2026-09-24; od 3.7.0: 55 — suma liczy wyjście skrótu startu, najwyżej ok. 29 KB z konstrukcji; repozytorium RelAI 50,2 KB, trzynaście zmierzonych projektów 19,4–60,7 KB; decyzja człowieka 2026-10-28) |
| `CLAUDE <liczba> KB` | liczba całkowita | próg cząstkowy `CLAUDE.md` — **domyślnie 10** |
| `STATE <liczba> KB` | liczba całkowita | próg cząstkowy `docs/STATE.md` — **domyślnie 12** |
| `ryzyka <liczba> KB` (EN: `risks`) | liczba całkowita | próg sekcji ryzyk wraz z ostatnim wpisem — **domyślnie 12** |
| `zasady <liczba> KB` (EN: `rules`) | liczba całkowita | próg części „Zasady aktywne” w skrócie startu (indeks; bez indeksu cała sekcja albo — gdy skrót przekracza limit wyjścia — drogowskaz do jej odczytu) — **domyślnie 5** (do 3.6.0: 30; od 3.7.0: 5 — cel planu KONTEKST_STARTU dla indeksu, indeks repozytorium RelAI 3,6 KB; decyzja człowieka 2026-10-28) |
| `ustawienia <liczba> KB` (EN: `settings`) | liczba całkowita | próg tego pliku — **domyślnie 6** |
| `status <liczba> KB` | liczba całkowita | próg `STATUS.md` aktywnego planu — **domyślnie 10** |

To jest **jedyne źródło prawdy o domyślnym budżecie** — inne specyfikacje nie powtarzają tych
liczb. Człon pominięty znaczy „wartość domyślna": projekt, który niczego nie stroi, ma w komórce
samo `włączony`. Progi cząstkowe **nie sumują się do budżetu** i nie mają się sumować — 55 KB jest
sufitem całości, a progi cząstkowe wskazują winowajcę. Raport wyzwala **wyłącznie** przekroczenie
sumy: pozycja grubsza od swojego progu w projekcie mieszczącym się w budżecie nie odzywa się
w ogóle, bo inaczej cisza przestałaby cokolwiek znaczyć.

**Wartość przełącznika nierozpoznana → pomiar jest wyłączony** i pada o tym jedno zdanie. To ten
sam wyjątek co przy rotacji (L-0025): niepewność rozstrzyga się na korzyść bezczynności, ale
człowiek ma o tym wiedzieć.

**Brak wiersza w tabeli → cisza.** Projekt sprzed 1.6.0 nie zaczyna nagle mierzyć sam z siebie;
wiersz wnosi tam `/relai-update`. Milczenie jest tu bezpieczne, bo pomiar niczego nie pilnuje —
najgorszym skutkiem jest projekt, który nie wie, ile kosztuje jego start.

**Budżet i rotacja to dwa niezależne wyłączniki** i mają takie zostać. Rotacja wyłączona nie
wycisza pomiaru; budżet wyłączony nie wycisza rotacji.

Pozycji, której w projekcie nie ma (najczęściej `STATUS.md`, gdy nie ma aktywnego planu), **nie
liczy się jako zero** — wypada z sumy, a budżet zostaje bez zmian. Zwolnione KB są zapasem, nie
premią do rozdania między pozostałe progi.

Gdy dokument nie ma szukanego nagłówka (projekt po adopcji, nietypowa struktura), mierzony jest
**cały plik**, a raport mówi o tym wprost i nazywa pozycję. Wartość zawyżona z jawnym powodem jest
bezpieczna; wartość zgadnięta nie jest.

## Wiersz `Przegląd spraw człowieka` (od 1.7.0)

Sprawa z sekcji „Czeka na człowieka" dziennika (`SPEC_DZIENNIK.md`) starsza niż **`N` dni** jest
**przeterminowana** i wymusza decyzję na starcie sesji. Ten wiersz mówi, ile wynosi `N`, i jest
**wyłącznikiem** przeglądu. Powstaje przy inicjalizacji projektu oraz przy `/relai-update` projektu
z wcześniejszej wersji.

Powód jest mierzalny: sekcja „Czeka na człowieka" jest od 1.6.0 czytana przy każdym starcie, ale
nic nie patrzyło na **wiek** pozycji — sprawa mogła stać tam pół roku i nie wywołać ani jednego
pytania. Wykrycie wykonuje **hook startu sesji, nie skill** — ma działać przy każdym modelu i bez
wyzwalania czegokolwiek (L-0030). Poniżej progu wieku w kontekście startu nie pojawia się ani jeden
znak. Przegląd niczego nie zmienia w plikach sam — mówi i pyta.

Format komórki `Decyzja` jest sztywny, bo jest czytana maszynowo (L-0025) — kotwica na **początku**
komórki, człony rozdzielone `·`:

```
włączony · 30 dni
```

| Człon | Dozwolone wartości | Znaczenie |
|---|---|---|
| przełącznik (**pierwszy, obowiązkowy**) | `włączony` / `wyłączony` (EN: `on` / `off`) | `wyłączony` → nie liczysz nic i nie mówisz nic |
| `<liczba> dni` (EN: `<liczba> days`) | liczba całkowita | `N` — po ilu dniach sprawa jest przeterminowana; **domyślnie 30** |

To jest **jedyne źródło prawdy o wartości domyślnej `N`** — inne specyfikacje jej nie powtarzają.
Człon pominięty znaczy „wartość domyślna": projekt, który niczego nie stroi, ma w komórce samo
`włączony`. Sprawa jest przeterminowana, gdy jej wiek jest **większy** niż `N` — dokładnie `N` dni
jeszcze nie wystarcza.

**Wiek liczy się od daty pozycji**, czyli od dnia **pierwszego** wystąpienia sprawy. Pozycja
z dopiskiem `(data pierwotna nieznana)` niesie datę wyprowadzenia i wiek liczy się od niej —
nie zgadujesz daty i nie pomijasz pozycji. Pozycja, która nie niesie **żadnej** daty, nie ma wieku,
więc nie jest przeterminowana; mechanizm nie zgaduje (L-0025).

**Pytanie idzie partiami po cztery sprawy**, aż do wyczerpania listy, i każda sprawa ma trzy realne
wybory: zamknąć, odroczyć o kolejne `N` dni, rozstrzygnąć teraz. Procedura pytania mieszka
w adapterach (skill `relai-core`, reguła `relai-core.mdc`) — tutaj stoi tylko wartość i wyłącznik.
W sesji nieinteraktywnej pytania nie padają; zostaje sam raport.

**`N` jest jednocześnie okresem odroczenia.** Odpowiedź „zostawiam" dokłada przy pozycji adnotację
odroczenia z licznikiem (`SPEC_DZIENNIK.md`) i od tego dnia wiek przeterminowania liczy się **od
daty ostatniego odroczenia**, a nie od pierwszego wystąpienia. Wiek całkowity zostaje widoczny —
po trzecim odroczeniu raport mówi wprost, od ilu miesięcy sprawa jest odkładana.

**Wartość przełącznika nierozpoznana → przegląd jest wyłączony** i pada o tym jedno zdanie. To ten
sam wyjątek co przy rotacji i przy budżecie (L-0025): niepewność rozstrzyga się na korzyść
bezczynności, ale człowiek ma o tym wiedzieć.

**Brak wiersza w tabeli → cisza.** Projekt sprzed 1.7.0 nie zaczyna nagle pytać sam z siebie;
wiersz wnosi tam `/relai-update`. Tak samo cicho kończy się brak sekcji „Czeka na człowieka"
(projekt sprzed 1.6.0) — nie ma czego przeglądać.

**Przegląd i rotacja to dwa niezależne wyłączniki** i mają takie zostać. `Rotacja dokumentów:
wyłączona` **nie** wycisza przeglądu spraw człowieka, a wyłączony przegląd nie wycisza rotacji.
Powód: wyłączona rotacja znaczy „nie ruszaj moich plików", a sprawa czekająca miesiącami jest
problemem niezależnym od tego, czy projekt zgodził się na przenoszenie plików. To jest ta sama
zasada, co przy budżecie startu sesji, i dokładnie ta pomyłka, którą ten wiersz ma wykluczyć.

## Wiersz `Artefakty robocze` (od 1.8.0)

Katalogi robocze etapów (`.claude/relai/work/<TEMAT>/E<N>/`) i pliki tymczasowe projektu rosną
**poza Gitem**, więc `git status` o nich milczy i nikt ich nie widzi, dopóki ktoś nie spojrzy na
wolne miejsce na dysku. Ten wiersz mówi, **od ilu megabajtów** start sesji ma o tym powiedzieć,
i jest **wyłącznikiem** tego zdania oraz kroku **2a** rytuału zamknięcia sesji. Powstaje przy
inicjalizacji projektu oraz przy `/relai-update` projektu z wcześniejszej wersji.

Powód jest zmierzony: porządki w cudzym projekcie (2026-09-03) odsłoniły **~550 MB** artefaktów po
zamkniętych etapach — w katalogu roboczym i w `%TEMP%` — a punkt „brak plików tymczasowych"
specyfikacji promptu etapowego mówił wyłącznie o repozytorium. Wykrycie wykonuje **hook startu
sesji, nie skill** — ma działać przy każdym modelu i bez wyzwalania czegokolwiek (L-0030).

Format komórki `Decyzja` jest sztywny, bo jest czytana maszynowo (L-0025) — kotwica na **początku**
komórki, człony rozdzielone `·`:

```
włączone · 100 MB
```

| Człon | Dozwolone wartości | Znaczenie |
|---|---|---|
| przełącznik (**pierwszy, obowiązkowy**) | `włączone` / `wyłączone` (EN: `on` / `off`) | `wyłączone` → start sesji milczy i krok 2a nie pyta |
| `<liczba> MB` | liczba całkowita | próg sumy; **domyślnie 100 MB** |

To jest **jedyne źródło prawdy o wartości domyślnej progu** — inne specyfikacje jej nie powtarzają.
Człon pominięty znaczy „wartość domyślna": projekt, który niczego nie stroi, ma w komórce samo
`włączone`. Raport pada, gdy suma jest **większa** niż próg — dokładnie tyle jeszcze nie wystarcza.

**Sumę liczą wyłącznie kandydaci**, czyli pozycje, które wolno skasować. Katalog etapu **w toku**,
pozycja z markerem `# relai: zachowaj`, plik śledzony przez gita ani nic innego, co bramka
dokumentacyjna zatrzymała, nie podnosi sumy — nikt tego nie skasuje, więc podnoszenie progu przez
takie pozycje byłoby raportem, po którym nie ma czego zrobić.

**Start sesji kończy się na jednym zdaniu.** Dokładnie **jedna** linia `[RelAI artefakty robocze]`:
waga, liczba pozycji, próg, najwyżej **trzy** najcięższe pozycje z pochodzeniem, reszta jako liczba,
data pomiaru i propozycja `/relai-clean`. Hook niczego nie kasuje i o nic nie pyta.
W sesji nieinteraktywnej pada ta sama linia **bez** propozycji komendy.

**Start sesji nie czeka na pomiar.** Hook pokazuje ostatni zapisany wynik
(`.claude/relai/artefakty-start.json`, poza gitem), a nowy pomiar uruchamia w osobnym procesie, więc
liczby pochodzą z poprzedniego startu. Pierwszy start w projekcie milczy, bo wyniku jeszcze nie ma.
Kasowanie i „zachowaj” w `/relai-clean` odświeżają zapisany wynik od razu.

**Start sesji nie skanuje repozytorium.** Pomiar uruchamiany przy starcie obejmuje katalog roboczy i pliki tymczasowe; pełny
obraz — z plikami nieśledzonymi i ignorowanymi — daje dopiero komenda `/relai-clean`, bo
`git status --ignored` jest najdroższą częścią pomiaru, a pomiar idzie przy każdym starcie.

**Wartość przełącznika nierozpoznana → raport jest wyłączony** i pada o tym jedno zdanie
z wypisanymi dozwolonymi brzmieniami. To ten sam wyjątek co przy rotacji, budżecie i przeglądzie
spraw (L-0025): niepewność rozstrzyga się na korzyść bezczynności, ale człowiek ma o tym wiedzieć.

**Brak wiersza w tabeli → cisza.** Projekt sprzed 1.8.0 nie zaczyna nagle mówić sam z siebie;
wiersz wnosi tam `/relai-update`.

**Wyłączony wiersz wycisza wyłącznie start sesji i krok 2a.** Komenda `/relai-clean` działa zawsze,
bo jest jawnym wywołaniem człowieka, a punkt „katalog roboczy sprzątnięty" w weryfikacji etapu
działa zawsze, bo należy do definicji ukończenia etapu — nie do raportowania.

**Ten wyłącznik jest niezależny od pozostałych.** `Rotacja dokumentów: wyłączona` **nie** wycisza
raportu o artefaktach, a wyłączony raport nie wycisza rotacji ani przeglądu spraw. Rotacja dotyczy
ciężaru dokumentów czytanych przy starcie, ten wiersz — miejsca na dysku poza Gitem.

## Wiersz `Lista modeli` (od 1.9.0)

Lista modeli narzędzia (`.claude/relai/MODELE-<narzędzie>.md`) niesie w bloku maszynowym własną
datę — `list-date` — i ta data pada przy każdym pytaniu o model wykonawczy etapów. Do 1.8.x
**nikt jej z niczym nie porównywał**: nazwy sprzed kwartału wyglądały tak samo pewnie jak
dzisiejsze. Ten wiersz mówi, **po ilu dniach** start sesji ma o tym powiedzieć, i jest
**wyłącznikiem** tego zdania. Powstaje przy inicjalizacji projektu oraz przy `/relai-update`
projektu z wcześniejszej wersji.

**Przekroczony próg daje zdanie, nigdy połączenie.** Hook startu jest w całości lokalny i cichy;
sieć należy wyłącznie do komendy `/relai-models` wywołanej wprost przez człowieka, która pyta
o zgodę na ruch sieciowy przy każdym uruchomieniu. Odświeżenie listy bez zgody człowieka jest
zakazane także wtedy, gdy próg jest przekroczony od miesięcy.

Format komórki `Decyzja` jest sztywny, bo jest czytana maszynowo (L-0025) — kotwica na **początku**
komórki, człony rozdzielone `·`:

```
włączona · 30 dni
```

| Człon | Dozwolone wartości | Znaczenie |
|---|---|---|
| przełącznik (**pierwszy, obowiązkowy**) | `włączona` / `wyłączona` (EN: `on` / `off`) | `wyłączona` → start sesji milczy o wieku listy |
| `<liczba> dni` | liczba całkowita | próg wieku listy; **domyślnie 30 dni** |

To jest **jedyne źródło prawdy o wartości domyślnej progu** — inne specyfikacje jej nie powtarzają.
Człon pominięty znaczy „wartość domyślna": projekt, który niczego nie stroi, ma w komórce samo
`włączona`. Końcówka `-e` (`włączone` / `wyłączone`) jest przyjmowana na równi, bo tak brzmią trzy
wiersze obok, a literówka rodzaju gramatycznego wyciszyłaby mechanizm w ciszy. Do 3.11.x wartością
domyślną było 7 dni: krócej niż odstęp między zmianami nazw na liście, który od września do grudnia
2026 wynosił 2–6 tygodni. Projekt z liczbą wpisaną w wierszu zostaje przy swojej.

**Zdanie pada, gdy wiek listy jest większy niż próg** — dokładnie tyle jeszcze nie wystarcza.
Wiek liczy się w dniach od **późniejszej z dwóch dat** w bloku maszynowym: `list-date` (dzień,
w którym zmieniła się treść) i `checked-date` (dzień ostatniego sprawdzenia źródeł, także bez
zmian; zapisuje ją `/relai-models`). Bez linii `checked-date`, z datą nieczytelną albo z przyszłości
liczy się samo `list-date`. Liczona jest **ta lista, którą
kładzie hook wołający**: adapter podaje nazwę pliku, a rdzeń nazw narzędzi nie zna (Aneks A planu
REKOMENDACJA_MODELU). Projekt otwierany naprzemiennie w dwóch narzędziach ma dwie listy, dwie daty
i dwa niezależne wieki.

**Start sesji kończy się na jednym zdaniu.** Dokładnie **jedna** linia `[RelAI lista modeli]`:
nazwa pliku listy, jej data (i data sprawdzenia, gdy to ona się liczy), wiek w dniach, próg i propozycja `/relai-models`. Hook niczego nie
pobiera, niczego nie zapisuje i nie zostawia śladu w plikach — także w samej liście. W sesji
nieinteraktywnej pada ta sama linia **bez** propozycji komendy.

**Data nieczytelna, brak listy albo data z przyszłości → cisza.** Mechanizm milczy zamiast zgadywać:
`list-date: wczoraj` i data jutrzejsza znaczą to samo co brak listy w projekcie. To ta sama zasada
co przy dacie pozycji „Czeka na człowieka" (L-0025) — wieku, którego nie da się policzyć, nie ma.

**Wartość przełącznika nierozpoznana → przypomnienie jest wyłączone** i pada o tym jedno zdanie
z wypisanymi dozwolonymi brzmieniami. Ten sam wyjątek co przy rotacji, budżecie, przeglądzie spraw
i artefaktach: niepewność rozstrzyga się na korzyść bezczynności, ale człowiek ma o tym wiedzieć.

**Brak wiersza w tabeli → cisza.** Projekt sprzed 1.9.0 nie zaczyna nagle mówić sam z siebie;
wiersz wnosi tam `/relai-update`.

**Ten wyłącznik jest niezależny od pozostałych.** `Rotacja dokumentów: wyłączona` ani `Artefakty
robocze: wyłączone` **nie** wyciszają przypomnienia o liście, a wyłączone przypomnienie nie wycisza
żadnego z nich. Wyłączony wiersz nie dotyka też samej listy: zdanie o tym, **która** lista obowiązuje
w tej sesji, pada dalej — wycisza się wyłącznie zdanie o jej **wieku**. Komenda `/relai-models`
działa zawsze, bo jest jawnym wywołaniem człowieka.

## Wiersz `Tryb ciągły` (od 2.2.0)

Komenda `/relai-prompt` zamienia podyktowane zdanie w precyzyjny prompt, ale trzeba o niej
pamiętać — a pamięta się o niej wtedy, gdy już się jej nie potrzebuje. Ten wiersz daje tej samej
procedurze **drugie wejście**: przy włączonym trybie **każdy prompt merytoryczny** wraca najpierw
z propozycją i oryginałem obok, a wykonanie czeka na zgodę człowieka. Wiersz jest jednocześnie
**wyłącznikiem** tego zachowania i powstaje przy inicjalizacji projektu oraz przy `/relai-update`
projektu z wcześniejszej wersji.

**Nośnik jest zmierzony, nie założony** (2026-09-15): hook `UserPromptSubmit` **dokłada kontekst**
do tury i promptu **nie podmienia**, więc tryb stoi na regule wstrzykiwanej obok oryginału.
Koszt nośnika: **+110 tokenów wejścia** na turę merytoryczną (reguła 245 znaków). To jest koszt
**nośnika**, nie przeróbki — reguła każe przerobić prompt, a sama przeróbka kosztuje znacznie więcej.

**Pełny koszt jednej przeróbki** (pomiar 2026-09-24, wersja 2.6.0):

| Składnik | Ile | Etykieta |
|---|---|---|
| reguła wstrzykiwana do tury | 245 B, ok. 110 tokenów, przy każdej turze merytorycznej | FAKT (bajty `regula()`); tokeny z pomiaru 2026-09-15 |
| pierwsza tura sesji: pytanie o zgodę zamiast reguły | 809 B, raz na sesję | FAKT (bajty `regulaBramki()`) |
| procedura komendy `/relai-prompt` w kontekście sesji | 28,6 KB | FAKT (`wc -c`) |
| reguły czytane przez subagenta: `REGULY.md`, rusztowanie, nakładka rodziny, definicja agenta | 16,9 KB + do 9,4 KB + 4,7–6,8 KB + 7,4 KB | FAKT (rozmiary plików); ile z tego trafia do kontekstu w danym przebiegu — SZACUNEK |
| tura zgody człowieka | jedna wymiana więcej na każdy prompt: propozycja → zgoda → wykonanie | FAKT (procedura); czas i tokeny tej tury — SZACUNEK |

Razem: **rzędu 60 KB kontekstu, ok. 15–20 tys. tokenów, i jedna tura więcej** na każdy prompt
merytoryczny (SZACUNEK z sumy rozmiarów, przy ok. 3,5 bajta na token tekstu polskiego z markdownem).
Część składników idzie przez subagenta, więc nie obciąża kontekstu sesji — ale obciąża rachunek.

Format komórki `Decyzja` jest sztywny, bo jest czytana maszynowo (L-0025) — kotwica na **początku**
komórki:

```
włączony
```

| Człon | Dozwolone wartości | Znaczenie |
|---|---|---|
| przełącznik (**pierwszy, obowiązkowy**) | `włączony` / `wyłączony` (EN: `on` / `off`) | `wyłączony` → prompt idzie do wykonania nietknięty, a hook milczy |

Dalsza część komórki jest **opisem dla człowieka** i mechanizm jej nie czyta.

**Filtr pomijania jest częścią trybu, nie dodatkiem.** Nietknięte przechodzą: wywołania komend
(prompt zaczynający się od `/`), frazy sesji, krótkie potwierdzenia (`tak`, `ok`, `dalej`) oraz
pytania rozpoznane po **pierwszym słowie**. Nazwa komendy albo fraza sesji **w środku** zdania
z przerobki nie zwalnia — inaczej filtr połykałby zdania merytoryczne, a objawem byłaby cisza.

**Wartość przełącznika nierozpoznana → tryb wyłączony i cisza.** Ten sam wyjątek co przy rotacji,
budżecie, przeglądzie spraw, artefaktach i liście modeli, z jedną różnicą: tutaj **nie pada nawet
zdanie o nierozpoznanej wartości**. Tryb, który włączyłby się z literówki, byłby gorszy od jego
braku, a tryb, który z literówki zacząłby o sobie mówić, byłby hałasem w każdej turze.

**Brak wiersza w tabeli → cisza.** Projekt sprzed 2.2.0 nie zaczyna nagle przerabiać promptów;
wiersz wnosi tam `/relai-update`.

**Tryb działa w Claude Code.** W Cursorze i Codeksie komenda `/relai-prompt` działa normalnie,
a o braku trybu w tej wersji pada jedno zdanie przy pierwszym wywołaniu komendy w sesji.

**Ten wyłącznik jest niezależny od pozostałych** i od wiersza `Model optymalizatora`: tryb wyłączony
nie wycisza komendy, a komenda wywołana wprost działa niezależnie od wartości tego wiersza.

**Od 2.3.0 włączony wiersz nie wystarcza.** Mówi on, że tryb jest w tym projekcie **dostępny** —
o tym, czy ma działać w tej sesji, decyduje bramka zgody opisana niżej.

## Wiersze `Próg limitu` i `Próg limitu tygodnia` (od 2.9.0)

Pasek cache (`relai-cache-keeper`) pokazuje zużycie limitu 5 h i tygodniowego. Każde okno ma
**własny próg**: od ilu procent zużycia jego wskaźnik zmienia kolor na ostrzegawczy (glina) — bez
względu na to, ile jeszcze zostało — a po turze, gdy praca trwa, przychodzi karta „pracuję dalej /
zapisz pracę”. Limit 5 h jest funkcją podstawową; tygodniowy liczy się dopiero blisko wyczerpania
(Aneks C planu LIMIT_CHECKPOINT).

| Wiersz | Okno | Wartość domyślna | Typowe wybory |
|---|---|---|---|
| `Próg limitu` | 5 h | **90** | 85 / 90 / 95 |
| `Próg limitu tygodnia` | tydzień | **98** | 95 / 98 / 99 |

Oba wiersze są **opcjonalne**: nie powstają przy inicjalizacji ani przy `/relai-update`. Dopisujesz
wiersz tylko wtedy, gdy człowiek wybierze inny próg dla projektu — wartość domyślna nie trafia do
tabeli na zapas. Zapisuje je karta zasięgu (pasek cache, przycisk „Zmień” w zakładce Koszty panelu
albo `/cache limit-warn[-week]`), nigdy model z własnej inicjatywy.

```
| 2026-10-11 | Próg limitu | 85 |
| 2026-10-11 | Próg limitu tygodnia | 95 |
```

| Człon | Dozwolone wartości | Znaczenie |
|---|---|---|
| próg (**pierwszy, obowiązkowy**) | liczba całkowita **1–99**, opcjonalnie ze znakiem `%` (`85`, `85 %`) | od tego procentu zużycia okna jego wskaźnik ostrzega i przychodzi karta |

Dalsza część komórki po `·` jest **opisem dla człowieka** i mechanizm jej nie czyta.

**Nazwa w komórce `Czego dotyczy` jest całą komórką**, nie jej początkiem — zamknięta lista na okno:
`Próg limitu` (EN: `Limit threshold`) i `Próg limitu tygodnia` (EN: `Weekly limit threshold`).
Wiersz tygodnia nigdy nie jest czytany jako wiersz 5 h i odwrotnie; wiersz „Próg limitu dla API"
nie jest żadnym z nich i nic go nie czyta.

**Kolejność odczytu, osobno dla każdego okna — pierwszy poziom z poprawną wartością wygrywa:**

1. plik tej sesji `.claude/relai/limit/<id sesji>.json` — klucz `prog` (5 h) albo `progTydzien`
   (tydzień), np. `{"prog": 95, "progTydzien": 99, "data": "RRRR-MM-DD", "zrodlo": "sesja"}`; zapis
   jednego okna zachowuje klucz drugiego; plik innej sesji nie jest czytany,
2. wiersz okna w `docs/USTAWIENIA.md` projektu,
3. ten sam wiersz w `~/.claude/relai/USTAWIENIA.md` (warstwa globalna, niżej),
4. wartość domyślna okna: **90** albo **98**.

Kolejność jest ta sama co przy zgodzie optymalizatora (sesja → projekt → globalnie). Ustawienie
pluginu w `$.store` **nie jest poziomem odczytu** (Aneks B). `/cache` i zakładka Koszty pokazują
próg razem ze **źródłem**: `85 % (ta sesja)`, `95 % (ten projekt)`, `90 % (domyślny)`.

**Zasięg zapisu wybiera człowiek kartą** — „Ta sesja” / „Ten projekt” (tylko w projekcie RelAI) /
„Wszystkie projekty” / „Nie zapisuj”; „Nie zapisuj” i zamknięcie karty nie zmieniają niczego.
„Pracuję dalej” na karcie po turze podnosi próg okna o 5 punktów (najwyżej 99) **wyłącznie w pliku
sesji**; przy progu 99 karta tego okna już nie przychodzi, zostaje kolor.

**Wartość spoza 1–99, ułamek albo nieliczba → poziom pomijany**, rozstrzyga następny. Wiersz pod
nagłówkiem „Ustawienia wycofane" nie rozstrzyga nigdy. Brak danych limitów (klucz API, konto bez
subskrypcji, pierwsza tura) → wskaźnik „brak danych" bez koloru ostrzegawczego, bez względu na próg.

**Reset, na który czeka zapisana praca**, bierze się z okna 5 h, a z tygodnia wyłącznie wtedy, gdy
przekroczony jest próg tygodnia (sam albo razem z 5 h — wtedy blokuje tydzień).

**Te wiersze są niezależne od ustawienia `/cache limit N`** (`maxLimitPercent`): tamto zatrzymuje
podtrzymanie cache, te ostrzegają o pracy. Żaden nie zmienia drugiego.

Czytają je: pasek cache (`cache-keeper/hooks/limit.ts` przez `core/panel/limit-threshold.mjs`) przy
starcie sesji, co 30 s, przy `/cache` i przy każdym pomiarze limitów; panel `relai-panel` przy
otwarciu zakładki Koszty (ten sam czytnik rdzenia); hooki pluginu `relai` przez
`core/process/threshold.js` — test parytetu trzyma obie implementacje przy tych samych fixturach,
dla obu okien.

## Wiersz `Humanizacja` (od 3.1.0)

Komenda `/relai-humanize` zwraca tekst bez nawyków pisarskich AI obok oryginału. Jak chce z niej
korzystać człowiek — w których zakresach sama, jakim tonem w którym rodzaju tekstu, czy z jego
profilem stylu — mówi ten wiersz. Zapisuje go **wywiad przy pierwszym wywołaniu** (pokaz na próbce
i dwa okna pytań), a zmienia `/relai-humanize ustawienia` (wywiad od nowa) albo `on` / `off`.
Model nie dopisuje go z własnej inicjatywy i nie edytuje ręcznie: wiersz i plik sesji pisze skrypt
`humanize-mode.js` (kopia w `.claude/relai/tools/`).

```
| 2026-10-14 | Humanizacja | włączona · zakresy: dokumenty, czat · pokaz: notka · ton: czat=rzeczowy · profil: tak · profil w: czat, wiadomości |
```

**Nazwa w komórce `Czego dotyczy` jest całą komórką:** `Humanizacja` (EN: `Humanization`).
„Humanizacja tekstu" nie jest tym wierszem i nic go nie czyta.

Komórka `Decyzja` jest czytana maszynowo: stan na **początku** komórki, dalsze człony rozdzielone
`·`, każdy w postaci `klucz: wartość`, zamknięte listy brzmień. Ogonki są opcjonalne przy odczycie
(`wlaczona` = `włączona`); skrypt zapisuje formę z ogonkami.

| Człon | Dozwolone wartości (PL / EN) | Znaczenie | Brak członu |
|---|---|---|---|
| stan (**pierwszy, obowiązkowy**) | `włączona` / `wyłączona` (`on` / `off`) | tryb ciągły działa w zakresach niżej albo komenda działa tylko na żądanie | — |
| `zakresy` (`scopes`) | lista z `dokumenty`, `czat`, `zewnętrzne` (`docs`, `chat`, `external`) albo `brak` (`none`) | gdzie tryb ciągły działa sam: dokumenty w `docs/`, odpowiedzi w czacie, teksty na zewnątrz (commit, opis PR, wiadomość o wydaniu, README) | `brak` |
| `pokaz` (`display`) | `notka` / `dwie wersje` (`note` / `two versions`) | w dokumentach: poprawka od razu z jedną linią o liczbie wzorców albo zmienione akapity obok oryginału i „tak”; czat zawsze bez akceptacji | `dwie wersje` |
| `ton` (`tone`) | pary `rodzaj=ton`: rodzaje `formalne`, `robocze`, `czat`, `zewnętrzne`; tony `staranny`, `rzeczowy`, `swobodny`, `wg odbiorcy` (EN: `formal`, `working`, `chat`, `external`; `careful`, `matter-of-fact`, `casual`, `by reader`) | odstępstwa od przypisania wbudowanego: formalne → staranny, robocze → rzeczowy, czat → swobodny, zewnętrzne → wg odbiorcy | przypisanie wbudowane |
| `profil` (`profile`) | `tak` / `nie` (`yes` / `no`) | czy przepisanie korzysta z profilu stylu autora (`~/.claude/relai/STYL.md`, nadpisanie projektowe `docs/zasoby/STYL.md` tylko na prośbę) | `nie` |
| `profil w` (`profile in`) | lista z `czat`, `wiadomości`, `robocze`, `formalne` (`chat`, `messages`, `working`, `formal`) | rodzaje tekstu, w których profil działa; commit, opis PR i README nigdy | `czat, wiadomości` |

Skrypt zapisuje człon `ton` tylko z odstępstwami, a `profil w` tylko przy `profil: tak`.

**Kolejność odczytu — pierwsza warstwa, w której wiersz jest, rozstrzyga:**

1. plik tej sesji `.claude/relai/humanizacja/<id sesji>.json` z polem `wartosc` (ta sama komórka),
   np. `{"wartosc": "wyłączona · zakresy: brak · pokaz: notka · profil: nie", "data": "RRRR-MM-DD"}`;
   identyfikator z `CLAUDE_CODE_SESSION_ID`, plik innej sesji nie jest czytany; plik uszkodzony
   (nie JSON, brak pola `wartosc`) jest pomijany jak brak pliku — pisze go wyłącznie skrypt, więc
   uszkodzenie nie jest wyborem człowieka,
2. wiersz w `docs/USTAWIENIA.md` projektu,
3. ten sam wiersz w `~/.claude/relai/USTAWIENIA.md`,
4. brak w każdej warstwie → wywiad przy pierwszym wywołaniu w sesji interaktywnej; w sesji
   nieinteraktywnej komenda działa na żądanie z tonem wbudowanym i niczego nie zapisuje.

**Stan spoza listy → cisza w tej warstwie:** tryb ciągły nie działa, komenda używa tonu wbudowanego
bez profilu i mówi jednym zdaniem, który plik ma wartość spoza listy. Niższa warstwa **nie**
rozstrzyga w zastępstwie — literówka w projekcie nie może włączyć trybu z ustawień globalnych.
Pojedynczy element spoza listy (np. `zakresy: dokumenty, wszystko`) jest pomijany, reszta działa.
Wiersz pod nagłówkiem „Ustawienia wycofane" nie rozstrzyga nigdy.

**Zapis:** w wybranej warstwie, istniejący wiersz przepisany w miejscu z nową datą, nowy dopisany
na końcu pierwszej tabeli; reszta pliku bez zmian, końce linii jak w pliku. Zasięg `ten projekt`
tylko w projekcie RelAI; brak pliku globalnego → plik z tabelą `| Data | Czego dotyczy | Decyzja |`.
`on` / `off` zmieniają wyłącznie stan w warstwie, która rozstrzyga w tej chwili.

**Tryb ciągły działa w Claude Code.** W Cursorze i Codeksie wywiad nie pyta o zakresy (stan
`wyłączona`, `zakresy: brak`), a ton, pokaz i profil działają w komendzie tak samo.

**Kto czyta który zakres.** Hook `humanize-continuous` czyta wiersz przez `humanize-mode.js`
(te same trzy warstwy, identyfikator sesji z pola `session_id` zdarzenia). Brak wiersza, stan
`wyłączona` albo stan spoza listy → hook nie dokłada do kontekstu ani bajtu.

| Zakres | Zdarzenie | Co trafia do kontekstu |
|---|---|---|
| `czat`, `zewnętrzne` | `UserPromptSubmit`, przy każdym prompcie poza pustym i powiadomieniem systemowym | reguła ASCII 349–549 B (zmierzone 2026-10-14; najdłuższa przy obu zakresach, tonie `wg odbiorcy` i profilu): które teksty, ton z wiersza, ściąga `.claude/relai/humanize/SKROT.md` (5,3 KB, czytana raz w sesji, gdy model pisze tekst z zakresu), profil tylko w rodzajach z `profil w` |
| `dokumenty` | `PostToolUse` po `Write`, `Edit`, `MultiEdit` pliku `.md` lub `.txt` w `docs/` | reguła ok. 760 B: popraw prozę tego pliku, rodzaj i ton, strażnik faktów przed zapisem; `notka` — zapis od razu i jedna linia z liczbą wzorców, `dwie wersje` — zmienione akapity obok oryginału i „tak” |

Reguła po zapisie pada **raz na plik w turze**: stan tej sesji pisze hook (nie model), jeden
znacznik na plik tworzony atomowo w `.claude/relai/humanizacja-tura/<id sesji>/`. Turę zaczyna
nowe polecenie człowieka; „tak”, inne krótkie potwierdzenie i powiadomienie systemowe tury nie
zaczynają, więc zapis wersji zaakceptowanej po „dwóch wersjach” nie dostaje reguły drugi raz.
Katalogi starsze niż tydzień sprząta ten sam hook. Bez identyfikatora sesji hook po zapisie milczy.

**Wyłączenia w hooku**, nie tylko w regule: pliki spoza `docs/`, pliki inne niż `.md` i `.txt`
(HTML w `docs/` — decyzja 2026-10-14), `docs/archiwum/`, `PLAN.*` planu, którego `STATUS.md` w tym
samym folderze nie ma pogrubionego statusu `**DO AKCEPTACJI**` w linii metrycznej (brak
`STATUS.md` liczy się jak plan zamrożony), `docs/DECYZJE.md`, `PROMPT_*.md`, `SPEC_*`, `CLAUDE.md`
i `AGENTS.md` oraz ścieżka ze znakiem spoza ASCII, apostrofem, tyldą albo znakiem sterującym
(ścieżka trafia do polecenia strażnika w apostrofach).

**Z optymalizatorem (H6):** w `hooks.json` hook `prompt-mode` stoi przed `humanize-continuous`
i w transkrypcie reguła optymalizatora pada pierwsza (pomiar 2026-10-14). Kolejność wykonania
hooków jednej grupy nie jest gwarantowana, więc nic od niej nie zależy: optymalizator rozstrzyga,
który prompt zostanie wykonany, a humanizacja dotyczy prozy odpowiedzi i nie obejmuje propozycji
ani oryginału z `/relai-prompt` (mówi to reguła).

## Wiersze `Zakres testów` i `Mapa testów` (od 3.11.0)

Zasady zakresu testów (procedura `relai-core/test-scope.md`, skrót w zdaniu hooka startu) obowiązują
każdy projekt RelAI z testami, w każdym profilu (aneks do D-25). Te dwa wiersze ich nie włączają —
są wyłącznikiem, progiem delegacji i zapisem odmowy mapy.

```
| 2026-12-19 | Zakres testów | włączony · delegacja: od 2 sekcji |
| 2026-12-19 | Mapa testów | docs/TESTY.md |
```

**Nazwa w komórce `Czego dotyczy` jest całą komórką:** `Zakres testów` (EN: `Test scope`), `Mapa
testów` (EN: `Test map`). Komórka `Decyzja` jest czytana od **początku**, człony rozdzielone `·`,
zamknięte listy brzmień; ogonki opcjonalne przy odczycie (`wlaczony` = `włączony`).

| Wiersz | Wartość (PL / EN) | Znaczenie |
|---|---|---|
| `Zakres testów` | `włączony · delegacja: od N sekcji` (`on · delegation: from N sections`) | ocenę wpływu robi subagent od N sekcji dotkniętych; poniżej — sesja |
| `Zakres testów` | `włączony · delegacja: zawsze` / `· delegacja: nigdy` (`always` / `never`) | subagent przy każdej zmianie / nigdy |
| `Zakres testów` | `wyłączony` (`off`) | procedura zakresu nie obowiązuje; komenda testów jak w wersjach sprzed 3.11.0 (`done-check.md`, tabela w Kroku 1) |
| `Mapa testów` | `docs/TESTY.md` | mapa istnieje (`SPEC_TESTY.md`) |
| `Mapa testów` | `brak` (`none`) | człowiek odmówił mapy; propozycja szkicu mapy nie wraca |

**Brak wiersza albo wartość spoza listy:** `Zakres testów` działa jak `włączony · delegacja: od 2
sekcji`; brak `Mapa testów` znaczy „mapa jest, jeśli plik istnieje”. Wiersz z wartością
nierozpoznaną nie wyłącza zasad — wyłącza je wyłącznie `wyłączony`.

**Kiedy powstają:** `Zakres testów` — przy pierwszym kodzie w projekcie z testami (razem z wierszem
`Podejście do testów` w profilu `app`, bez osobnego pytania) albo przy `/relai-update` projektu,
który ma testy. `Mapa testów` — gdy człowiek przyjmie albo odrzuci szkic mapy. Wiersz
`Podejście do testów` mówi, kiedy test powstaje pierwszy; te dwa wiersze — które testy się
uruchamia.

## Wiersz `Słownik rzemiosła` (od 4.2.0)

Skill `craft-anchors` — fachowe zwroty i kontrole dla obrazów, filmów i ekranów aplikacji — jest
w RelAI opcjonalny. Ten wiersz mówi, czy projekt go ma. Kopia skilla w katalogu skilli projektu jest
pamięcią podręczną wiersza: hook startu sesji i narzędzie niżej uzgadniają ją z nim same.

```
| 2026-12-28 | Słownik rzemiosła | włączony |
```

**Nazwa w komórce `Czego dotyczy`:** `Słownik rzemiosła` (EN: `Craft vocabulary`). Komórka
`Decyzja` jest czytana od **początku**, zamknięta lista brzmień, ogonki opcjonalne przy odczycie:

| Wartość (PL / EN) | Znaczenie |
|---|---|
| `włączony` (`on`) | w projekcie leży kopia skilla, poza gitem; start sesji ją odświeża |
| `wyłączony` (`off`) | kopii nie ma; pytanie nie wraca |

**Worktree (Claude Code, od 4.2.1).** W głównym folderze projektu z gitem włączony słownik dopisuje
też linię `.claude/skills/craft-anchors/` do `.worktreeinclude`: aplikacja desktopowa przenosi wtedy
kopię do nowego worktree przed startem sesji i skill jest na liście od pierwszej tury. Wyłączenie
usuwa tę jedną linię, a pusty po niej plik znika; cudze linie zostają bez zmian. Plik jest widoczny
w gicie, commit należy do człowieka.

**Brak wiersza** znaczy, że nikt jeszcze nie odpowiedział: nic się nie kopiuje. **Wartość spoza
listy** → cisza: niczego nie kopiuje i niczego nie usuwa. Wiersz projektu wygrywa z wierszem
w `~/.claude/relai/USTAWIENIA.md`; literówka w projekcie nie uruchamia wartości globalnej.

**Wiersz zapisuje wyłącznie narzędzie**, nigdy edycja ręczna modelu — razem z wierszem robi albo
usuwa kopię:

```
node .claude/relai/tools/craft-vocabulary.js status
node .claude/relai/tools/craft-vocabulary.js on --narzedzie claude-code
node .claude/relai/tools/craft-vocabulary.js off
```

Wartość `--narzedzie` to narzędzie tej sesji: `claude-code` w Claude Code, `codex` w Codeksie,
`cursor` w Cursorze. Wynik to JSON na stdout; kod 0 — zrobione, 1 — błąd zapisu, 2 — odmowa przed
zapisem, przy 1 i 2 powód stoi w polu `blad`. Polecenia nie powtarzasz i wiersza nie dopisujesz sam.

| W wyniku | Co mówisz człowiekowi |
|---|---|
| pole `wskazowka` | jej treść: od kiedy skill jest widoczny (w Claude Code nowy `.claude/skills/` widać po `/reload-skills` albo w nowej sesji) |
| `kopia.co` = `cudzy-katalog` | wiersz zapisany, ale w `kopia.katalog` leży własny skill człowieka o tej nazwie i RelAI go nie rusza |
| pole `worktree` | `dopisana` albo `usunieta`: zmieniła się jedna linia w `.worktreeinclude` i czeka na commit człowieka; `blad`: słownik działa, a linii nie udało się zmienić (powód w `worktreeBlad`) |
| `usuniete` po `off` | które kopie zniknęły; w trwającej sesji skill może jeszcze stać na liście, wywołanie da `Unknown skill` |

### Pytanie — jedno na projekt

Pada w trzech miejscach: po wygenerowaniu struktury nowego projektu, po `/relai-adopt`
i w `/relai-update`. Jest **osobne** od trzech pytań startowych (aneks do D-20).

1. `status` → `zrodlo` inne niż `brak` (`projekt` albo `globalnie`) → **nie pytasz i nic nie
   mówisz**, także przy wartości spoza listy. Brak pliku narzędzia → nie pytasz; zada je
   `/relai-update`.
2. Sesja nieinteraktywna → nie pytasz i **nie zapisujesz wiersza**; brak odpowiedzi nie jest
   odpowiedzią „nie”.
3. Jedno pytanie w języku projektu (AskUserQuestion, dwie opcje, bez rekomendacji):

   | | Polski | English |
   |---|---|---|
   | Pytanie | Dołączyć do projektu słownik rzemiosła, czyli skill do lepszych grafik i interfejsów? | Add the craft vocabulary to this project, a skill for better graphics and interfaces? |
   | Tak | w projekcie powstaje kopia skilla `craft-anchors`, poza gitem; wyłączysz ją zdaniem „wyłącz słownik rzemiosła” | a copy of the `craft-anchors` skill is placed in the project, outside git; “turn off the craft vocabulary” removes it |
   | Nie | nic nie powstaje i pytanie nie wraca; włączysz go zdaniem „włącz słownik rzemiosła” | nothing is added and the question does not come back; “turn on the craft vocabulary” adds it |

4. „Tak” → `on`, „nie” → `off`; **obie** odpowiedzi zapisują wiersz. Człowiek pominął pytanie →
   nie zapisujesz nic.

Zmiana zdania: frazy „włącz słownik rzemiosła” / „turn on the craft vocabulary” i „wyłącz słownik
rzemiosła” / „turn off the craft vocabulary”, a w Claude Code także przycisk w zakładce „Pomoc”
panelu `relai-panel`.

## Wiersze warstwy globalnej (od 2.3.0)

Dwa wiersze mieszkają **wyłącznie** w `~/.claude/relai/USTAWIENIA.md`, bo dotyczą człowieka i jego
maszyny, a nie projektu. `Próg limitu` i `Próg limitu tygodnia` (od 2.9.0) mają tu swoje odpowiedniki globalne obok
wiersza projektowego — opis na końcu tej sekcji. Nie powstają przy inicjalizacji ani przy `/relai-update` — zapisuje je
odpowiedź na pytanie zadane w momencie, w którym sprawa jest realna. Brak wiersza jest
**normalnym stanem**, nie brakiem do uzupełnienia.

### `Zgoda na optymalizator`

Bramka trybu ciągłego. Tryb dotyka **każdego** promptu merytorycznego, a wiersz `Tryb ciągły` w
projekcie bywa zgodą sprzed tygodni — więc pierwszy taki prompt w sesji wraca pytaniem o cztery
opcje: **ta sesja** / **nie pytaj więcej** / **nie** / **nie i nie pytaj więcej**. Zgoda sesyjna trafia do
`.claude/relai/zgoda-promptu/<id sesji>.json` (od 2.3.1 osobny plik na sesję; plik `zgoda-promptu.json` z 2.3.0 czytany dalej) związana z identyfikatorem sesji (nie przecieka do następnej),
trwała — do tego wiersza.

Od KONTEKST_STARTU E3 bramka ma **dwa kroki**: pierwsze okno pyta wyłącznie o zgodę, a pytanie
o model optymalizatora i zasięg pada osobno, dopiero po „tak” — i nie pada, gdy model jest znany
z wiersza `Model optymalizatora` z członem `· nie pytaj` albo z pola `"model"` w pliku zgody tej
sesji (zasięg `ta sesja`). Po „nie” nie pada żadne kolejne pytanie.

```
| 2026-09-15 | Zgoda na optymalizator | tak · przypomnienie co 30 dni |
| 2026-11-09 | Zgoda na optymalizator | nie |
```

| Człon | Dozwolone wartości | Znaczenie |
|---|---|---|
| przełącznik (**pierwszy, obowiązkowy**) | zamknięta lista: `tak` / `nie` (EN: `yes` / `no`); czytane też dawne brzmienia `udzielona` / `cofnięta` (EN: `granted` / `revoked`). Inne brzmienie = brak wiersza, bramka pyta | `tak` → bramka nie pyta, tryb działa; `nie` → trwała odmowa: tryb ciągły milczy we wszystkich projektach mimo włączonego wiersza projektowego i bramka nie pyta |
| próg przypomnienia | `przypomnienie co N dni` (EN: `reminder every N days`) | domyślnie **30**; start sesji przypomina o zgodzie raz po przekroczeniu progu |

**Data w pierwszej komórce jest datą udzielenia zgody** — od niej liczy się próg. Zgoda z datą
nieczytelną żyje dalej, tylko nigdy o sobie nie przypomni: zgadywanie daty byłoby gorsze od ciszy.

**Decyzja sesyjna ma pierwszeństwo w obie strony:** „nie w tej sesji" wycisza tryb mimo zgody na
stałe, „tak w tej sesji" włącza go mimo jej braku. Trwała odmowa: czwarta opcja bramki albo
`/relai-prompt off --globalnie`; przy `nie` przypomnienia na starcie nie ma. Powrót do pytania
w każdej sesji: usunięcie wiersza.

### `Propozycja RelAI poza projektem`

Plugin jest instalowany w zakresie **użytkownika**, więc skill `relai-core` widzi każdy folder na
maszynie i w każdym proponuje założenie struktury. Tryb gościa (D-21) zamyka temat w **jednym**
folderze; ten wiersz zamyka go we wszystkich naraz.

```
| 2026-09-15 | Propozycja RelAI poza projektem | nie proponuj |
```

| Człon | Dozwolone wartości | Znaczenie |
|---|---|---|
| przełącznik (**pierwszy, obowiązkowy**) | `proponuj` / `nie proponuj` (EN: `offer` / `do not offer`) | `nie proponuj` → w folderze **bez** markera RelAI hook startu wypisuje jedną linię wyciszającą skill, a skill nie proponuje ani inicjalizacji, ani adopcji |

**Wartość spoza listy i brak wiersza znaczą `proponuj`** — wyciszenie wymaga jawnej decyzji
człowieka, a nie literówki w pliku ustawień. Wiersz **nie dotyka** projektów z markerem
`Wersja RelAI`: tam rytuał startu sesji działa bez zmian. Pytanie o niego pada raz — po odmowie
inicjalizacji, razem z markerem trybu gościa.

### `Próg limitu` i `Próg limitu tygodnia` (warstwa globalna, od 2.9.0)

Te same wiersze, te same komórki i te same reguły co w sekcji „Wiersze `Próg limitu` i `Próg limitu tygodnia`" wyżej — tylko
zasięg inny: próg obowiązuje w **każdym** projekcie na tej maszynie, który nie ma własnego wiersza
ani pliku sesji. W kolejności odczytu stoi **po** wierszu projektowym.

```
| 2026-10-11 | Próg limitu | 90 |
```

Brak wiersza jest normalnym stanem. Zapis z wyboru człowieka w zasięgu „globalnie" tworzy plik
`~/.claude/relai/USTAWIENIA.md` z tabelą, gdy pliku jeszcze nie ma; istniejący wiersz jest
przepisywany w miejscu z nową datą, nie dublowany.

## Rotacja ustawień (od 1.7.0)

Do 1.6.1 ten plik nie miał **żadnej** drogi wyjścia: polityka jest append-only, a sekcja
„Ustawienia wycofane" przenosiła wiersze w obrębie tego samego pliku — czyli porządkowała
czytelność, nie ciężar. Plik jest czytany przy **każdym** starcie sesji, więc rósł w każdej z nich.
Zmierzone `FAKT` (2026-09-01): `docs/USTAWIENIA.md` PolyFlow ważył **29,4 KB przy progu 6 KB**,
z czego sekcja „Ustawienia wycofane" **5,0 KB** (16 wierszy) — i nie odzywał się żaden mechanizm,
bo plik nie miał progu z adresem egzekwowania. Ten sam pomiar mówi drugą rzecz i ta specyfikacja
mówi ją wprost: rotacja zabiera stamtąd **5,0 KB z 23,4 KB nadmiaru**, bo pozostałe 24,4 KB to
wiersze **obowiązujące** — te odchudza wyłącznie zwięzłość komórki `Decyzja`.

**Kiedy rusza — dwa warunki naraz:**

1. plik przekracza swój **próg cząstkowy** (`ustawienia` z wiersza `Budżet startu sesji`,
   domyślnie 6 KB),
2. w sekcji „Ustawienia wycofane" stoi choć jeden wiersz, który **wolno** przenieść.

Wyzwalaczem pozostają **dwa wejścia rotacji** (`SPEC_ARCHIWUM.md`): rytuał zamknięcia sesji i start
sesji. Rotacja ustawień nie jest trzecim wejściem i **nie dokłada własnego komunikatu** (L-0049).

**Co schodzi:** wiersze sekcji „Ustawienia wycofane", wszystkie naraz, do
`docs/archiwum/ustawienia/USTAWIENIA_<data-rotacji>.md`, bajt w bajt, procedurą dwufazową z sumą
kontrolną. Pod tabelą sekcji zostaje **jedna** linia-odsyłacz na rotację.

**Czego nie ruszasz nigdy — czternaście wierszy, z nazwy:**

| Wiersz | Dlaczego zostaje |
|---|---|
| `Profil projektu` | czytają go hooki `profile-rules` i `config-protection` |
| `Rotacja dokumentów` | czyta go procedura rotacji |
| `Budżet startu sesji` | czyta go pomiar warstwy startowej **i ta rotacja** — próg `ustawienia` stoi w tym wierszu |
| `Przegląd spraw człowieka` | czyta go przegląd spraw przeterminowanych |
| `Artefakty robocze` | czyta go raport startu sesji i krok 2a rytuału zamknięcia |
| `Lista modeli` | czyta go przypomnienie o wieku listy modeli w hooku startu sesji |
| `Tryb ciągły` | czyta go hook `prompt-mode` przy KAŻDYM prompcie sesji |
| `Próg limitu` | czyta go pasek cache przy starcie sesji, co 30 s, przy `/cache` i przy każdym pomiarze limitów |
| `Próg limitu tygodnia` | jak `Próg limitu` — próg drugiego okna |
| `Humanizacja` | czyta go `/relai-humanize`; bez niego komenda wraca do wywiadu, o który człowiek już raz odpowiedział |
| `Zakres testów` | czyta go procedura zakresu testów; bez niego próg delegacji wraca do domyślnego, a wyłączenie znika |
| `Mapa testów` | wartość `brak` zamyka propozycję mapy; bez niej propozycja wraca, choć człowiek już odmówił |
| `Słownik rzemiosła` | czyta go hook startu sesji; bez niego kopia skilla przestaje się odświeżać, a pytanie wraca |
| `Język projektu` | rozstrzyga język dokumentów i nazwy plików archiwum |

Zostają **niezależnie od wieku** i niezależnie od tego, czy ktoś przeniósł je do sekcji „Ustawienia
wycofane". Wiersz `Budżet startu sesji` jest tu przypadkiem najostrzejszym: jego przeniesienie
skasowałoby próg, który tę rotację uruchamia — mechanizm zjadłby własny wyzwalacz i zamilkł
w ciszy.

**Czego nie ruszasz poza tym:** wierszy **żywej** tabeli (niosą decyzję obowiązującą, więc nie są
historią), nagłówka sekcji i wiersza nagłówkowego tabeli, linii `Wersja RelAI:`.

**Sekcja „Ustawienia wycofane" zostaje w tej specyfikacji** i zostaje w plikach projektów.
Rozdzielenie „co obowiązuje" od „co obowiązywało" jest wartością samo w sobie — zmienia się
wyłącznie to, że **ciężar zdejmuje odtąd archiwum**, a nie sama przeprowadzka w obrębie pliku.

**Plik ponad progiem bez sekcji „Ustawienia wycofane" albo z sekcją pustą** → nie rotujesz i nie
mówisz nic ponad linią raportu startu. Plik jest wtedy gruby wierszami **obowiązującymi**, a te
odchudza zwięzłość wiersza (sekcja „Wiersz to jedna decyzja, jednym zdaniem"), nie archiwum.

Przykład pliku archiwum i żywej sekcji po rotacji: `SPEC_ARCHIWUM.md`, „Przykład — plik archiwum
ustawień".

## Katalog progów (od 1.7.0)

Ten katalog jest **rejestrem, nie drugim źródłem prawdy**: wartości domyślne zostają tam, gdzie
mieszkały dotąd, a kolumna „Gdzie mieszka wartość" prowadzi do nich. Powód powstania jest
zmierzony: `docs/LEKCJE.md` tego repozytorium ważył 52 260 B przy progu 50 KB, a sekcja „Lekcje
zwinięte" 35 787 B przy progu 30 KB `FAKT` (2026-09-01) — **żaden mechanizm nie odezwał się ani
razu**, bo raport startu patrzył wyłącznie na sumę warstwy startowej. **Próg nieujęty w katalogu
nie ma właściciela.**

Katalog mieszka tutaj, a nie w osobnej specyfikacji, bo `docs/USTAWIENIA.md` jest już adresem
wszystkich wierszy czytanych maszynowo i miejscem, do którego człowiek idzie, gdy chce próg
zmienić — osobny plik byłby drugim miejscem do zapomnienia.

| Próg | Domyślnie | Gdzie mieszka wartość | Kto go czyta | Po przekroczeniu | Adres egzekwowania |
|---|---|---|---|---|---|
| suma warstwy startowej | 55 KB (`CLAUDE.md`, wyjście skrótu startu, skill i pliki dopisane do rytuału w sumie) | wiersz `Budżet startu sesji` (ta specyfikacja) | hook startu sesji (`startCost`) | raport `[RelAI budzet startu]`, najwyżej sześć linii | **jest** — hook startu |
| `CLAUDE.md` | 10 KB | wiersz `Budżet startu sesji`; ten sam limit opisuje `SPEC_CLAUDE_MD.md` | hook startu sesji | wymieniony w raporcie jako pozycja ponad progiem cząstkowym | **jest** — hook startu (tylko wewnątrz raportu) |
| tabela „Stan prac” w `CLAUDE.md` — liczba wierszy | 5 wierszy | `SPEC_CLAUDE_MD.md` (bez strojenia) | hook startu sesji (`dokumentyPonadProgiem`, przy włączonej rotacji) | wiersze planów zamkniętych do `STATE.md`; linia `[RelAI progi dokumentow]` | **jest** — raport startu; regułę niosą rytuał „Na koniec” i zamknięcie planu |
| `docs/STATE.md` — waga części skrótu startu (cztery sekcje) | 12 KB | wiersz `Budżet startu sesji` | hook startu sesji | jw. | **jest** — hook startu (tylko wewnątrz raportu) |
| część `ryzyka` skrótu startu: tabela ryzyk bez „Mitygacji” + ostatni wpis | 12 KB | wiersz `Budżet startu sesji` (człon `ryzyka`) | hook startu sesji | jw. | **jest** — hook startu (tylko wewnątrz raportu) |
| „Zasady aktywne” w skrócie startu (indeks) — waga | 30 KB | wiersz `Budżet startu sesji` (człon `zasady`) | hook startu sesji | jw. | **jest** — hook startu (tylko wewnątrz raportu) |
| `docs/USTAWIENIA.md` | 6 KB | wiersz `Budżet startu sesji` | hook startu sesji **+ rotacja ustawień** (od 1.7.0) | jw.; dodatkowo wiersze sekcji „Ustawienia wycofane" → `docs/archiwum/ustawienia/`; linia `[RelAI progi dokumentow]` | **jest** — rytuał zamknięcia (krok 2) i raport startu |
| `STATUS.md` aktywnego planu | 10 KB | wiersz `Budżet startu sesji` | hook startu sesji | jw. | **jest** — hook startu (tylko wewnątrz raportu) |
| `docs/DZIENNIK.md` — waga | 150 KB | `SPEC_ARCHIWUM.md`, strojenie w wierszu `Rotacja dokumentów` | rotacja + hook startu sesji (od 1.7.0) | rotacja najstarszych wpisów do archiwum; w raporcie linia `[RelAI progi dokumentow]` | **jest** — rytuał zamknięcia (krok 2) i raport startu |
| `docs/LEKCJE.md` — waga (bez sekcji „Zasady aktywne”, aneks D-88) i liczba | 40 lekcji albo 50 KB | `SPEC_ARCHIWUM.md`, strojenie w wierszu `Rotacja dokumentów` | rotacja + hook startu sesji (od 1.7.0) | rotacja najstarszych lekcji do archiwum; linia `[RelAI progi dokumentow]` | **jest** — rytuał zamknięcia (krok 2) i raport startu |
| `docs/STATE.md` — liczba linii | 300 linii | `SPEC_ARCHIWUM.md`, strojenie w wierszu `Rotacja dokumentów` | rotacja + hook startu sesji (od 1.7.0) | `STATE.md` pisany zwięźlej, bez archiwum; linia `[RelAI progi dokumentow]` | **jest** — rytuał zamknięcia (krok 2) i raport startu |
| sekcja „Stan otwartych ryzyk" — sama | próg cząstkowy `ryzyka`, 12 KB | wiersz `Budżet startu sesji` | rotacja ryzyk + hook startu sesji (od 1.7.0) | wiersze ryzyk `ZAMKNIĘTE` do `docs/archiwum/ryzyka/`; linia `[RelAI progi dokumentow]` | **jest** — rytuał zamknięcia (krok 2) i raport startu |
| sekcja „Lekcje zwinięte" | 30 KB | `SPEC_LEKCJE.md`, sekcja „Kompresja" | hook startu sesji (od 1.7.0) | przeniesienie zwiniętych lekcji do `docs/archiwum/lekcje/`; linia `[RelAI progi dokumentow]` | **jest** — raport startu |
| sekcja „Zasady aktywne" — liczba pozycji | 15 pozycji | `SPEC_LEKCJE.md` | rytuał zamknięcia sesji | jedno zdanie w podsumowaniu: ile pozycji, jaki limit, co z tym zrobić | **jest** — krok 1 rytuału zamknięcia, **jedyny**; do raportu startu nie wchodzi (L-0036) |
| komórka „Mitygacja" ryzyka | 800 znaków | `SPEC_DZIENNIK.md` | model w kroku 2 rytuału zamknięcia (od 1.7.0) oraz człowiek komendą z `SPEC_DZIENNIK.md` | historia komórki → `docs/archiwum/ryzyka/MITYGACJE_<data>.md`, w żywej komórce cytat ostatniego zdania i odsyłacz; **wiersz zostaje** | **jest** — rytuał zamknięcia (krok 2), gdy sekcja ryzyk jest ponad swoim progiem |
| wiek sprawy „Czeka na człowieka" | 30 dni | wiersz `Przegląd spraw człowieka` (ta specyfikacja) | hook startu sesji (`sprawyPrzeterminowane`) | wymuszone pytanie partiami po cztery | **jest** — hook startu, własny blok i własny wyzwalacz |
| suma artefaktów roboczych (katalog roboczy + pliki tymczasowe) | 100 MB | wiersz `Artefakty robocze` (ta specyfikacja) | hook startu sesji (`artefaktyRobocze`) **i krok 2a rytuału zamknięcia** | jedna linia `[RelAI artefakty robocze]` z propozycją `/relai-clean`; w kroku 2a pytanie o grupy i kasowanie po „tak" | **jest** — hook startu, własny blok i własny wyzwalacz; drugi adres to krok 2a rytuału zamknięcia |
| wiek listy modeli narzędzia (późniejsza z dat `list-date` i `checked-date` w `.claude/relai/MODELE-<narzędzie>.md`) | 30 dni | wiersz `Lista modeli` (ta specyfikacja) | hook startu sesji (`wiekListyModeli`) | jedna linia `[RelAI lista modeli]` z propozycją `/relai-models`; nigdy połączenie sieciowe | **jest** — hook startu, własny blok i własny wyzwalacz |
| zużycie limitu planu, okno 5 h | 90 % | wiersz `Próg limitu` (ta specyfikacja; projekt, warstwa globalna, plik sesji) | pasek cache `relai-cache-keeper` (`limit.ts`) i `core/process/threshold.js` (od 2.9.0) | wskaźnik limitu 5 h w kolorze ostrzegawczym (glina); karta po turze, gdy praca trwa | **jest** — pasek cache, przy każdym pomiarze limitów |
| zużycie limitu planu, tydzień | 98 % | wiersz `Próg limitu tygodnia` (jak wyżej) | jak wyżej | wskaźnik limitu tygodnia w kolorze ostrzegawczym; karta po turze; reset tygodnia na karcie i pasku | **jest** — jak wyżej, własny próg okna |
| propozycja kompresji lekcji | 25 wpisów `AKTYWNA`, 30 KB pliku albo kwartał | `SPEC_LEKCJE.md`, sekcja „Kompresja" | model przy rytuale zamknięcia | propozycja kompresji tematycznej, nigdy wykonanie po cichu | **brak automatu** — propozycja modelu |
| cel rotacji (nie próg) | 60% progu, liczone na wadze całkowitej żywego pliku (D-88) | `SPEC_ARCHIWUM.md` | rotacja | ile pozycji zabrać w jednym przebiegu | nie dotyczy — to cel, nie warunek odezwania się |

**Czego katalog nie obejmuje, świadomie:** wielkości **nietykalności** (dziesięć najnowszych wpisów,
dwadzieścia najnowszych lekcji) — nic ich nie „przekracza", więc nie są progiem, tylko dolną
granicą osiągalną; liczb orientacyjnych z innych specyfikacji („typowo 5–10 pozycji", „typowo 3–6
pozycji") — te nie mają mechanizmu i mieć nie mają; wartości historycznych, opisanych jako
zastąpione (dawny limit `CLAUDE.md` w liniach — sekcja „Dawniej" w `SPEC_CLAUDE_MD.md`).

**Czego katalog nie robi:** nie dokłada ani jednego nowego progu i nie zmienia żadnej wartości.
Kolumna „Adres egzekwowania" ma być jedynym miejscem, gdzie widać, że próg istnieje, ale nikt go
nie liczy. Od 1.7.0 (E5) taki wiersz został **jeden** — propozycja kompresji lekcji, świadomie
bez automatu, bo jest propozycją dla człowieka, nie operacją. Limit 800 znaków komórki
„Mitygacja" adres dostał; przez cztery wersje był przykładem progu, który istniał wyłącznie
w zdaniu.

**Dwa wyzwalacze raportu startu, rozłączne w komunikacie (od 1.7.0).** Raport odzywa się przy
przekroczeniu **sumy** warstwy startowej (jak od 1.6.0) **albo** gdy dokument czy sekcja przekracza
**własny** próg rotacji. Te progi się nie sumują: dokument nad progiem rotacji jest osobnym faktem
i dostaje osobną linię — jedna linia o budżecie, jedna o dokumentach, nigdy jedno zdanie o obu.
Każda wymieniona pozycja niesie **nazwę procedury**, która ją odchudza; pozycja bez procedury nie
wchodzi do listy. Wypisywane są najwyżej **trzy** pozycje, a reszta jako jawna liczba. Limit sześciu
linii całego raportu zostaje, a **projekt w normie dostaje zero znaków** — cisza poniżej progu jest
nienaruszalna.

Część „dokumenty ponad progiem" ma **wyłącznik rotacji**, nie budżetu: `Rotacja dokumentów:
wyłączona` albo wartość nierozpoznana wycisza ją w całości (raport budżetu działa dalej), a
wyłączony budżet jej **nie** wycisza — dokument nad progiem rotacji odezwie się nawet w projekcie,
który pomiar warstwy startowej ma wyłączony. To ta sama niezależność wyłączników, co przy
przeglądzie spraw człowieka.

## Polityka aktualizacji

- **Append.** Nowa preferencja to nowy wiersz z datą, nie edycja starego.
- Zmiana wcześniejszej decyzji: nowy wiersz z dzisiejszą datą **i** przeniesienie poprzedniego do
  „Ustawienia wycofane" z powodem. Historia ustaleń nie znika.
- Wpis powstaje **natychmiast** po tym, jak użytkownik coś rozstrzygnął — nie na koniec sesji.
- Aktualizacja pluginu → zmiana wyłącznie linii `Wersja RelAI:` (i wiersz w tabeli, jeśli
  aktualizacja zmieniła coś, na co użytkownik się zgodził).

## Co tu trafia, a co nie

**Trafia:** język, git, profil, sposób prowadzenia planów, podejście do testów, model wykonawczy
etapów, lokalizacja backupów, rotacja dokumentów, budżet startu sesji, przegląd spraw człowieka,
zgody na wyjątki od reguł domyślnych, wybrany kierunek designu.

**Nie trafia:** decyzje architektoniczne i produktowe („nie proponuj ponownie") — te idą do
`docs/DECYZJE.md`; lekcje z korekt — do `docs/LEKCJE.md`; stan prac — do `STATE.md`.

## Zakazy

- Zero sekretów, tokenów i haseł — także jako „ustawienie" (D-42). Zapisujesz **nazwę** zmiennej
  środowiskowej i miejsce, gdzie trzymany jest sekret, nigdy wartość.
- Nie usuwasz wierszy z tabeli. Rotacja ustawień usunięciem nie jest: przenosi wiersze **wycofane**
  bajt w bajt i zostawia po nich linię-odsyłacz z sumą kontrolną.
- Nie przenosisz do archiwum wierszy wypisanych z nazwy w sekcji „Rotacja ustawień" — także
  wtedy, gdy stoją w „Ustawieniach wycofanych".
- Nie zmieniasz brzmienia linii `Wersja RelAI:` — jest wykrywana dosłownie.

## Przykład (projekt polski)

```markdown
# USTAWIENIA — Parkly

Wersja RelAI: 1.8.0 · zainicjowano: 2026-08-07

Rejestr wyborów użytkownika dla tego projektu. Każdy wpis: data, czego dotyczył, decyzja.
Odpowiedź raz udzielona nie wraca jako pytanie.

| Data | Czego dotyczy | Decyzja |
|---|---|---|
| 2026-08-07 | Język projektu | Polski — dokumentacja PL, kod i identyfikatory EN, commity conventional EN |
| 2026-08-07 | Git | Repo lokalne + zdalne na GitHub (prywatne) |
| 2026-08-07 | Profil projektu | app (Next.js + PostgreSQL) |
| 2026-08-07 | Rotacja dokumentów | włączona |
| 2026-08-07 | Budżet startu sesji | włączony |
| 2026-08-07 | Przegląd spraw człowieka | włączony · 30 dni |
| 2026-08-07 | Artefakty robocze | włączone · 100 MB |
| 2026-08-07 | Lista modeli | włączona · 30 dni |
| 2026-08-12 | Podejście do testów | Testy krytycznych ścieżek, bez pełnego TDD |
| 2026-08-14 | Format planów | Interaktywny HTML dla planów głównych; `STATUS.md` i prompty etapowe w Markdown |
| 2026-08-14 | Szablon planu HTML | Nadpisanie lokalne w `docs/zasoby/HTML_PLAN/` — ma pierwszeństwo przed wersją z pluginu (D-58) |
| 2026-08-20 | Lokalizacja backupów | `D:\Backupy\Projekty` |
```

Trzy pierwsze wiersze to jedno zdanie każdy. Wiersze `Profil projektu`, `Rotacja dokumentów`,
`Budżet startu sesji` i `Przegląd spraw człowieka` wyglądają na dłuższe i **takie mają zostać** —
to składnia, nie proza.
Wiersz „Szablon planu HTML" pokazuje wzorzec skracania: rozstrzygnięcie zostaje, a „zmieniona
paleta i krój nagłówków, bo domyślna kolorystyka nie przechodziła u klienta" mieszka w `D-58`
w `docs/DECYZJE.md`.
