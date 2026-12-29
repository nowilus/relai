# Nakładka rodziny `claude`

overlay-date: 2026-12-22

Uzupełnienie [REGULY.md](../REGULY.md) i [SZABLONY.md](../SZABLONY.md) dla modelu docelowego,
którego pozycja na liście narzędzia (`.claude/relai/MODELE-<narzędzie>.md`) ma `family: claude`.
Rdzeń obowiązuje dalej w całości; nakładka mówi, **jak** to samo powiedzieć temu modelowi. Regułę
rdzenia zastępuje tylko tam, gdzie nazywa ją wprost.

**Jak czytasz zakres reguły.** `rodzina` — reguła obowiązuje przy każdym modelu z `family: claude`.
`nazwa z listy: X, Y` — reguła obowiązuje **wyłącznie** wtedy, gdy model docelowy ma na liście jedną
z tych nazw (pole przed pierwszym `|`); alias tego nie rozstrzyga, bo ten sam alias u innego
dostawcy wskazuje inny model. Dwie reguły o tym samym temacie → wygrywa ta z nazwą.

**Każda reguła ma źródło i datę odczytu.** Reguła bez nich nie wchodzi do tego pliku. Linia
`overlay-date` to data ostatniego odczytu źródeł — hook startu mówi, gdy jest starsza niż 30 dni.
Nazwa w zakresie musi stać na którejś liście modeli pluginu; pilnuje tego kontrola wydania.
Numery C9 i C10 są wycofane razem z modelami, których dotyczyły, i nie wracają.

---

## Reguły rodziny

### C1 — Sekcje w tagach XML

Zakres: rodzina.
Rusztowanie z `SZABLONY.md` przepisujesz tak, że każda sekcja stoi we własnym tagu: kontekst
w `<context>`, zadanie w `<task>`, zakres w `<scope>`, ograniczenia w `<constraints>`, warunek
odbioru w `<done_when>`, granice działania w `<boundaries>`. Treść sekcji zostaje ta sama; zmienia
się tylko opakowanie.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices · odczyt 2026-12-22

### C2 — Materiał przed zadaniem

Zakres: rodzina.
Długi materiał wejściowy (wklejony tekst, dokument, wynik narzędzia) stoi **na początku** promptu,
przed zadaniem i ograniczeniami; samo polecenie zamyka prompt. Kilka dokumentów — każdy w
`<document>` z `<source>` i `<document_content>`. Dostawca podaje do 30% lepszą jakość w swoich
testach, najwięcej przy wielu dokumentach naraz.
Przy takim materiale reguła **zastępuje** w `REGULY.md` miejsce „w pierwszej jednej trzeciej
promptu”: przy bloku kontekstu i w punkcie 2 „Kontroli przed oddaniem”. Jedną trzecią liczysz wtedy
od końca materiału: blok kontekstu i najtwardsze ograniczenia stoją zaraz za nim. Bez długiego
materiału obowiązuje reguła ogólna.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices · odczyt 2026-12-22

### C3 — Zwykły ton zamiast wersalików nacisku

