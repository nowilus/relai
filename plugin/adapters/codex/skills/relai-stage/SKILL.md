---
name: relai-stage
description: "Starts a stage of the active RelAI plan — detects the plan and the next stage, shows the start card and waits for consent. Use when the person starts plan work — „wykonaj etap”, „uruchom etap”, „następny etap”, „run the stage”."
---


# /relai-stage — wykonanie etapu planu

Argumenty (oba opcjonalne): tekst podany przez użytkownika po nazwie skilla w wiadomości, która go wywołała (brak tekstu = brak argumentu)

Argumenty mogą nieść znacznik `--zgoda-panelu <id>` dopisany przez panel `relai-panel`. To nie jest
ani temat, ani etap: przed Krokiem 1 odkładasz go na bok (znacznik i jego wartość), a jego znaczenie
rozstrzyga Krok 4. Znacznik dopisuje także panel **nowej sesji**, którą karta panelu otworzyła: z pliku
`.claude/relai/zgoda-etapu/<TEMAT>-<EN>.json` zostawionego przez kartę panelu (ważny 10 minut, w tym
folderze, jednorazowy — sprawdza go panel, nie Ty). Pliku nie czytasz i nie oceniasz sam.

Twoje zadanie: doprowadzić do **startu właściwego etapu we właściwym trybie** — i ani jednego kroku
dalej, dopóki użytkownik nie potwierdzi. Wykonuj poniższe kroki po kolei.

---

## Krok 0 — czy to projekt RelAI

Sprawdź marker: `docs/USTAWIENIA.md` (albo odpowiednik w języku projektu) zawiera linię
`Wersja RelAI:`. Brak markera → napisz jedno zdanie, że ten folder nie jest projektem RelAI, więc
nie ma planu do wykonania, i zakończ. Niczego nie inicjalizuj — od tego jest `relai-core`.

## Krok 1 — który plan

| Sytuacja | Co robisz |
|---|---|
| Argument zawiera `<TEMAT>` (np. `PLATNOSCI E2`) | bierzesz ten plan; nie ma takiego folderu → mów o tym i wypisz plany, które są |
| Brak argumentu, `CLAUDE.md` ma linię „Aktywny plan" | bierzesz plan z tej linii — **chyba że** `docs/STATE.md` albo ostatni wpis dziennika wskazują inny plan; wtedy linia jest podejrzana o nieaktualność i pytasz, pokazując rozjazd |
| Brak argumentu, brak linii aktywnego planu, w `docs/plany/` jest **dokładnie jeden** plan niezamknięty | bierzesz go i mówisz jednym zdaniem, skąd go masz |
| Planów niezamkniętych jest **więcej niż jeden** | **jedno** pytanie (AskUserQuestion), który; nigdy nie zgadujesz (D-35) |
| `docs/plany/` nie istnieje albo nie ma planów | jedno zdanie: nie ma czego uruchomić, plan powstaje z prośby „przygotuj plan…" |

Wczytaj `docs/plany/<TEMAT>/STATUS.md` — linia metryczna (status planu, model wykonawczy) i tabela
etapów.

**Plan w statusie `DO AKCEPTACJI`** → nie uruchamiasz żadnego etapu. Mówisz, że plan czeka na
akceptację, i pytasz, czy go zaakceptować.

## Krok 2 — który etap

Bez argumentu numerycznego: etap ze statusem **`GOTOWY DO STARTU`** (z definicji jest dokładnie
jeden). Z argumentem (`E5`) — ten wskazany.

Rozstrzygnij według statusu znalezionego etapu:

