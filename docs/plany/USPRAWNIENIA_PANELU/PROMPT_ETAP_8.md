# PROMPT_ETAP_8 — Paski nad polem: jeden następny krok, agenci na pasku planu, koniec paska postępu

Plan: USPRAWNIENIA_PANELU • Etap: **E8 z E8, wykonywany przed E4** (Aneks B) • Wygenerowano: 2026-12-22 (autor: Opus 5.6, przy dopisaniu Aneksu B) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (przyciski działają na sesjach i gicie, a wydanie obejmuje cztery pluginy).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/USPRAWNIENIA_PANELU/PLAN.html` | wyłącznie Aneks B: szukaj `Aneks B` i czytaj zakresem. Pierwsze linie to osadzone fonty |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | sekcje 3 (paski), 5, 6, 7 i 12 |
| `panel/hooks/band.tsx`, `panel/hooks/launch.ts` | całość: pasek planu z drugim wierszem i start sesji |
| `panel/hooks/register.tsx` | `openSession`, `launch`, `offersStart` (ok. linii 810–865) i hooki `AbovePrompt`, `AbovePromptList` (ok. 1380–1418) |
| `panel/hooks/card-answer.ts` | `claim` i `claimPress`: wzór ochrony przed drugim klikiem |
| `progress/hooks/{register.tsx,steps.tsx,segments.ts,pane-agents.tsx}` | co znika (pasek), a co zostaje (panel agentów i `/relai-agents`) |
| `cache-keeper/hooks/register.tsx` | rysunek paska cache w hooku `AbovePrompt` |
| `adapters/claude-code/skills/relai-planning/stage-closing.md` | krok 6, w którym etap kończy się pytaniem o commit |
| `docs/LEKCJE.md` | pełne brzmienie zasad 1, 2, 4, 5, 8, 10, 13 i 14 oraz L-0395, L-0397 i L-0399 |
| `docs/PULAPKI.md` | P-017, P-018, P-021, P-022, P-023, P-041, P-043, P-062, P-068, P-083, P-084, P-085, P-087 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- „Otwórz E… obok” otwiera sesję od razu, bez karty Tak/Nie, i jest widoczny w każdej sesji projektu, gdy żaden etap nie
  trwa, a następny czeka na start (Łukasz, 2026-12-22, dwie odpowiedzi z karty).
- Wchodzi „Cały zestaw” z Aneksu B, także inne sesje i „Commit i push” (Łukasz, 2026-12-22).
- Pasek postępu znika, agenci zostają. `relai-progress` nie jest wycofywany: traci pasek, zachowuje panel agentów.
- Pasek cache jest dobry („działa i go realnie używam w 100%”): wolno zmienić tylko czytelność, i to po obejrzeniu wzoru.
- Sesja obok: `open_session_in` z `target: 'split'` (P-087). Link `claude://…/local_<id>` i „w nowym oknie” są odrzucone.
- D-35 bez zmian: etap rusza po zgodzie człowieka w nowej sesji. „Otwórz obok” nie jest tą zgodą, więc nie zapisuje pliku
  `.claude/relai/zgoda-etapu/`.
- Paski: spokój, gdy nic się nie dzieje; zero stałych przycisków; bez kolorowych ramek; kolejność plan, potem cache.
- Panel i paski działają na Claude Code od 2.1.295; `$` nie idzie do funkcji z innego pliku.
- `BesidePrompt` odpada (nie ma przycisków). Bieżących kroków Claude pasek nie pokazuje, robi to aplikacja.
- **Granica:** podział `register.tsx`, tabela wersji, pas w panelu, przycisk „Panel” i nagłówki Kalam to E4; „Teraz”
  i kafle to E5; angielski to E7. Nowy kod kładziesz w osobnych plikach, żeby E4 miał mniej do podziału.

## Stan wyjściowy (co realnie zastajesz po E3 i Aneksie B)

Wydane i zainstalowane: RelAI 3.12.1, `relai-panel` 0.25.1, `relai-progress` 0.8.2, `relai-cache-keeper` 0.14.2. Repo
jest o jedną poprawkę dalej (`f083fe6`, klik na nieaktualnej karcie); wychodzi z wydaniem tego etapu. Testy panelu: 315
z 315 na 2.1.353, 313 z 315 na 2.1.295 (dwie porażki zastane: „no raw color on a Box or a Text…” i „a RelAI bar beneath:
a rule between them…”).

