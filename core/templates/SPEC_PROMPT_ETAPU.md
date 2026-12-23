# SPEC — `docs/plany/<TEMAT>/PROMPT_ETAP_N.md`

Zawartość: Rola · Odbiorca · Kiedy powstaje (generacja LAZY — D-34) · Struktura pliku — dziewięć elementów w stałej kolejności · Zasady wspólne · Zakazy · Przykład (projekt polski, plan PLATNOSCI, etap E2 z E4).

Specyfikacja dla LLM (D-60). Nie kopiuj tego pliku. Wygeneruj `PROMPT_ETAP_N.md` **w języku
projektu** (nazwa pliku stała: `PROMPT_ETAP_N.md`, gdzie `N` to numer etapu bez zer wiodących —
`PROMPT_ETAP_1.md`, `PROMPT_ETAP_10.md`), obok `PLAN.md` i `STATUS.md` w folderze planu.

## Rola

Prompt etapowy to **cała pamięć, jaką dostanie świeża sesja**. Etap wykonuje się w nowej sesji, bez
kontekstu poprzedniej: agent nie wie, co zrobiono wczoraj, czego nie wolno ruszać i po czym poznać,
że skończył. Prompt musi mu to dać w jednym pliku.

Stąd wymóg **samowystarczalności** (D-34): po przeczytaniu promptu i wymienionych w nim plików agent
ma komplet — nie musi szukać, zgadywać ani pytać o rzeczy, które są już rozstrzygnięte.

Format: **Markdown** (D-32 — dokument czysto agentowy; interaktywny HTML jest dla planów czytanych
przez człowieka).

## Odbiorca

Agent w świeżej sesji, model wskazany w `STATUS.md` planu. Człowiek czyta ten plik najwyżej raz,
żeby sprawdzić, co się wydarzy — więc język ma być zwięzły i konkretny, a nie tłumaczący.

## Kiedy powstaje (generacja LAZY — D-34)

| Moment | Co powstaje |
|---|---|
| Akceptacja planu | `PROMPT_ETAP_1.md` — pierwszy i jedyny w tym momencie |
| Rytuał „Na koniec" etapu N | `PROMPT_ETAP_N+1.md`, jeszcze w tej samej turze co zamknięcie etapu N |
| Start sesji, gdy etap `GOTOWY DO STARTU` nie ma promptu | siatka bezpieczeństwa dogenerowuje brakujący po zgodzie użytkownika |

**Nie generujesz promptów na zapas.** Prompt etapu N+2 pisany dzisiaj opisywałby stan wyjściowy,
którego nie znasz — a to jest dokładnie ta jedna rzecz, której prompt nie ma prawa zmyślić.

Etap zamknięty bez wygenerowanego promptu następnego etapu **nie jest ukończony** (D-34).

## Struktura pliku — dziewięć elementów w stałej kolejności

### 1. Nagłówek

`# PROMPT_ETAP_N — <zwięzły tytuł etapu>` — tytuł mówi, co powstanie, nie „Etap 4".

### 2. Linia metryczna

Jedna linia, elementy oddzielone `•`:

- `Plan: <TEMAT>`
- `Etap: **EN z EM**` (M = liczba etapów w planie)
- `Wygenerowano: <data> (autor: <model>, w rytuale „Na koniec" etapu N-1)`
- `Wykonawca: **<model>**` — **przepisany z linii metrycznej `STATUS.md`**, dosłownie. Gdy plan
  różnicuje model per etap („złożone etapy: Opus, mechaniczne: Haiku"), wpisujesz model właściwy
  **dla tego etapu** i w nawiasie skąd wynika. Po nazwie modelu stoi **zalecany poziom wysiłku**
  (`/effort <poziom>` w Claude Code) — z tabeli etapów planu, a gdy plan go nie podaje,
  punkt startowy modelu wykonawczego z listy modeli narzędzia; bez listy albo bez pola `effort`
  przy modelu — `medium`. Narzędzie bez takiego ustawienia → element pomijasz.

### 3. Kontrola modelu

Blockquote z numerem decyzji, jeśli model jest decyzją zamrożoną. Bramka porównuje **klasę**, nie
nazwę: zdanie niesie wymaganą klasę i nazwę modelu razem, przy nazwie — datę listy, z której
nazwa pochodzi, i mówi sesji, gdzie sprawdzić klasę własnego modelu:

> **Kontrola modelu:** ten etap wymaga modelu klasy **<klasa>**; w tym narzędziu: **<nazwa>** (lista
> modeli z dnia `<list-date>`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-<narzędzie>.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `<poziom>` (<powód jednym zdaniem>).

Trzy przypadki są te same co w karcie startu `/relai-stage`: model **słabszej klasy** niż wymagana
zatrzymuje pracę przed pierwszym zapisem; model tej samej albo wyższej klasy pracuje — ta sama albo
wyższa klasa nie jest rozjazdem, tylko różnicą, o której sesja mówi jednym zdaniem; model spoza
listy nie jest blokowany, bo lista mówi, co jest, a nie kto ma prawo pracować. Dotąd bramka
zatrzymywała pracę przy każdej różnicy nazwy, także na modelu tej samej klasy (audyt promptów,
znalezisko S7).

Poziom w kontroli modelu jest ten sam co w linii metrycznej; powód mówi, dlaczego etap potrzebuje
więcej albo mniej niż punkt startowy modelu, a gdy jest mu równy — że to on. Frazy „Zalecany poziom `/effort`:” nie przeredagowujesz — czyta ją
mod `relai-effort`.

Nazwa i data pochodzą z listy modeli narzędzia (`.claude/relai/MODELE-<narzędzie>.md`, pole
`list-date`); która lista obowiązuje — mówi zdanie hooka startu, nie własne rozpoznanie narzędzia.
**Listy nie ma → zdanie zostaje przy samej klasie**, bez zmyślonej nazwy i bez daty; sama klasa
wystarcza, żeby sesja wiedziała, czy została uruchomiona właściwie.

Sekcja obowiązkowa nawet wtedy, gdy model jest ten sam we wszystkich etapach. Świeża sesja nie wie,
na czym została uruchomiona.

### 4. Co przeczytać na start

Nagłówek sekcji: **Co przeczytać na start (w tej kolejności)**, pod nim tabela `Plik | Po co`,
a pod tabelą zdanie, dosłownie:

> W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

Lista mówi, od czego zacząć, a nie czego nie wolno otworzyć: model, który stosuje zakazy dosłownie,
brał dawny dopisek zamykający listę za zakaz doczytania pliku potrzebnego w trakcie etapu (audyt
promptów, znalezisko S8).

Zasady doboru:

- **Pozycji tyle, ile trzeba, i ani jednej więcej** — 6–10 to typowy rozmiar (SZACUNEK). Lista
  dłuższa niż kilkanaście pozycji znaczy, że zakres etapu jest za szeroki.
- Przy dokumencie długim **wskaż sekcję**, nie plik: „`docs/DZIENNIK.md` — sekcja »Stan otwartych
  ryzyk« + ostatni wpis", nie „`docs/DZIENNIK.md`".
- Kolumna „Po co" mówi, **co agent ma stamtąd wziąć**, nie czym ten plik jest.
- Zawsze obecne: `CLAUDE.md`, `PLAN.md` (sekcje właściwe dla tego etapu), pliki, które etap
  będzie zmieniał, oraz wiersz `docs/LEKCJE.md` z **numerami** zasad aktywnych do doczytania
  („pełne brzmienie zasad 1 i 3”). Sekcji „Zasady aktywne” i tabeli ryzyk nie wpisujesz jako
  lektury: indeks zasad i tabelę ryzyk niesie skrót startu (`start-digest.js`), który świeża
  sesja uruchamia w rytuale startu (D-15, Aneks A).
- **Zakaz** wpisywania „przejrzyj repo", „zapoznaj się z kodem" — to nie jest pozycja do przeczytania.

### 5. Decyzje już podjęte — nie otwierasz ich ponownie

Lista punktowa. Każdy punkt: rozstrzygnięcie **plus numer decyzji** (`D-NN`) albo źródło (aneks,
lekcja, wpis w dzienniku).

Ta sekcja jest tarczą przed najczęstszym marnotrawstwem świeżej sesji: przeprojektowaniem czegoś,
co zostało uzgodnione trzy sesje wcześniej. Wpisujesz tu wyłącznie decyzje **dotykające tego etapu**
— rejestr decyzji w całości jest w `docs/DECYZJE.md` i agent nie ma go czytać na starcie.

Ostatni punkt sekcji zawsze wyznacza **granicę zakresu**: co należy do etapów następnych i czego
w tym etapie robić nie wolno („hooki to E5 — nie obiecuj ich; szablon HTML: E6").

### 6. Stan wyjściowy — co realnie zastajesz

**Stan faktyczny repozytorium, nie stan planowany.** Piszesz go w chwili zamykania etapu N-1, więc
masz go przed oczami; prompt pisany „z planu" prowadzi świeżą sesję na pliki, których nie ma.

Zawiera:

- jedno zdanie o wersji/stanie produktu i o rzeczach zmienionych od poprzedniego etapu, w tym
  **zmianach warunków pracy** (np. „plugin jest zainstalowany", „testy odpalasz komendą X"),
- **drzewko albo listę plików** istotnych dla etapu, z jednolinijkowym opisem zawartości każdego,
- akapit **„Czego jeszcze nie ma"** — dokładnie to, co ten etap ma dowieźć,
- **numery zasad aktywnych do doczytania i numery ryzyk etapu** — po jednej linii, bez treści:
  „Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie): 1, 3.” i „Ryzyka etapu: R3, R5
  (wiersze w tabeli skrótu startu).” Zasadę wybierasz, gdy jej wyzwalacz z indeksu trafia
  w zakres etapu; żadna nie trafia → „Zasady do doczytania: brak”. Projekt bez indeksu liczy
  numery tak samo — skrót pokazuje wtedy całą sekcję. Odpisu sekcji „Zasady aktywne” nie
  wklejasz: indeks niesie skrót startu, a odpis rośnie razem z rejestrem (`FAKT`, audyt RelAI
  2026-11-09: prompt etapu 44 569 B, z czego odpis zasad 27 503 B).

### 7. Zakres etapu

**Sekcja otwiera się linią z katalogiem roboczym etapu**, przed pierwszym punktem zakresu, w tym
kształcie (ścieżka podstawiona, nie opisana):

> **Katalog roboczy tego etapu: `.claude/relai/work/<TEMAT>/E<N>/`.** Wszystko tymczasowe — skrypty
> pomiarowe, materiał testowy, wyjścia narzędzi, pobrane paczki — powstaje tam. Artefakt, który
> z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy, klon cudzego repozytorium),
> wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od slugu projektu.

Świeża sesja ma tę ścieżkę **przepisać, nie wymyślić** — dlatego podajesz ją dosłownie,
z podstawionym tematem planu i numerem etapu. Katalog powstaje przy pierwszym zapisie i nikt nie
zakłada go na zapas (D-11).

Dalej: numerowana lista rzeczy do zrobienia. Każdy punkt: **artefakt** (ścieżka pliku) **i**
decydujące wymagania wobec niego. Punkt bez wskazanego pliku jest życzeniem, nie zakresem.

Elementy, które w praktyce zamykają etap i łatwo je pominąć, wymieniasz osobno: podbicie wersji,
aktualizacja dokumentu użytkownika (`KOMENDY.md`), dogfooding, git.

Zakres promptu **nie może wyjść poza zakres etapu z `PLAN.md`**. Widzisz, że coś trzeba zrobić,
a plan tego nie przewiduje → wpisujesz to jako punkt „świadomie odłożone" do wpisu w dzienniku,
a nie po cichu do zakresu.

### 8. Weryfikacja

**Sekcja obowiązkowa zawsze** (D-25), także przy etapie mechanicznym. Lista checkboxów `- [ ]`,
nagłówek mówi wprost: **wszystkie punkty muszą przejść**. Pod nagłówkiem stoi zdanie dla
wykonawcy: Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_N.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty. Karta
etapu na pasku planu i sekcja „Teraz” panelu (`relai-panel`) liczą właśnie te pola — prompt bez
odhaczeń pokazuje 0/N przez cały etap.

Zasady:

- Każdy punkt musi być **sprawdzalny** — komenda, plik, konkretna treść. „Kod działa" nie jest
  punktem weryfikacji; „`npm test` kończy się bez błędu" jest.
- Sprawdzenie zachowania typu „tego nie wolno" wymaga **dowodu negatywnego**: pokaż, że chroniony
  fragment ma nadal pierwotne brzmienie, nie tylko że nowy artefakt powstał.
- **Testy — trzy reguły dla autora promptu.** Mapa testów projektu to `docs/TESTY.md` (wiersz
  `Mapa testów` w `docs/USTAWIENIA.md`), narzędzie — `node .claude/relai/tools/test-scope.js`
  (procedura w `relai-core`, plik `test-scope.md`):
  1. **Punkt z testami nazywa rodzaj i sekcje** z mapy, nie komendę pełną: „Testy: jednostkowe
     sekcji »Płatności« i »Zamówienia« z `test-scope.js plan` (zdanie »Zakres testów: …« przed
     pierwszą komendą, każdy przebieg z `record`)”. Projekt bez mapy (`plan` kończy się kodem 2,
     wiersz `Mapa testów | brak`) albo z wierszem `Zakres testów | wyłączony` → punkt nazywa rodzaj
     i komendę z tabeli `done-check.md`, z dopiskiem „brak mapy”.
  2. **Przedostatnim punktem Weryfikacji jest zawsze pełny zestaw jednostkowy, raz, przed
     commitem**: „Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`,
     komendy z wyniku z `record`”; bez mapy — komenda pełna z `done-check.md`. Sekcje zastane na
     czerwono punkt wymienia z nazwy razem z liczbą porażek, którą wolno zastać — nowa porażka nie
     przechodzi.
  3. **Punkt zlecający e2e albo pomiar wymienia sekcje dotknięte zakresem etapu**, nie „cały
     zestaw”. Ponowny pomiar kodu, którego etap nie zmienia (powtórka przebiegu z etapu
     poprzedniego), wymaga w prompcie **dowodu zmiany**: niepustego `git diff --stat
     <commit ostatniego przebiegu>` przepisanego do punktu razem z tym commitem.

  **Reguła wykonawcy.** Punkt każe mierzyć kod bez zmian — `git diff --stat` od ostatniego
  przebiegu jest pusty — więc wykonawca **nie zawęża go sam** i go nie pomija: zgłasza sygnał
  odchylenia z wynikiem `git diff --stat` i pyta człowieka. Bramka „wszystkie punkty muszą przejść”
  zostaje nienaruszona (D-25).
- **Bezpieczeństwo — gdy etap dotyka kodu z zależnościami albo wejściem od użytkownika**
  (D-91: Trivy pierwszy, komenda ekosystemu zapasem). Taki prompt dostaje dwa punkty:
  - **audyt zależności** skanem Trivy ze skilla `trivy-scan` — `/relai-security` albo
    `scan.mjs --path <korzeń projektu> --json` — z liczbami według wagi do wpisu dziennika.
    Kryterium: zero nowych **CRITICAL i HIGH** wprowadzonych w tym etapie; zastane idą do tabeli
    ryzyk w sposób, w jaki wpisuje je `/relai-security`, i nie blokują. **Zapas**, gdy Trivy nie
    ma na maszynie, jego baza się nie pobierze albo skilla nie ma w narzędziu: komenda ekosystemu
    wykryta z plików projektu, z tym samym kryterium — `package.json` → `npm audit --omit=dev`
    (albo `pnpm audit` / `yarn npm audit` przy ich pliku blokady), `requirements.txt` /
    `pyproject.toml` → `pip-audit`, `Gemfile.lock` → `bundle audit`, `go.mod` →
    `govulncheck ./...`, `Cargo.lock` → `cargo audit`, `composer.lock` → `composer audit`.
    Punkt zapasu stoi w prompcie z **warunkiem wykonalności** (co zainstalować i gdzie da się
    go wykonać), nigdy pominięty;
  - **podstawy** (najczęstsze pozycje OWASP Top 10) sprawdzane na zmianie tego etapu, każda z dowodem: wejście od użytkownika
    walidowane, zanim cokolwiek zapisze; zapytania do bazy parametryzowane, bez sklejania tekstu;
    sekrety wyłącznie w zmiennych środowiskowych, `git grep` po wzorcu klucza nie zwraca nic;
    uprawnienia sprawdzane po stronie serwera, nie tylko w interfejsie.

  Etap bez kodu (dokumenty, konfiguracja bez zależności, plan) i projekt bez pliku zależności
  i bez wejścia od użytkownika → **tych punktów nie ma**; nie wpisujesz ich „na zapas".
- Trzy ostatnie punkty, w tej kolejności: wpis w dzienniku we właściwym miejscu, pełny zestaw
  jednostkowy raz przed commitem (reguła 2 wyżej) i **katalog roboczy etapu**. Ten ostatni ma dwie części i wchodzi do promptu jako gotowy checkbox: **(a)** katalog
  `.claude/relai/work/<TEMAT>/E<N>/` przejrzany raportem
  (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak", z **liczbami przed i po**
  do wpisu dziennika; **(b)** artefakty, które musiały powstać **poza** tym katalogiem, wypisane
  z nazwy (`%TEMP%`, katalog domowy, cudze repozytorium) — razem z tym, co się z nimi stało.
  Punkt mówiący wyłącznie o repozytorium go **nie zastępuje** — artefakty etapu z definicji leżą
  poza Gitem, więc `git status` o nich milczy i taki punkt zalicza się sam.
- Ten punkt stoi w prompcie **zawsze**, także w projekcie, którego wiersz `Artefakty robocze`
  w `docs/USTAWIENIA.md` jest `wyłączone`. Wyłącznik wycisza zdanie na starcie sesji i krok 2a
  rytuału zamknięcia dnia — nie definicję ukończenia etapu.
- Punkt, którego w tym etapie zweryfikować **się nie da**, opisujesz wprost razem z warunkiem
  wykonalności i etapem, w którym da się go sprawdzić — nie udajesz, że go nie ma.

### 9. Na koniec (rytuał obowiązkowy)

Numerowana lista zamykająca etap — **te same kroki i ta sama numeracja co lista rytuału
w skillu `relai-planning`** (plik `stage-closing.md`); tam stoi pełna treść każdego
kroku, tutaj jego skrót. Walidator RelAI porównuje numerację tej listy, listy skilla i przykładu
na końcu tego pliku. W prompcie każdy krok niesie konkret etapu — ścieżki, numery, nazwę
katalogu roboczego:

1. `STATUS.md` — etap N → `ZREALIZOWANY <data>`, etap N+1 → `GOTOWY DO STARTU`, linia
   w dzienniku wdrożenia; link w kolumnie `Prompt` przy N+1 zaraz po kroku 5.
1a. Katalog roboczy etapu — raport, „tak”, kasowanie; liczby przed i po do wpisu z kroku 2,
   artefakty spoza katalogu z nazwy.
2. Wpis w dzienniku (+ lekcje, + ryzyka), podpis z członem użytkownika.
3. Bramki manualne w `STATUS.md` z sekcji „Do zrobienia przez człowieka” tego wpisu.
4. `docs/STATE.md` i pozostałe dokumenty projektu, których dotknął etap. Tabeli „Stan prac”
   w `CLAUDE.md` krok nie dotyka — plan nie ma tam wiersza (`SPEC_CLAUDE_MD.md`); prompt nie
   każe aktualizować „wiersza planu”.
5. **Wygenerowanie `PROMPT_ETAP_N+1.md`**.
6. Commit — propozycja.

Nagłówek zawiera zdanie: **bez tego rytuału etap nie jest ukończony**.

Punkt o generacji następnego promptu podaje **materiał**, z którego ma powstać: sekcje `PLAN.md`
opisujące etap N+1, realny stan po tym etapie i lekcje z tego etapu. Przy ostatnim etapie planu
numeracja listy zostaje, a punkty 2–5 dostają jedną treść: **wykonywane raz, w sekwencji
zamknięcia planu** (D-36) — wpis dziennika i `STATE.md` powstają tam jeden raz, z częścią
etapową we wpisie zamykającym (`stage-closing.md`, akapit „Ostatni etap planu”).

## Zasady wspólne

- **Data z kontekstu sesji**, nigdy z pamięci modelu.
- **Liczby z etykietą** FAKT albo SZACUNEK (D-63) — także w zakresie i weryfikacji.
- **Bez powtarzania treści planu.** Prompt cytuje z planu tyle, ile trzeba do wykonania etapu,
  i linkuje resztę. Duplikat rozjedzie się z oryginałem przy pierwszym aneksie.
- **Zero sekretów** — nazwy zmiennych tak, wartości nigdy (D-42).
- Prompt raz wykonanego etapu **zostaje w folderze planu bez zmian** — jest zapisem tego, co
  zlecono. Poprawka wchodzi wyłącznie do promptu etapu jeszcze niewykonanego.

## Zakazy

- Nie piszesz promptu na podstawie planu, gdy możesz sprawdzić stan faktyczny — sekcja „Stan
  wyjściowy" ma opisywać repo, nie intencje.
- Nie pomijasz sekcji Weryfikacja ani sekcji „Na koniec". Prompt bez nich jest niekompletny,
  niezależnie od tego, jak mały jest etap.
- Nie wpisujesz zadań spoza zakresu etapu, nawet oczywistych i drobnych.
- Nie generujesz promptów dla etapów dalszych niż następny.
- Nie edytujesz promptu etapu, który jest `ZREALIZOWANY`.
- Nie zostawiasz w prompcie odsyłacza do pliku, którego nie ma (kolumna `Prompt` w `STATUS.md`
  rządzi się tą samą zasadą).
- Nie wklejasz do promptu dosłownego odpisu sekcji „Zasady aktywne” ani tabeli ryzyk — prompt
  wymienia ich numery, a treść niesie skrót startu i `docs/LEKCJE.md` (D-15, Aneks A).

## Przykład (projekt polski, plan PLATNOSCI, etap E2 z E4)

```markdown
# PROMPT_ETAP_2 — Stripe Checkout i webhook potwierdzający płatność

Plan: PLATNOSCI • Etap: **E2 z E4** • Wygenerowano: 2026-12-22 (autor: Opus 5.6, w rytuale „Na koniec"
E1) • Wykonawca: **Opus 5.6** (plan: „Opus 5.6 dla E2–E3, Haiku 5.5 dla reszty"), `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-22`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (webhook płatności ma przypadki brzegowe, których nie widać w szczęśliwej
> ścieżce).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` | reguły procesu, definicja ukończenia, sekcja niemutowalna |
| `docs/DZIENNIK.md` | wyłącznie wpis z 2026-12-22 o E1 (co powstało i czego nie zweryfikowano); tabelę ryzyk niesie skrót startu |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 1, 2 i 3 z sekcji „Zasady aktywne” (indeks niesie skrót startu) |
| `docs/plany/PLATNOSCI/PLAN.md` | sekcje 5 (przebieg płatności), 6 (opis E2), 9 (dostępy po stronie człowieka), 10 (Aneks A) |
| `src/payments/model.ts` | tabela `Payment` i statusy z E1 — webhook ma zmieniać te statusy, nie własne |
| `src/payments/expiry.ts` | wygasanie po 15 minutach — webhook musi respektować zamówienie wygasłe |
| `docs/USTAWIENIA.md` | preferencje projektu, w tym podejście do testów |
| `.env.example` | konwencja nazw zmiennych; klucze Stripe wchodzą tutaj wyłącznie jako nazwy |
| `docs/TESTY.md` | sekcje »Płatności« i »Zamówienia«, komendy zakresowe i e2e |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Płatności obsługuje **Stripe Checkout** (hostowana strona płatności), nie własny formularz karty —
  wariant wybrany w sekcji 4 planu, powód: brak zakresu PCI po naszej stronie.
- Zamówienie wygasa po **15 minutach** (E1, decyzja D-12 projektu); webhook przychodzący po tym
  czasie nie „odwygasza" zamówienia — loguje i zwraca 200.
- BLIK **poza zakresem v1** (Aneks A z 2026-12-21).
- Klucze Stripe pochodzą wyłącznie z `.env`; zapis wartości do pliku śledzonego jest zakazany.
- Faktury PDF to **E3**, panel administratora **E4**. W tym etapie ich nie dotykasz.

## Stan wyjściowy (co realnie zastajesz po E1)

Aplikacja na Next.js + PostgreSQL, migracje przez Prisma. Konto Stripe w trybie testowym jest
założone, klucze testowe leżą w `.env` (nie w repo).

```
src/payments/model.ts        # tabela Payment, statusy: oczekuje / oplacone / wygaslo / zwrocone
src/payments/expiry.ts       # zadanie wygaszające, uruchamiane co minutę
prisma/schema.prisma         # model Payment + relacja do Order
src/payments/model.test.ts   # 11 testów: przejścia statusów i współbieżność
.env.example                 # STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET (same nazwy)
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** utworzenia sesji Stripe Checkout,
przekierowania użytkownika, endpointu webhooka, weryfikacji podpisu webhooka, obsługi ponowionych
zdarzeń (Stripe wysyła je wielokrotnie).

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 1, 2, 3.
**Ryzyka etapu:** R2 (webhook bez weryfikacji podpisu) — wiersz w tabeli skrótu startu.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/PLATNOSCI/E2/`.** Wszystko tymczasowe — fixture'y
zdarzeń Stripe, wyjścia `stripe trigger`, zrzuty bazy — powstaje tam. Artefakt, który musi leżeć
poza projektem, wpisujesz do wpisu dziennika z nazwy.

1. **`src/payments/checkout.ts`** — utworzenie sesji Stripe Checkout dla zamówienia: kwota i waluta
   z zamówienia, `success_url` / `cancel_url` z konfiguracji, `metadata.orderId` obowiązkowe
   (webhook nie ma innej drogi powiązania zdarzenia z zamówieniem).
2. **`src/app/api/payments/webhook/route.ts`** — endpoint webhooka: weryfikacja podpisu
   (`STRIPE_WEBHOOK_SECRET`), obsługa `checkout.session.completed` i `checkout.session.expired`.
   Zdarzenie o nieznanym typie → 200 i wpis do logu, nigdy 500.
3. **Idempotencja** — to samo zdarzenie Stripe dostarczone drugi raz nie zmienia stanu i nie tworzy
   duplikatu. Klucz: `event.id` zapisywany w tabeli `ProcessedEvent`.
4. **Migracja Prismy** dla `ProcessedEvent` — nowy plik migracji, bez edycji istniejących.
5. **Testy** `src/payments/int/webhook.test.ts`: podpis poprawny, podpis zły, zdarzenie powtórzone,
   zdarzenie po wygaśnięciu zamówienia.
6. **`.env.example`** — dopisz brakujące nazwy zmiennych, bez wartości.
7. **Dokumentacja** — `docs/ARCHITEKTURA.md`: sekcja o przepływie płatności; `README.md` tylko
   wtedy, gdy zmienia się sposób uruchomienia.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_N.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Testy: jednostkowe i integracyjne sekcji »Płatności« i »Zamówienia« z `test-scope.js plan`
      (zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`); nowe testy
      webhooka przechodzą.