| Status etapu | Zachowanie |
|---|---|
| `GOTOWY DO STARTU` | ścieżka normalna → Krok 3 |
| `W TOKU` | **nie startujesz od zera.** Powiedz, co zostało: ostatnia linia dziennika wdrożenia w `STATUS.md` + ostatni wpis `docs/DZIENNIK.md` dotyczący tego etapu + które punkty sekcji Weryfikacja są już spełnione (sprawdź w repo, nie z pamięci). Zapytaj: **dokończyć czy zacząć od nowa** |
| `ZREALIZOWANY <data>` | powiedz, że etap jest zamknięty tego dnia, i zapytaj, czy naprawdę uruchomić go ponownie; wskaż etap `GOTOWY DO STARTU` jako alternatywę |
| `OCZEKUJE` | poprzedni etap nie jest domknięty — powiedz który i zapytaj, czy uruchomić mimo to |
| `POMINIĘTY — <powód>` | przypomnij powód pominięcia i zapytaj, czy wracamy do niego |
| brak etapów niezamkniętych | plan jest gotowy do zamknięcia → Krok 6 |

## Krok 3 — prompt etapu

Kolumna `Prompt` w `STATUS.md` wskazuje `PROMPT_ETAP_N.md`.

- **Plik jest** → czytasz go w całości.
- **Pliku nie ma** (albo kolumna jest pusta) → **dogenerowujesz go** wg
  `.claude/relai/templates/SPEC_PROMPT_ETAPU.md` — **specyfikację otwierasz i czytasz**,
  nie generujesz z pamięci; układ dziewięciu sekcji jest wiążący. Materiał: z sekcji `PLAN.md`
  opisującej ten etap,
  z **realnego stanu repozytorium** (sprawdzasz, nie zakładasz) i z indeksu „Zasad aktywnych”
  (numery zasad do doczytania, bez odpisu ich treści). Powiedz jednym zdaniem, że promptu brakowało i został wygenerowany. Uzupełnij
  kolumnę `Prompt` w `STATUS.md` linkiem. **Dopiero teraz** przechodzisz do potwierdzenia.

## Krok 4 — potwierdzenie (obowiązkowe, D-35)

**Zgoda z panelu.** Znacznik `--zgoda-panelu <id>` znaczy, że człowiek potwierdził start tego etapu
na karcie w panelu `relai-panel` (plan, etap, model, katalog roboczy, liczba punktów weryfikacji,
świeży albo bieżący czat). Karta panelu jest drugim miejscem karty startu, nie jej zniesieniem: czat
**nie pyta drugi raz o ten sam start**. Kartę z listy niżej wypisujesz wtedy jako informację, bez
pytania „Zaczynamy?", z dopisanym zdaniem „Zgoda z karty panelu `<id>`." — i przechodzisz do Kroku 5.

Znacznik nie zastępuje pytania — pokazujesz kartę startu z pytaniem dokładnie jak bez niego — gdy:

- komendę uruchomiłeś **sam** (np. narzędziem Skill), a nie człowiek ani panel: znacznik w takim
  wywołaniu nie znaczy nic;
- model sesji jest **słabszej klasy niż wymagana** — karta panelu mogła to tylko ostrzec,
  przełączenie proponujesz tutaj;
- w Kroku 3 **dogenerowałeś** prompt etapu — karta panelu go nie widziała;
- znacznik nie ma wartości albo stoi przy nim więcej niż jeden identyfikator.

Pytania z tabeli Kroku 2 (etap `W TOKU`, `ZREALIZOWANY`, `OCZEKUJE`, `POMINIĘTY`) padają zawsze —
znacznik dotyczy startu, nie tych rozstrzygnięć. Znacznik nie jest zgodą na nic poza startem tego
jednego etapu.

Bez znacznika — i w czterech przypadkach powyżej — pokaż użytkownikowi kartę startu
i **zatrzymaj się**.

Kartę startu piszesz pełnym tekstem — pełnymi zdaniami i z wszystkimi polami poniżej — także wtedy,
gdy sesja ma włączony styl skracania odpowiedzi (np. tryb „caveman”); styl skracania obowiązuje poza
kartą. Karta jest jedynym miejscem, w którym człowiek widzi etap, zanim cokolwiek powstanie.

