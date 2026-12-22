# Zgodność z innymi pluginami

RelAI rzadko jest jedynym źródłem instrukcji w sesji. Obok niego ładują się Twoje reguły globalne,
opisy agentów i skille innych pluginów, a część z nich mówi co innego niż RelAI. Ta strona wyjaśnia,
kto wtedy wygrywa, jak znaleźć takie miejsca u siebie i co można z nimi zrobić.

## Co prowadzi RelAI, a co zostawia innym

W projekcie RelAI cztery sprawy prowadzi RelAI, także wtedy, gdy stała reguła spoza projektu mówi co
innego:

| Sprawa | Jak robi to RelAI |
|---|---|
| Planowanie | plan i status w `docs/plany/<TEMAT>/`, zamrożenie po akceptacji, etapy z gotowymi promptami |
| Testy | podejście wybiera projekt, a zakres liczy `test-scope.js` z mapy `docs/TESTY.md` |
| Przegląd zmian | sesja czyta własny diff przed słowem „gotowe”; agent przeglądu startuje na zlecenie RelAI albo Twoje |
| Definicja ukończenia | testy w zakresie, przegląd diffu, cztery linie zgłoszenia i wpis w dzienniku |

Gdy sesja pomija przez to cudzą regułę, mówi o tym jednym zdaniem. Twoje polecenie w rozmowie jest
ważniejsze od obu stron.

Wszystko poza tą czwórką zostaje po staremu. Reguły bezpieczeństwa, stylu kodu czy nazewnictwa z innych
źródeł działają w projekcie RelAI tak samo jak wszędzie. Styl odpowiedzi narzucony przez inny plugin
dotyczy rozmowy, a nie plików, które sesja zapisuje.

## Jak znaleźć kolizje u siebie

Uruchom `/relai-audit`. Sekcja „Kolizje z otoczeniem” podaje plik, linię i obszar każdego trafienia
i ma trzy możliwe stany: kolizje, brak kolizji albo „nie sprawdzono”, gdy narzędzie nie miało dostępu
do katalogu.

Narzędzie szuka sześciu sygnałów:

| Sygnał w raporcie | Co znaczy |
|---|---|
| `pokrycie-procent` | reguła wymaga pokrycia testami w procentach |
| `test-pierwszy` | reguła każe zawsze albo obowiązkowo zaczynać od testu |
| `agent-proaktywny` | agent planowania albo przeglądu ma w opisie „MUST BE USED” lub „PROACTIVELY” |
| `plan-poza-docs-plany` | reguła każe zapisywać plan poza `docs/plany/` |
| `styl-skrotowy` | reguła albo skill narzuca styl skrótowy każdej odpowiedzi |
| `skill-z-dwoch-zrodel` | skill o tej samej nazwie jest dostępny z dwóch miejsc |

Czyta wyłącznie pliki Markdown z katalogu użytkownika: `CLAUDE.md` i `AGENTS.md`, reguły z `rules/`,
nagłówki agentów, pliki `SKILL.md` oraz agentów i skille zainstalowanych pluginów. Nie otwiera ustawień,
definicji hooków, `.claude.json`, `.mcp.json` ani poświadczeń. Z tego powodu nie wie, czy dany plugin
jest włączony, i raport mówi o tym przy trafieniach z pluginów.

Lista sygnałów jest zamknięta, więc „brak kolizji” znaczy „żaden z sześciu sygnałów”. Pozostałe znane
kolizje opisuje tabela niżej.

## Znane kolizje i co z nimi zrobić

Tabela pochodzi z audytu promptów RelAI. „ECC” to pakiet reguł i agentów Everything Claude Code.
Kolumna „W raporcie” mówi, czy `/relai-audit` pokaże taką kolizję.