```
panel/hooks/band.tsx            # 117 linii: wiersz planu i drugi wiersz: karta albo „Wybierz pracę…”
panel/hooks/launch.ts           # startSessionArgs (bez modelu), deepLink, przekazanie pracy nowej sesji (10 min)
panel/hooks/bar-card.tsx        # wspólna siatka; ta sama kopia w progress/ i cache-keeper/ (test zgodności)
core/panel/plan-state.mjs       # stage = W TOKU, a gdy go nie ma, GOTOWY DO STARTU (linia 144)
core/panel/agents.mjs           # lista agentów sesji; dziś trzyma ją relai-progress
progress/hooks/steps.tsx, segments.ts   # pasek postępu, do usunięcia
progress/hooks/pane-agents.tsx  # panel agentów, zostaje
```

Fakty sprawdzone 2026-12-22 w schematach narzędzi aplikacji i typach 2.1.353:

- `start_session` przyjmuje `model` (ta sama rodzina co w sesji wołającej albo tańsza, wyższy jest ignorowany) i `effort`
  (najwyżej taki jak w wołającej). Bez `model` nowa sesja ruszała na Sonnecie 5.6. Odpowiedź niesie `session_id`.
- `detach_session` przenosi nową sesję na najwyższy poziom: nie archiwizuje się ze starą. Działa tylko z sesji, która ją
  otworzyła, bez karty zgody i bez cofnięcia. Kolejność: start, otwarcie obok, odłączenie.
- `open_session_in` dla sesji, której ta nie otworzyła, może zapytać człowieka o zgodę (poza trybami auto i bypass).
- `list_sessions` oddaje `state`: `needs_input`, `failed`, `working`, `unread`, `idle`. Pola może nie być.
- `$.command.run({ command: 'relai-agents' })` otwiera panel drugiego moda. `$.agent.list()` zapomina agenta po końcu.
- `$.prompt.submit({ text, asUser: true })` jest już używane w panelu; `consent` i `wait: false` doszły w 2.1.333.

**Czego jeszcze nie ma (zakres tego etapu):** wiersza „następny krok”, startu sesji z modelem i odłączeniem, licznika
agentów na pasku planu, odczytu gita i innych sesji na pasku.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 1, 2, 4, 5, 8, 10, 13, 14.
**Ryzyka etapu:** UP1, UP3 i C1 (tabela w dzienniku); cztery ryzyka Aneksu B; R5 i R7 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy etapu:** `.claude/relai/work/USPRAWNIENIA_PANELU/E8/`. Wszystko, co nie jest rezultatem — sondy,
> zrzuty, wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi leżeć **poza** projektem (`%TEMP%`, katalog
> domowy, `~/.claude/dev-mods/`), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od `relai-`.
> Folder piętro wyżej (CLI 2.1.295) zostaje do końca planu.

1. **Sonda na żywo, przed kodem** (mod próbny). Trzy pytania: czy Claude uznaje „Zaczynamy” wysłane przyciskiem za zgodę na
   start etapu; czy `start_session` z `model` naprawdę rusza na Opus 5.6; czy ciąg start → otwarcie obok → odłączenie
   zostawia nową sesję na ekranie. Pierwsza odpowiedź „nie” → punkt 4 odpada, a wpis mówi dlaczego.
2. **Wiersz „następny krok”** — nowy plik w `panel/hooks/` (czysta funkcja: stan → wiersz) i `band.tsx`.
   a. kolejność: karta czekająca na odpowiedź → „Zaczynamy” → etap gotowy i niezapisane zmiany (oba przyciski obok siebie)
      → inna sesja czeka → nic;
   b. „Wybierz pracę…” stoi pierwszy, a „Otwórz E… obok” zaraz za nim, więc świeża sesja też ma ten przycisk;
   c. w trakcie pracy Claude (`isWorking`) wiersza nie ma;
   d. wynik i błąd kliknięcia stoją w tym samym wierszu, nie na dole panelu.
3. **„Otwórz E… obok”** — `launch.ts`, `register.tsx`.
   a. `model` i `effort` z linii metrycznej `STATUS.md` i promptu etapu; sesja wołająca ma słabszą klasę → wiersz mówi to
      przed kliknięciem;
   b. po starcie: otwarcie obok, potem odłączenie; nieudane otwarcie obok nie kasuje sukcesu startu, tylko mówi, gdzie
      sesja jest;
   c. drugi klik, także z innego okna, nie tworzy drugiej sesji: wiersz mówi „E… jest już otwarty” i ma „Pokaż”. Ślad
      ważny 10 minut albo do zmiany statusu etapu; plik przekazania pracy jest wzorem;
   d. `background` mówi, że sesję otwarto przyciskiem z paska, a zgody na start jeszcze nie ma;
   e. brak narzędzi aplikacji → dotychczasowy link; ten sam start dostaje karta w panelu (model i „Otwórz obok”).