**Układ karty** jest stały i nie zależy od modelu (Aneks D planu WYGLAD_PANELU; wzór: karta
HUMANIZACJA E4 z 2026-10-14). Kolejność:

1. **Uwagi z sytuacji** — przed kartą, po jednym–dwóch zdaniach każda, tylko gdy są: model słabszej
   klasy niż wymagana (zawsze pierwsza), dokument ponad próg z `docs/USTAWIENIA.md` (np. dziennik) z propozycją,
   kiedy go obsłużyć, niezapisane zmiany w plikach, których etap dotyka, i cudze zmiany w drzewie
   roboczym, których etap nie rusza. Uwag nie ma → nic nie piszesz.
2. Akapit **Gdzie jesteśmy** (pole niżej), gdy ma paść.
3. Nagłówek „Karta startu”, a pod nim pola jedną listą wypunktowaną, w kolejności: Plan, Etap, Model
   wykonawczy, Katalog roboczy, Czego dotyczy (z podpunktami), Weryfikacja (z listą numerowaną),
   Rekomendacja subagenta (gdy jest).
4. Pod listą tabela **Etapy planu**.
5. Pytanie „Zaczynamy?” w osobnej linii, na końcu.

Pola karty:

- **Gdzie jesteśmy** — idzie przed kartą. Jeśli w tej sesji
  nie padł jeszcze akapit „gdzie jesteśmy” z rytuału startu (komenda bywa pierwszym promptem sesji,
  a skill `relai-core` wtedy się nie wyzwala), wykonujesz rytuał teraz: uruchamiasz
  `node .claude/relai/tools/start-digest.js` (skrót startu) i z jego wyjścia piszesz akapit
  (3–5 zdań): co działa, nad czym pracujemy, co jest otwarte. Akapit już padł w tej sesji → nie
  powtarzasz go.
- **Plan** — temat + status planu.
- **Etap** — `EN z EM` + tytuł.
- **Etapy planu** — tabela z `STATUS.md`: etap, nazwa, status (`ZREALIZOWANY <data>`,
  `GOTOWY DO STARTU`, `OCZEKUJE`…), żeby było widać, co jest za etapem i co przed nim.
- **Model wykonawczy** — z `STATUS.md`, razem z zalecanym `/effort` z linii kontroli modelu
  w prompcie etapu, gdy prompt go podaje. Porównujesz **klasę** modelu sesji z klasą wymaganą
  (lista modeli narzędzia; kolejność klas: `cheap` < `balanced` < `strong`) — cztery przypadki:
  - **zgodny** — jedno zdanie, że model sesji odpowiada wymaganemu;
  - **słabszej klasy niż wymagana** — napisz to wprost jako pierwszą rzecz karty startu i zaproponuj
    przełączenie przed startem;
  - **tej samej albo wyższej klasy** (inna nazwa, np. Fable 5.2 przy wymaganym Opus 5.6) — jedno
    zdanie o różnicy w polu „Model wykonawczy”, bez blokady i bez propozycji przełączenia;
  - **spoza listy** — model bieżącej sesji **nie występuje** na liście modeli narzędzia. Karta pisze
    wtedy nazwę modelu sesji, klasę wymaganą przez plan i **datę listy**, i **nie blokuje startu** —
    lista mówi, co jest, a nie kto ma prawo pracować; decyzja należy do człowieka. Nazwę pliku listy
    (`.claude/relai/MODELE-<narzędzie>.md`) bierzesz **ze zdania hooka startu**, nigdy z własnego
    rozpoznania narzędzia; listy nie ma albo zdanie nie padło → klasy nie porównasz: model inny
    niż wymagany traktujesz jak słabszej klasy i o liście nie mówisz nic. Przypomnienia o starej liście karta startu **nie powtarza** —
    to należy do hooka startu (L-0036).