- [ ] Zdarzenie `checkout.session.completed` wysłane przez `stripe trigger` (e2e sekcji »Płatności«
      — jedynej, której dotyka zakres) przestawia zamówienie
      na `oplacone` — sprawdzone zapytaniem do bazy, nie logiem aplikacji.
- [ ] **Dowód idempotencji:** to samo zdarzenie wysłane dwa razy → w `Payment` jeden wiersz ze
      statusem `oplacone`, w `ProcessedEvent` jeden wiersz; `updatedAt` po drugim wywołaniu ma
      **tę samą wartość** co po pierwszym.
- [ ] Webhook z podpisem podmienionym na losowy → HTTP 400, brak zmiany w bazie.
- [ ] Zdarzenie dla zamówienia wygasłego → HTTP 200, status pozostaje `wygaslo` (dowód: odczyt
      statusu przed i po).
- [ ] `/relai-security` (skan Trivy) — zero nowych CRITICAL i HIGH wprowadzonych w tym etapie
      (liczby według wagi przed i po do wpisu; zastane idą do tabeli ryzyk). Trivy brak →
      `npm audit --omit=dev` z tym samym kryterium (D-91).
- [ ] Podstawy na zmianie etapu: payload webhooka walidowany schematem przed zapisem (test ze
      złym kształtem → HTTP 400); zapytania przez Prismę, zero `$queryRawUnsafe`;
      `git grep -nE "sk_(test|live)_"` nie zwraca nic w plikach śledzonych; endpoint webhooka nie
      przyjmuje żądania bez poprawnego podpisu (punkt wyżej).