4. **„Zaczynamy”** — `band.tsx`, `register.tsx`: w sesji, w której poszło `relai-stage`, tura się skończyła, a etap dalej
   czeka na start. Wysyła „Zaczynamy” raz. Karta z ostrzeżeniem o modelu → przycisku nie ma.
5. **„Commit i push”** — odczyt gita w `register.tsx`, słowa i progi w czystej funkcji.
   a. liczy zmienione pliki śledzone, nowe pliki, których nie było na początku sesji, i niewysłane commity. Dzięki temu stary
      plik poza gitem (w tym repo `.claude/launch.json`) nie trzyma przycisku na stałe;
   b. opis mówi „w folderze”; bez zdalnego repozytorium przycisk brzmi „Commit”; bez gita nie ma go wcale;
   c. wysyła do czatu polecenie, które każe najpierw sprawdzić zakres; samo nie uruchamia `git commit` ani `git push`.
6. **Agenci** — licznik po prawej stronie paska planu, gdy agent pracuje albo pracował w tej sesji i jest mod z komendą
   `relai-agents`; klik otwiera jego panel. W `progress/` znikają pasek, `steps.tsx`, `segments.ts` i ich testy; zostają
   panel agentów, komenda i koszt. Kopie rdzenia: `node core/tools/sync-panel-core.js`.
7. **Inna sesja czeka** — `list_sessions`, tylko `needs_input`, jedna, najdłużej czekająca; tytuł nigdzie nie jest zapisany.
   Brak narzędzia albo pola `state` → wiersza nie ma.
8. **Koszt odczytu** — git i lista sesji po końcu tury i najwyżej raz na minutę, nigdy w rysowaniu; zmierz czas obu.
9. **Pasek cache** — `cache-keeper/hooks/register.tsx`: cyfry równej szerokości i natywne rozmiary (2.1.299+) z rysunkiem
   zapasowym. Najpierw wzór przed i po, potem wybór Łukasza, potem kod.
10. **Zamknięcie etapu bez ramki z przyciskami** — `stage-closing.md` w `adapters/claude-code/` i `adapters/codex/`: w aplikacji,
    która ma paski RelAI, propozycja commita jest zdaniem, a ostatnia tura kończy się bez pytania z przyciskami. Zgoda na
    commit i na skasowanie katalogu roboczego dalej jest wymagana. Walidator adapterów ma przejść.
11. **Dokumenty i opisy** — `DESIGN.md` §3, `core/panel/commands.mjs` (opis moda i komendy), `docs/KOMENDY.md`, `README.md`,
    `marketplace.json`, `progress/.claude-plugin/plugin.json`, `core/templates/SPEC_PROMPT_ETAPU.md` (zdanie o pasku postępu),
    strona (`site/`), nowy wpis w `docs/DECYZJE.md` o rezygnacji z paska. Pozostałe miejsca: `git grep relai-progress`.
12. **Wydanie dodatkowe** — `relai`, `relai-panel`, `relai-progress`, `relai-cache-keeper` komendą `/relai-release`; wersje proponuje
    `release-check.js`, a tag, wypchnięcie i wydanie idą po osobnym „tak” każde.

Rzecz potrzebna spoza listy → sygnał odchylenia: odnoga, aneks albo „świadomie odłożone”. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_8.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji ma klasę `strong` albo wyższą; `git status --short` przed pracą pokazuje najwyżej
      `.claude/launch.json` albo niezacommitowany Aneks B (inaczej zatrzymaj się i zapytaj).
- [x] Sonda: trzy odpowiedzi z dowodem (log sondy, model nowej sesji, zdanie Łukasza), zapisane we wpisie.
- [x] Testy wiersza: każda pozycja kolejności z 2a i 2b, brak wiersza przy `isWorking` i gdy nie ma nic do zrobienia. Każdy
      nowy test pada na kodzie sprzed zmiany.
- [x] Podwójny klik: „Otwórz E… obok”, „Zaczynamy” i „Commit i push” wysyłają raz; druga sesja nie powstaje także z drugiego
      okna.