- **Katalog roboczy** — ścieżka `.claude/relai/work/<TEMAT>/E<N>/`, przepisana z linii otwierającej
  sekcję „Zakres etapu" promptu. Karta jest miejscem, w którym człowiek widzi, **gdzie powstaną
  pliki, zanim cokolwiek powstanie**. Prompt tej linii nie ma (etap sprzed 1.8.0) → podaj ścieżkę
  wyprowadzoną z tematu i numeru etapu i powiedz jednym zdaniem, że prompt jej nie niesie.
- **Czego dotyczy** — podpunkty z sekcji „Zakres etapu" promptu, własnymi słowami, zwykle 3–6:
  każdy to konkretna zmiana razem z plikiem albo liczbą, której dotyczy; ostatni mówi, czego etap
  nie rusza (pliki zamknięte, cudze zmiany, wydanie w późniejszym etapie). Nie przepisujesz całej
  sekcji.
- **Weryfikacja** — **wszystkie punkty** sekcji Weryfikacja promptu jako lista numerowana pod tym
  polem, każdy jednym wierszem własnymi słowami, a pod listą jedno–dwa zdania: który punkt jest
  najtwardszy i co zrobisz, gdy nie przejdzie (np. zatrzymasz się i zapytasz, zamiast obejść go po
  cichu). Sama liczba punktów nie wystarcza.
- **Rekomendacja subagenta** — jedno zdanie, tylko gdy kryteria z sekcji niżej są spełnione.
- **Pytanie** — „Zaczynamy?"

**Twardy zakaz:** przed odpowiedzią użytkownika nie tworzysz i nie modyfikujesz żadnego pliku poza
**jednym wyjątkiem**: uzupełnieniem luki z Kroku 3, czyli dogenerowanym `PROMPT_ETAP_N.md` wraz
z linkiem do niego w kolumnie `Prompt`. Bez tego nie ma czego potwierdzać, i jest to zapowiedziane
osobnym zdaniem. **Statusu etapu nie zmieniasz** — `W TOKU` ustawiasz dopiero po zgodzie (Krok 5).
Milczenie nie jest zgodą. „Uruchom etap" w prompcie użytkownika nie jest zgodą na start — kartę startu
pokazujesz mimo to.

### Rekomendacja subagenta (D-35) — kiedy ją dopisujesz

Etap jest na tyle mechaniczny, że warto go oddać subagentowi, gdy spełnia **wszystkie pięć**
warunków (progi to **SZACUNEK**, nie twarda reguła):

1. zakres dotyka **maksymalnie 3 plików**,
2. sekcja Weryfikacja ma **maksymalnie 5 punktów** i każdy da się sprawdzić komendą,
3. w zakresie **nie ma decyzji projektowych** — nic do rozstrzygnięcia z człowiekiem,
4. szacowany rozmiar **do połowy sesji roboczej**,
5. etap **nie dotyka** sekretów, migracji danych, plików zamrożonych ani dokumentów rdzeniowych
   (`CLAUDE.md`, rejestry `DECYZJE`/`LEKCJE`).

Wtedy w karcie pojawia się zdanie: *„Etap jest mechaniczny (N plików, M punktów weryfikacji) —
mogę go oddać subagentowi; powiedz, jeśli tak wolisz."*

Rekomendacja jest **zdaniem w potwierdzeniu, nigdy automatycznym odpaleniem**. Subagenta uruchamiasz
wyłącznie na wyraźną prośbę użytkownika.

## Krok 5 — wykonanie

Po zgodzie, w tej kolejności:

1. `STATUS.md`: status etapu → `W TOKU`, linia w dzienniku wdrożenia (`- <data> — E<N> rozpoczęty`).
   Dzięki temu sesja przerwana w połowie zostawia ślad, a nie zagadkę. Istnieje plik
   `.claude/relai/zgoda-etapu/<TEMAT>-<EN>.json` tego etapu → kasujesz go (zgoda jest zużyta).