- [ ] Dane testowe usunięte z bazy deweloperskiej.
- [ ] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy", z autorem w nagłówku;
      `docs/STATE.md` nadpisany.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy
      z wyniku z `record`; zielone wszystkie sekcje.
- [ ] Katalog roboczy `.claude/relai/work/PLATNOSCI/E2/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem: `%TEMP%/platnosci-stripe-cli/`
      — wypisany z nazwy i skasowany razem z resztą.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/PLATNOSCI/STATUS.md`: E2 → ZREALIZOWANY (data), E3 → GOTOWY DO STARTU, linia
   w dzienniku wdrożenia; link do `PROMPT_ETAP_3.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/PLATNOSCI/E2/` — raport, „tak”, kasowanie; liczby przed
   i po do wpisu z kroku 2, `%TEMP%/platnosci-stripe-cli/` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy", podpis
   `Autor: RelAI (<model>) + <użytkownik>`. Zaktualizuj tabelę ryzyk; dopisz lekcje z etapu do
   `docs/LEKCJE.md` i odśwież „Zasady aktywne".
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” z wpisu → sekcja „Bramki manualne”
   `STATUS.md`, status `OTWARTA`.
4. `docs/STATE.md` — nadpisz stan obszaru płatności.
5. **Wygeneruj `PROMPT_ETAP_3.md`** w tym folderze, ze specyfikacji promptu etapowego: na bazie
   `PLAN.md` sekcja 6 (E3 — faktury PDF i wysyłka), realnego stanu po tym etapie i lekcji z tego
   etapu.
6. Commit — propozycja, conventional message.
```
