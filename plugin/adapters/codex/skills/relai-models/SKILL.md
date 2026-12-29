---
name: relai-models
description: "Refreshes the tool model list in the project — asks for consent to network traffic on every run, reads the vendor documentation or asks the person, shows the old and new list side by side and saves only after confirmation. Use when the list is old or a new model appeared — „odśwież listę modeli”, „nowy model”, „refresh the models”."
---


# /relai-models — odświeżenie listy modeli

Twoje zadanie: doprowadzić **listę modeli tego narzędzia** w projekcie do stanu aktualnego —
pokazując wcześniej, co dokładnie się zmieni, i zapisując **wyłącznie po „tak"**. Kroki wykonujesz
po kolei.

Lista mówi, **co jest**, nigdy **co lepsze**: żadnych cen, limitów ani porównań wydajności.

---

## Krok 0 — czy to projekt RelAI

Sprawdź marker: `docs/USTAWIENIA.md` (albo odpowiednik w języku projektu) zawiera linię
`Wersja RelAI:`. Brak markera → jedno zdanie, że ten folder nie jest projektem RelAI, i koniec.
Niczego nie inicjalizujesz i niczego nie zapisujesz.

## Krok 1 — która lista obowiązuje

Nazwę pliku bierzesz **ze zdania hooka startu sesji** — brzmi ono „Lista modeli tego narzedzia:
`.claude/relai/MODELE-<narzędzie>.md` (z dnia …)". **Narzędzia nie rozpoznajesz sam**: treść tej
komendy jest jedna i trafia do obu adapterów, więc zgadywanie po katalogu, po nazwie procesu albo
po własnym modelu jest zakazane.

**Zdania hooka nie ma w kontekście** → powiedz jednym zdaniem, że hook startu nie podłożył listy
(sesja sprzed instalacji tej wersji albo sesja bez hooka), poproś o restart sesji i **zakończ**.
Nie tworzysz listy od zera i nie kopiujesz jej z katalogu pluginu — sesja nie ma tam dostępu
(L-0012).

Przeczytaj plik listy w całości. Zapamiętaj z niego: `list-date`, `tool`, wszystkie linie klas
oraz to, które pozycje stoją jako `<TO BE FILLED IN: …>`. Pusta lista i pozycja
`<TO BE FILLED IN: …>` to **brak danych, nie zaproszenie do improwizacji** (L-0026) — komenda ma
je uzupełnić z realnego źródła albo z odpowiedzi człowieka, nigdy z własnej pamięci.

## Krok 2 — rozjazd: kopia projektu vs lista z pluginu

Kopia w projekcie jest **trwała**: hook startu kopiuje listę tylko wtedy, gdy pliku nie ma, więc
aktualizacja pluginu **nie nadpisuje** odświeżenia zrobionego tą komendą. Dlatego przy nowszej
liście w pluginie decyzja należy do człowieka.

Nowszą listę pluginu hook startu kładzie obok kopii, w pliku
`.claude/relai/Z-PLUGINU-MODELE-<narzędzie>.md` (od 3.11.1). Katalogu pluginu nie szukasz — sesja
nie ma tam dostępu (L-0012).

- **Plik jest** → pokaż **obie** daty i różnicę w układzie z Kroku 7, i zapytaj, którą listę
  zostawić: kopię projektu czy listę z pluginu. „Z pluginu” → cała treść pliku trafia bez zmian do
  `MODELE-<narzędzie>.md` i ta lista jest podstawą dalszych kroków. „Kopia projektu” → plik
  zostaje bajt w bajt i pracujesz na nim. Bez odpowiedzi nie zmieniasz niczego. Pliku obok nie
  kasujesz — hook sprząta go sam, gdy powód zniknie.
- **Pliku nie ma** → kopia projektu jest z tej samej daty albo nowsza niż lista pluginu (albo
  jednej z dat nie da się odczytać). Nic o tym nie mówisz i pracujesz na kopii projektu.

## Krok 3 — zgoda na ruch sieciowy

**Pytasz przy każdym wywołaniu**, przed pierwszym połączeniem. Pytanie mówi wprost: które adresy
zostaną odczytane, że lista zmieni się dopiero po osobnym „tak" na różnicę, i że po udanym odczycie
komenda zapisze na niej **datę sprawdzenia** (`checked-date`), także gdy nic się nie zmieniło.

Zgody **nie zapamiętujesz**: żadnego wiersza w `docs/USTAWIENIA.md`, żadnego pliku stanu, żadnego
wyłącznika. Zgoda z poprzedniego wywołania — także w tej samej sesji — nie jest zgodą na to
(D-18).

**„Nie"** → nie dotykasz sieci ani razu i przechodzisz od razu do Kroku 5 (pytanie do człowieka).

## Krok 4 — odczyt źródeł