| # | Obszar | Skąd się bierze | Co robi RelAI | Co możesz zrobić | W raporcie |
|---|---|---|---|---|---|
| K1 | Planowanie | agent `planner` i reguły ECC, które każą pisać PRD, `system_design` i `task_list` | plan powstaje w `docs/plany/` | wyłącz agenta albo regułę, jeśli pracujesz głównie w projektach RelAI | tak |
| K2 | Testy | reguły z progiem 80% pokrycia i obowiązkowym TDD, agent `tdd-guide` | testy w zakresie zmiany; TDD wtedy, gdy projekt je wybrał | chcesz TDD w projekcie: ustaw `Podejście do testów` w `docs/USTAWIENIA.md` zamiast reguły globalnej | tak |
| K3 | Przegląd zmian | reguła obowiązkowego przeglądu i agenci z „MUST BE USED” | agent przeglądu startuje na zlecenie RelAI albo Twoje | poproś o przegląd wprost albo użyj `/relai-crew review` | agenci tak, sama reguła nie |
| K4 | Delegowanie | reguła „uruchamiaj agentów bez pytania, zawsze równolegle” | załoga `/relai-crew` deleguje tylko duże i niezależne zadania | usuń regułę, jeśli sesje uruchamiają zbyt wielu agentów | nie |
| K5 | Reguły dla plików `*.js` | reguły TypeScript ładowane przy każdym pliku `.js` | nic; to styl kodu, więc reguła działa | zawęź `paths` w nagłówku reguły, jeśli nie pasuje do projektu | nie |
| K6 | Hooki jakości | własne hooki użytkownika robiące to samo co `auto-format`, `quality-gate` i `console-log-warn` | uruchamia swoje hooki niezależnie od cudzych | sprawdź w swoich ustawieniach, czy to samo nie biegnie dwa razy, i zostaw jedno | nie; narzędzie nie czyta ustawień |
| K7 | Styl tekstu | plugin narzucający skrótowy styl każdej odpowiedzi, np. caveman | dokumenty i prompty pisze pełnymi zdaniami, w rozmowie styl zostaje | wyłącz ten styl na czas pracy, w której czytasz długie wyjaśnienia | tak |
| K8 | Humanizacja | plugin `humanizer` reaguje na te same prośby co `/relai-humanize` | komenda pokazuje dwie wersje i pilnuje liczb, dat i linków | wywołuj `/relai-humanize` z nazwy albo zostaw jeden z dwóch | nie; skille mają różne nazwy |
| K9 | Bezpieczeństwo | agent `security-reviewer` i wbudowany `security-review` obok `/relai-security` | nic nie wyłącza; bezpieczeństwo jest poza czwórką | zależności skanuj `/relai-security`, a do przeglądu kodu wybierz jedno narzędzie | agent tak, jako przegląd zmian |
| K10 | Wybór modelu | agenci z modelem przypiętym w polu `model:` | model etapów i załogi wybierasz w RelAI; cudzych agentów to nie obejmuje | zmień albo usuń pole `model:` w pliku agenta | nie |
| K11 | Własne reguły globalne | np. reguła „tyle rund pytań, ile potrzeba” obok krótkiego wywiadu startowego RelAI | przy zakładaniu projektu i przed planem pyta raz, najwyżej o trzy rzeczy | chcesz dłuższego wywiadu: powiedz to w rozmowie, Twoje polecenie ma pierwszeństwo | nie |

RelAI nigdy nie zmienia plików w Twoim katalogu użytkownika, także gdy raport je wskazuje. Każdą zmianę
z kolumny „Co możesz zrobić” robisz samodzielnie. Kopia pliku przed zmianą wystarczy, żeby się wycofać.

## Różnice między narzędziami

- **Claude Code** — pierwszeństwo RelAI przypomina hook startu sesji, a `/relai-audit` ma sekcję kolizji
  i kontrolę mapy testów.
- **Codex** — te same zasady pierwszeństwa są w hooku startu i w `AGENTS.md`. Narzędzie kolizji czyta
  katalog `~/.codex`. Piaskownica Codeksa może tego odczytu odmówić i wtedy raport mówi „nie
  sprawdzono”.
- **Cursor** — nie ma jeszcze ani reguły pierwszeństwa, ani sekcji kolizji. Gdy reguła użytkownika
  w Cursorze przeczy RelAI, rozstrzygnij to w rozmowie albo dopisz własną regułę projektu.

Co jeszcze różni te trzy narzędzia, opisuje [Przenośność](PRZENOSNOSC.md).