Zakres: rodzina.
Nie wzmacniasz polecenia wersalikami ani słowami „KRYTYCZNE", „MUSISZ", „NIGDY" — piszesz je zwykłym
zdaniem („Użyj X, gdy…"). Nowsze modele traktują nacisk dosłownie i stosują polecenie tam, gdzie
nie było potrzebne. Źródło wiąże to wprost z modelami 4.5 i 4.6; dla rodziny 5.x strona tego nie
powtarza, więc reguła stoi na tej samej zasadzie ogólnej.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices · odczyt 2026-12-22

### C4 — Zakres i długość wprost przy wąskim zadaniu

Zakres: rodzina.
Przy zadaniu wąskim dopisujesz zdanie o zakresie („zrób to, o co proszę, w zamierzonym zakresie;
bez dodatkowych funkcji i poprawek poza nim") i długość dokumentu wprost, gdy wynikiem jest tekst.
Model bierze zakres dosłownie — „każda sekcja, nie tylko pierwsza" trzeba napisać.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5 · odczyt 2026-12-22
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5 · odczyt 2026-12-22

### C5 — Frontend: konkretne wzorce do unikania

Zakres: rodzina.
Prompt o wyglądzie interfejsu nie mówi „unikaj generycznego wyglądu AI" — takie zdanie zamienia
jeden domyślny styl na inny. Wymieniasz konkretne wzorce do pominięcia (np. kremowe tło, numerowane
etykiety sekcji „01/02/03", przyciski w kształcie pigułki) albo podajesz specyfikację wyglądu.
Wzorce bierzesz z oryginału albo z dokumentów projektu; nie dopisujesz własnych bez markera.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5 · odczyt 2026-12-22
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5 · odczyt 2026-12-22

### C6 — Raport w pracy agentowej (domyślnie dla rodziny)

Zakres: rodzina.
Zamiast „po każdym kroku meldujesz" prosisz o krótkie podsumowanie wykonanej pracy po zakończeniu
zadania z użyciem narzędzi. Reguły z nazwą (C7, C11, C12) mówią więcej o meldunkach swoich modeli
i przy nich idą przed tą regułą.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices · odczyt 2026-12-22

## Reguły z nazwą modelu

### C7 — Opus 5.6: zdanie zamiaru i podsumowanie

Zakres: nazwa z listy: Opus 5.6.
Raport w pracy agentowej to zamiar podany przed pierwszym krokiem (jego postać i meldunki w trakcie:
C12) i krótkie podsumowanie na końcu. Dostawca opisał to przy poprzedniej wersji tego modelu i każe
zostawić przy obecnej prompty, które na niej działały.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5 · odczyt 2026-12-22
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6 · odczyt 2026-12-22

### C8 — Opus 5.6: bez zdań „pomyśl dokładnie"

Zakres: nazwa z listy: Opus 5.6.
Nie dopisujesz „pomyśl dokładnie", „przemyśl to krok po kroku" — model sam decyduje, ile myśleć.
Takie zdanie w oryginale usuwasz i mówisz o tym w zdaniu podsumowującym. Źródło opisuje to przy
poprzedniej wersji modelu, dla promptów systemowych czatu; na obecną przechodzi tak jak C7.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5 · odczyt 2026-12-22
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6 · odczyt 2026-12-22

### C11 — Fable 5.2: meldunki zamawiane wprost

Zakres: nazwa z listy: Fable 5.2.
O meldunki prosisz wprost: jedna linia zamiaru przed startem, krótkie meldunki w trakcie,
podsumowanie, które da się przeczytać bez reszty (co znaleziono, co zrobiono, co dalej). Zdanie
tłumiące meldunki („zachowaj wszystkie ustalenia na koniec") usuwasz.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2 · odczyt 2026-12-22
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-1 · odczyt 2026-12-22

### C12 — Opus 5.6 i Sonnet 5.6: plan przed pierwszym narzędziem

Zakres: nazwa z listy: Opus 5.6, Sonnet 5.6.
Model potrafi zacząć od narzędzi, zanim powie, co zrobi. Przy pracy z narzędziami prosisz o plan
w 1–2 zdaniach przed pierwszym użyciem narzędzia i o krótką wiadomość, gdy zaczyna nową większą
część pracy, zmienia plan albo uruchamia coś wolnego. Zwykłe pytanie bez pracy na plikach tego nie
dostaje.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6 · odczyt 2026-12-22
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6 · odczyt 2026-12-22

### C13 — Opus 5.6: pełny zapis tylko tam, gdzie jest potrzebny

Zakres: nazwa z listy: Opus 5.6.
Model pisze zwięźlej i dokument, który ma być pełnym zapisem, bywa zbyt skrótowy. Gdy wynikiem jest
audyt, przekazanie projektu albo przegląd prawny, dopisujesz: bez docelowej liczby słów i stron,
punkty zwięzłe, ale żaden nie zostaje pominięty, streszczenie krótkie. Przy innych zadaniach tego
nie dopisujesz: wynik rośnie o 25–35%, a dostawca odradza ten dopisek domyślnie. Oryginał z twardym
limitem słów też go nie dostaje — wtedy działa samo C14. Źródło nazywa
przegląd prawny; audyt i przekazanie to decyzja RelAI.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6 · odczyt 2026-12-22

### C14 — Opus 5.6: twardy limit słów z celem poniżej

Zakres: nazwa z listy: Opus 5.6.
Wyłącznie gdy oryginał podaje twardy limit słów albo znaków: limit zostaje, a obok dopisujesz cel ok.
70% jego wartości, bo model lekko limity przekracza. Długość orientacyjna („krótko", „około
strony") celu nie dostaje.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6 · odczyt 2026-12-22

### C15 — Opus 5.6: dopracowanie prac wizualnych zamawiane wprost

Zakres: nazwa z listy: Opus 5.6.
Strona, grafika albo scena wychodzi prosta, dopóki prompt nie poprosi o więcej. Obok wzorców z C5
dopisujesz prośbę o dopracowanie wyglądu i mówisz, co ma być dopracowane. Oryginał prosi o szkic
albo prostą wersję → nie dopisujesz.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6 · odczyt 2026-12-22

### C16 — Opus 5.6: kto wykonuje pracę, którą model szacuje

Zakres: nazwa z listy: Opus 5.6.
Szacunki czasu zakładają zwykle, że pracę robi model. Prompt o harmonogram, wycenę albo pracochłonność
mówi wprost, że wykonują ją ludzie, gdy tak wynika z oryginału. Nie wynika → to pytanie, nie domysł.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6 · odczyt 2026-12-22

### C17 — Sonnet 5.6: najmniejsza zmiana i rozsądne założenie

Zakres: nazwa z listy: Sonnet 5.6.
Dopisujesz, że model robi najmniejszą zmianę, która w całości spełnia prośbę, a przy drobnej
niejasności przyjmuje rozsądne założenie i nazywa je w wyniku, zamiast zadawać serię pytań. Bramki
„zatrzymaj się i zapytaj" z rdzenia zostają bez zmian.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6 · odczyt 2026-12-22

### C18 — Sonnet 5.6: granica wyszukiwań w zadaniu badawczym

Zakres: nazwa z listy: Sonnet 5.6.
Przy zadaniu opartym na wyszukiwaniu w sieci dopisujesz: kilka wyszukiwań naraz, a odpowiedź powstaje,
gdy każda jej część ma dobre źródło. Gdy odpowiedź jest z natury trudna do znalezienia, granicy nie
dopisujesz, bo model kończy wtedy szukanie za wcześnie.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6 · odczyt 2026-12-22

### C19 — Sonnet 5.6: format wyniku podany wprost

Zakres: nazwa z listy: Sonnet 5.6.
Listę model stosuje prawie wyłącznie na prośbę. Wynik ma być listą, tabelą albo krokami → prompt mówi
to wprost.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6 · odczyt 2026-12-22

### C20 — Haiku 5.5: nazwana kontrola końca pracy

Zakres: nazwa z listy: Haiku 5.5.
Model zgłasza czasem zmianę jako gotową bez sprawdzenia. `<done_when>` przy pracy na plikach nazywa
konkretną kontrolę do uruchomienia przed raportem: testy projektu, kontrolę typów, budowę albo samą
zmienioną komendę. Kontrola samej składni i taka, która się nie uruchomiła, nie liczy się; gdy żadnej
nie da się wykonać, model mówi której i dlaczego. Komendy nie ma w oryginale ani w projekcie →
dopisujesz ją z markerem dopowiedzenia.
Źródło: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5 · odczyt 2026-12-22