- [x] Dowód negatywny: test potwierdza, że „Otwórz obok” nie zapisuje pliku zgody, a „Commit i push” nie uruchamia
      `git commit` ani `git push`.
- [x] Git: testy na folderze bez gita, bez zdalnego repozytorium, ze starym plikiem poza gitem i z niewysłanym commitem.
- [x] Agenci (Aneks C: własny pasek `relai-progress` zamiast licznika): pasek jest przy pracy i po niej, znika w sesji bez
      agentów; panel agentów i koszt działają jak przed zmianą (testy, których zmiana nie dotyczy, bez zmian treści).
- [x] Czas odczytu gita i listy sesji zmierzony na tym repo; liczby we wpisie, a w rysowaniu nie ma żadnego odczytu.
- [x] Zgodność: testy panelu, `relai-progress` i `relai-cache-keeper` na 2.1.295 bez nowych porażek wobec stanu sprzed etapu
      (stan zapisujesz przed pierwszą zmianą).
- [ ] Próba na żywo przed wydaniem: Łukasz przechodzi drogę koniec etapu → „Otwórz obok” → „Zaczynamy” → agenci → „Commit
      i push”. Prośba mówi, co kliknąć i gdzie patrzeć (L-0395), warunki sprawdzasz sam (L-0397), a tura kończy się bez
      ramki z przyciskami (P-041).
- [x] Wygląd: zrzuty pasków w jasnym i ciemnym wyglądzie oraz w wąskim oknie; nic nie wychodzi poza ramkę.
- [x] Testy: sekcje wskazane przez `test-scope.js plan` („Mod panel”, „Mod progress”, „Mod cache-keeper”, „Panel rdzenia”,
      „Spójność adapterów”, „Strona” i zależne); zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`.
- [x] `node core/tools/sync-panel-core.js --check` i walidator adapterów bez uwag; `git grep` nie znajduje w dokumentach
      użytkownika zdania o pasku postępu jako o czymś, co działa.
- [x] Mody próbne zdjęte: lista pluginów i ustawienia takie jak przed etapem. Listę przed pracą zapisujesz do pliku.
- [x] Podstawy bezpieczeństwa na zmianie: `git grep` po wzorcu klucza nic nie zwraca; tytuły sesji i nazwy plików trafiają
      do rysunku jako tekst; argumenty komend nie idą przez powłokę. Zależności etap nie dodaje.
- [x] Wydanie: raport `release-check.js` czysty, wersje potwierdzone plikiem instalacji (zasada 10), po aktualizacji Łukasz
      widzi nowe paski w zainstalowanej wersji.
- [x] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem.
- [x] Pełny zestaw jednostkowy raz, przed commitem wydania: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`.
      Film pominięty za zgodą Łukasza z 2026-12-22 (BZ1). Nowa porażka nie przechodzi.
- [x] Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E8/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija — wtedy `find`/`du`)
      i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza katalogu wypisane z nazwy.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

1. `docs/plany/USPRAWNIENIA_PANELU/STATUS.md`: E8 → `ZREALIZOWANY <data>`, E4 → `GOTOWY DO STARTU`, linia w dzienniku
   wdrożenia; link do `PROMPT_ETAP_4.md` już jest w kolumnie `Prompt`.
1a. Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E8/` — raport, „tak”, kasowanie; liczby przed i po do wpisu
   z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md`: wpis (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez
   człowieka), podpis `Autor: RelAI (<model>) + Lukasz`; przegląd ryzyk UP1, UP3 i C1; lekcje do `docs/LEKCJE.md`,
   zachowanie silnika i aplikacji do `docs/PULAPKI.md` (P-084 po zmianie startu sesji).
3. Bramki manualne w `STATUS.md`: rozstrzygnięte zamykasz, nowe pozycje „Do zrobienia przez człowieka” dopisujesz.
4. `docs/STATE.md` i pozostałe dokumenty, których dotknął etap; linia „Aktywny plan” w `CLAUDE.md` i `AGENTS.md`.
5. **Uzgodnij `PROMPT_ETAP_4.md`** z repo po tym etapie wg `.claude/relai/templates/SPEC_PROMPT_ETAPU.md`: prompt powstał przed
   E8, więc popraw stan wyjściowy, liczby testów, numery linii i punkty, które E8 już załatwił. Jest jeszcze niewykonany, więc
   wolno go zmienić.
6. Commit — propozycja, conventional po angielsku.