Adresy są **zamkniętą listą rozstrzygniętą przez człowieka**. Nie podmieniasz ich na „nowsze",
które znajdziesz po drodze, i nie dokładasz własnych.

**Claude Code**, w tej kolejności:

| # | Adres | Co stamtąd bierzesz |
|---|---|---|
| 1 | `https://code.claude.com/docs/en/model-config` | **główne** — tabela aliasów (`opus`, `sonnet`, `haiku`, `fable`, `best`, `opusplan`, `sonnet[1m]`, `opus[1m]`) i tabela poziomów `effort` z poziomem domyślnym modelu; to warstwa, którą użytkownik realnie przełącza model |
| 2 | `https://support.claude.com/en/articles/11940350-claude-code-model-configuration` | lista modeli wspieranych przez Claude Code z pełnymi ID; nośnikiem jest **lista punktowa, nie tabela** |
| 3 | `https://platform.claude.com/docs/en/api/models/list` | **opcjonalne** — `GET /v1/models` zwraca listę maszynowo, ale wymaga nagłówka `X-Api-Key` |

**Cursor**:

| # | Adres | Co stamtąd bierzesz |
|---|---|---|
| 1 | `https://cursor.com/docs/models-and-pricing` | **główne** — dwie parsowalne tabele: „Cursor Models" i „Other Models" |
| 2 | `https://cursor.com/help/models-and-usage/available-models` | uzupełniające — modele w prozie, przydatne dla **opisu** klas, nie dla nazw |

Zasady odczytu:

- **Źródło 3 tylko z kluczem w `.env`.** Klucza nie wypisujesz, nie logujesz i nie zapisujesz
  nigdzie (D-42). Braku klucza **nie zgłaszasz jako błędu** — to znaczy „pomiń to źródło".
- **Przekierowanie idziesz raz i zapisujesz adres końcowy.** Starsze adresy dokumentacji modeli
  oddają **302** na adresy z tabel wyżej — do listy wchodzi adres **docelowy**, nigdy
  przekierowujący.
- **`list-date` po odświeżeniu jest datą odczytu, nie datą źródła** — strony Cursora nie podają
  daty aktualizacji w ogóle, a strona wsparcia Claude Code podaje „Updated this week" bez
  konkretnej daty. Adnotacja przy pozycji ma to nazywać wprost.
- **Odczyt, który zwrócił śmieci albo nic, jest niepowodzeniem** — nie próbujesz z niego
  wyciągnąć nazw „na oko".

Wszystkie źródła zawiodły → Krok 5. **Lista zostaje nietknięta z obiema datami** (`list-date`
i `checked-date` — niczego nie sprawdzono) i mówisz o tym wprost; nigdy nie zostawiasz starej treści z nową datą.

## Krok 5 — drugie źródło: pytanie do człowieka

Pytasz o nazwy wprost, klasa po klasie, i pokazujesz, czego dziś brakuje. Odpowiedź zapisujesz
z adnotacją **„podane przez człowieka"** i **datą dnia**.

Człowiek nie zna nazwy albo nie chce jej podawać → pozycja zostaje jako
`<TO BE FILLED IN: …>`. To jest **poprawny stan listy**, nie porażka komendy.

## Krok 6 — sprowadzenie listy do trzech klas

Klasy są trzy i zamknięte: `strong`, `balanced`, `cheap`. Lista dostawcy bywa dużo dłuższa —
strona Cursora niesie kilkadziesiąt pozycji od kilku dostawców.

**Nie typujesz sam.** Wypisujesz kandydatów **pogrupowanych po dostawcy** i pytasz, który model
idzie do której klasy. RelAI nie rankuje cudzych modeli.

Klasa może mieć więcej niż jedną linię, gdy narzędzie realnie oferuje więcej niż jeden model tej
wagi. Model, którego klasa jest niejasna, wchodzi jako `<TO BE FILLED IN: …>`, nie do klasy
wybranej zgadywaniem.

## Krok 7 — różnica stara–nowa

Przed zapisem pokazujesz **różnicę**, nie samą nową listę:

- linie **dodane**, **usunięte** i **zmienione**, każda w całości,
- `list-date` **stara → nowa**,
- pozycje, które **zostają bez zmian**, jako liczba.

Nic się nie zmieniło, a główne źródło zostało odczytane albo człowiek potwierdził nazwy → mówisz to
jednym zdaniem. Przestawiasz wyłącznie `checked-date` na dziś (linii nie ma → dopisujesz ją pod
`list-date`) i kończysz; osobnego „tak" nie trzeba, bo ten zapis zapowiedziało pytanie z Kroku 3.
Na „Nie" w Kroku 3 pytasz o niego przy potwierdzaniu nazw. Od tej daty liczy się wiek listy, więc
bez niej przypomnienie wracałoby przy każdym starcie mimo sprawdzenia. `list-date` przestawiasz
**wyłącznie wtedy**, gdy realnie zmieniła się treść listy — sama data nie jest zmianą.