2. Wykonujesz prompt etapowy **dosłownie**: czytasz to, co każe przeczytać, w podanej kolejności;
   respektujesz sekcję „Decyzje już podjęte"; realizujesz zakres; przechodzisz sekcję Weryfikacja
   punkt po punkcie i **piszesz wynik każdego** — także wtedy, gdy punkt nie przeszedł.
   Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_N.md` (`- [ ]` → `- [x]`)
   zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.
3. Zamykasz etap rytuałem „Na koniec". **Zanim go zaczniesz, wczytaj skill `relai-planning`**
   (narzędzie Skill) — komenda wywołana wprost nie ładuje go sama, a pełna treść rytuału i sekwencji
   zamknięcia planu mieszka tam, nie tutaj. Rytuał zawiera **wygenerowanie `PROMPT_ETAP_N+1.md`** —
   etap bez niego nie jest ukończony (D-34).

Zakres promptu jest granicą. Rzecz potrzebna, ale spoza zakresu → **sygnał odchylenia**: zatrzymaj
się i zadaj jedno ustrukturyzowane pytanie (AskUserQuestion) — odnoga (`/relai-branch`) / aneks do
planu / świadomie odłożone do wpisu w dzienniku. Nigdy „przy okazji". Procedura i rozstrzygnięcia:
skill `relai-planning`, plik `deviation-and-branches.md`.

## Krok 6 — ostatni etap planu

Zamykany etap był ostatnim (w tabeli nie ma już etapów `OCZEKUJE` ani `W TOKU`) → po punktach 1
i 1a rytuału „Na koniec” zamiast punktów 2–5 uruchom **sekwencję zamknięcia planu** — wpis
dziennika i `STATE.md` powstają w niej raz — z **wczytanego** skilla `relai-planning`
(bez niego pominiesz kroki, których ta komenda nie powtarza), sekcja „Zamknięcie
planu (D-36)": **rozstrzygnięcie otwartych bramek manualnych** → **rozstrzygnięcie otwartych
odnóg** → `STATE.md` → wpis zamykający „dowiezione vs plan" → status planu `ZREALIZOWANY` →
przegląd ryzyk → przeniesienie folderu planu do `docs/archiwum/plany/` → przepięcie linków
do przeniesionych folderów → linia „Aktywny plan" w `CLAUDE.md` → podsumowanie. Sekwencji nie
odtwarzasz z pamięci i nie skracasz — wykonujesz kroki 1–9 (z 7a) stamtąd. Dwa punkty blokujące
idą pierwsze: dopóki bramki i odnogi nie są rozstrzygnięte, nie piszesz nigdzie, że plan jest
zrealizowany. Pytaniem może być wyłącznie commit, te dwa punkty — pozycje „Do zrobienia przez człowieka" bez adnotacji o rozstrzygnięciu i odnogi
`OTWARTA` — oraz jedno pytanie o następcę planu, zadane po wpisaniu poprawnej linii „Aktywny plan”.

---

## Zakazy tej komendy

- Nie zaczynasz pracy bez potwierdzenia — w żadnym wariancie wywołania. Zgoda z karty panelu
  (Krok 4) jest potwierdzeniem; znacznik, który dopisałeś albo przekazałeś sam, nim nie jest.
- Nie zgadujesz planu, gdy jest ich więcej niż jeden.
- Nie uruchamiasz subagenta samodzielnie.
- Nie tworzysz promptów dla etapów dalszych niż uruchamiany.
- Nie modyfikujesz `PLAN.md` — plan zaakceptowany jest zamrożony (D-33); rozbieżność planu ze stanem
  faktycznym zgłaszasz jako propozycję aneksu.
- Nie zamykasz etapu, którego sekcja Weryfikacja nie przeszła w całości; punkt nieprzechodzący
  opisujesz w dzienniku i pytasz człowieka.