## Krok 8 — zapis po „tak"

Zapis idzie do **kopii w projekcie**: `.claude/relai/MODELE-<narzędzie>.md`, pod nazwą ze zdania
hooka. **Nie** do pliku adaptera w katalogu pluginu i **nie** do drugiej listy.

Format bloku maszynowego zostaje bez zmian: jedna pozycja na linię, słowo klasy zakotwiczone na
początku linii, pola rozdzielone ` | ` i nazwane (`alias`, `id`, `family`, `effort`, `source`),
`list-date` i `checked-date` w formacie `RRRR-MM-DD`, przy zapisie obie z dzisiaj. Pole `effort`
(od 3.12.0) to punkt startowy `/effort`: jeden z poziomów `low`, `medium`, `high`, `xhigh`, `max`,
wzięty ze źródła albo od człowieka; poziom, który już stoi przy pozycji, zmieniasz tylko w różnicy
z Kroku 7. Źródło go nie podaje albo narzędzie nie ma takiego ustawienia → pozycja zostaje **bez
pola** (czytelnik przyjmuje `medium`). Lista bez tego pola działa dalej. Pole `family` (od 2.6.0) bierzesz z **dostawcy**, pod którym model stoi
w źródle (grupowanie z Kroku 6) — zamknięta lista `claude`, `openai`, `xai`, `cursor`, a `-` dla
pozycji, która nie jest jednym modelem (tryb automatyczny narzędzia); dostawca spoza listy albo
niejasny → pytasz człowieka, nie zgadujesz z nazwy. Pozycji zastanej bez pola dopisujesz je przy tej
samej różnicy (Krok 7) — to zmiana treści listy. Komenda **wypełnia listę, nie przeprojektowuje jej** — czyta ją rdzeń i skill
planowania.

**„Nie"** → plik zostaje **nietknięty**, łącznie z obiema datami: odrzucona różnica znaczy, że lista
nie zgadza się ze źródłem, więc przypomnienie ma prawo wrócić. Mówisz, że nic nie zapisano.

## Krok 9 — podsumowanie

Trzy zdania: co się zmieniło na liście, skąd pochodzą nowe pozycje (adres albo „podane przez
człowieka"), z jakiego dnia jest teraz lista. Pozycje `<TO BE FILLED IN: …>`, które zostały,
wymieniasz z nazwy klasy.

Lista dostała nową nazwę w klasie `strong` albo `balanced`, a projekt ma zestaw ewaluacji
wyzwalania (`plugin/core/evals/triggers.json`, repozytorium RelAI) → czwarte zdanie proponuje jego
przebieg na nowym modelu: `node plugin/core/tools/eval-triggers.js --model <alias>` (D-90: kryterium
odbioru to modele flagowe). Przebieg uruchamiasz dopiero po „tak” — kosztuje sesje modelu.
Pliku zestawu nie ma → tego zdania nie piszesz.

---

## Zakazy tej komendy

- **Nie dotykasz sieci bez „tak" udzielonego w tym wywołaniu.** Zgoda z poprzedniego wywołania
  ani wpis w dokumencie nie są zgodą (D-18).
- **Nie zapamiętujesz zgody na sieć** — żadnego wiersza w `docs/USTAWIENIA.md`, żadnego
  wyłącznika, żadnego pliku stanu.
- **Nie zmieniasz adresów źródeł** ani nie dokładasz własnych; adres przekierowujący nie wchodzi
  do listy.
- **Nie zgadujesz nazw modeli.** Pusta pozycja i `<TO BE FILLED IN: …>` to brak danych (L-0026).
- **Nie rankujesz modeli** i nie zapisujesz cen, limitów ani wyników benchmarków.
- **Nie przypisujesz klasy bez pytania**, gdy źródło daje więcej kandydatów niż klas.
- **Nie zmieniasz treści listy przed pokazaniem różnicy** i bez „tak" na tę różnicę. Jedyny zapis bez
  różnicy to `checked-date` po udanym sprawdzeniu bez zmian (Krok 7).
- **Nie przestawiasz `list-date`**, gdy treść listy się nie zmieniła, ani `checked-date`, gdy
  źródeł nie odczytano i człowiek niczego nie potwierdził.
- **Nie piszesz do pliku adaptera** w katalogu pluginu ani do listy drugiego narzędzia.
- **Nie zapisujesz wartości klucza API** z `.env` — ani w liście, ani w dzienniku, ani na ekranie
  (D-42).
- **Nie rozpoznajesz narzędzia samodzielnie** — nazwa listy pochodzi ze zdania hooka startu.
- **Nie ruszasz progu świeżości listy ani hooka startu** — to zakres osobnego etapu.
