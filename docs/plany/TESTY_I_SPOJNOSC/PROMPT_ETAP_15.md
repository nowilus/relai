# PROMPT_ETAP_15 — Mod relai-effort pyta rzadko i daje wybór

Plan: TESTY_I_SPOJNOSC • Etap: **E15 z E15** (kolejność: E13 → E10 → E14 → E11 → **E15** → E12; po tym etapie zostaje E12) • Wygenerowano: 2026-12-22 (autor: Opus 5.6, razem z Aneksem H) • Wykonawca: **Opus 5.6 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (zachowanie karty z limitem czasu trzeba najpierw zmierzyć, a mod działa
> przy każdej wiadomości człowieka).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | wyłącznie Aneks H (Grep `id="aneks-h"`, odczyt zakresem): zachowanie, przypadki brzegowe, ryzyka |
| `docs/PULAPKI.md` | P-063 (`turn.step`, komendy), P-067 (atrapa `$.ui.ask`), P-068 (budżet hooka 10 s) |
| `docs/LEKCJE.md` | pełne brzmienie zasad 3, 4, 5, 7, 13 i 15 |
| `effort/hooks/register.tsx` | 193 l., czytaj zakresami do 100 l.: hook `prompt.submit`, `turn.step`, `turn.complete`, komenda i panel |
| `effort/hooks/judge.ts` i `effort/hooks/judge-prompt.ts` | werdykt, limit 4000 znaków zadania, `stageEffort`, instrukcja sędziego |
| `effort/hooks/register.test.ts` | atrapa świata moda: sędzia, karta, liczniki wywołań |
| `core/panel/plan-state.mjs` | czytanie aktywnego planu i etapu — kandydat do ponownego użycia zamiast własnego parsera |
| `docs/TESTY.md` | wiersz „Mod effort”; „Panel rdzenia”, jeśli dotkniesz rdzenia |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Typy API modów:
`panel/.claude-plugin/types/claude-code/index.d.ts` (duży plik, Grep po nazwie) i skill
`plugin-authoring`. Polecenia Bash bez gołego `cd`. Dokument `.md` zmieniasz wyłącznie Edit/Write.
Skrypt z wyrażeniem regularnym albo ścieżką Windows piszesz narzędziem Write.

## Decyzje już podjęte — nie otwierasz ich ponownie

Wszystkie z Aneksu H (wywiad z Łukaszem 2026-12-22):

- **Karta przed odpowiedzią**, jak dziś, tylko rzadko. Pasek nad promptem i automat jako domyślny są
  odrzucone; tryb automatyczny zostaje do włączenia w panelu.
- **Próg 600 znaków**, w panelu 300, 600 albo 1000. Poniżej progu sędzia nie jest wywoływany.
- **Propozycje w obie strony** — także obniżenie.
- **Start etapu:** jedna ocena całego promptu etapu przy pierwszej wiadomości po karcie startu, potem
  zwykły próg. Mod w etapie nie milknie całkiem.
- **Cztery odpowiedzi:** „Przełącz na tę odpowiedź”, „Przełącz na całą sesję”, „Zostaw jak jest”,
  „Nie pytaj w tej sesji”.
- **Własny tekst w karcie („Other”) jest poleceniem użytkownika.** Każda intencja ustawienia konkretnego
  effortu ma być wykonana, także gdy poziom różni się od proponowanego (sesja `high`, propozycja
  `medium`, tekst „ustaw effort niski” → `low`). Liczy się intencja, nie stała lista zwrotów.
- **Limit czasu 3 minuty**, w panelu 1, 3, 5 albo bez limitu; po czasie praca rusza bez zmiany.
- **Język** z wiersza „Język projektu” w `docs/USTAWIENIA.md`: polski albo angielski (domyślnie angielski).
- **Każde ustawienie ma przycisk w panelu**; komenda jest zapasem.
- **Granica zakresu:** `relai-model-router` i inne mody bez zmian. Numer wersji moda, wpis marketplace
  i wydanie robi E12. Zmiana wspólnych plików w `core/panel/` tylko wtedy, gdy rejestr albo odczyt
  planu tego wymaga — wtedy synchronizujesz kopie (`core/tools/sync-panel-core.js`).

## Stan wyjściowy (co realnie zastajesz po E11)

RelAI 3.11.1 wydany; E10, E14 i E11 leżą w repozytorium niewydane. Mod `relai-effort` 0.2.1, bez zmian
od 3.10.0. Na maszynie Łukasza działa wersja wydana, więc poprawkę sprawdzasz z `--plugin-dir effort`
(zasada 10).

```
effort/hooks/register.tsx       # hooki: prompt.submit (sędzia i karta), turn.step (nadpisanie), komenda, panel
effort/hooks/judge.ts           # stageEffort, decision, parseVerdict (odrzuca powód od 12 słów), judgeRequest
effort/hooks/judge-prompt.ts    # instrukcja sędziego; pytanie 1 „conversation → low” wygrywa z „keep”
effort/hooks/ledger.ts          # zapis do ~/.claude/relai/oszczednosci/rejestr/; bez śladu karty i odpowiedzi
effort/hooks/core/              # kopie z core/panel (zgoda, rejestr, skaner sekretów)
effort/hooks/*.test.ts          # testy moda, uruchamiane przez `plugin test`
effort/types/index.d.ts         # kontrakt wartości $.state
effort/README.md                # opis dla człowieka; nagłówek mówi jeszcze 0.2.0
```

Fakty o API, sprawdzone w typach 2026-12-22 (zachowania nie mierzono):

- `$.ui.ask` nie ma limitu czasu ani sygnału przerwania; przyjmuje 2–4 opcje i własny tekst, a po
  zamknięciu karty odrzuca obietnicę. Limit trzeba zbudować wyścigiem z `$.clock.sleep`.
- Budżet hooka 10 s stoi w miejscu, gdy trwa wywołanie `$`, z wyjątkiem czekania na `$.clock`. Nie
  wiadomo, co się dzieje, gdy trwają oba naraz.
- `prompt.submit` ma w typach pole `command` (komenda) i `turnId` (wiadomość w trakcie tury). P-063
  mówi, że na 2.1.321 komenda nie wywoływała `prompt.submit` — sprawdź na obecnej wersji.

**Czego jeszcze nie ma (to jest zakres tego etapu):** progu, limitu czasu, poziomu na sesję, wyciszenia,
oceny promptu etapu, wersji polskiej, śladu karty w rejestrze i pomiaru cache na Opus 5.6.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 5, 7, 13, 15.
**Ryzyka etapu:** cztery wiersze w Aneksie H, punkt 5.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E15/`.** Wszystko tymczasowe — sonda,
wyjścia narzędzi, notatki — powstaje tam. Leżą w nim już `analiza.js`, `cache.js` i `wynik.json`
z analizy logów do Aneksu H; `wynik.json` zawiera fragmenty promptów, więc nie trafia do repozytorium.
Artefakt, który z natury musi leżeć **poza** projektem, wpisujesz do wpisu dziennika **z nazwy**, a jego
nazwę zaczynasz od `relai-e15-…`.

0. **Krok ⚑ — jedno pytanie do człowieka przed zmianą plików**, części:
   - zgoda na sesje sondy i pomiaru na subskrypcji (propozycja: do 6 krótkich sesji; próg limitu
     z ustawień globalnych);
   - zgoda na sprawdzenie sędziego na promptach z logów (propozycja: 12 promptów od 600 znaków
     z projektu RelAI, bez projektów klientów; te same treści trafiły już raz do sędziego);
   - kto klika kartę w próbie na żywo: `claude -p` jej nie pokaże, potrzebny jest człowiek w aplikacji.
1. **Sonda w katalogu roboczym, przed kodem moda.** Mały mod testowy odpowiada na cztery pytania:
   (a) czy wyścig `$.ui.ask` z `$.clock.sleep` na 3 minuty mieści się w budżecie hooka;
   (b) czy karta po czasie znika z ekranu, a jeśli zostaje — czy późne kliknięcie albo praca Claude
   ją zamyka; (c) czy `prompt.submit` widzi komendę `/relai:relai-stage` i start z `--zgoda-panelu`;
   (d) jaki udział wejścia idzie z cache po zmianie poziomu na Opus 5.6.
   (a) albo (b) nie przechodzi, albo (d) wychodzi poniżej 90% → **stop i pytanie do człowieka**
   z wariantami (np. własna karta nad promptem trzymana przed startem odpowiedzi).
2. **`effort/hooks/register.tsx` i nowe małe moduły obok** — zachowanie z Aneksu H, punkty 3 i 4:
   - próg liczony od przyciętego tekstu wiadomości; wiadomość z `turnId` bez karty;
   - trzy stany poziomu: ta odpowiedź, sesja, brak; poziom sesji przeżywa komendy i kompakcję;
   - wyciszenie do końca sesji i jego cofnięcie;
   - karta z czterema odpowiedziami i limitem czasu; zamknięcie = „Zostaw jak jest”; spóźnione
     kliknięcie bez skutku;
   - własny tekst: sama nazwa poziomu (`low`, „niski”) rozpoznana w kodzie, każdy inny tekst czyta model
     sędziego (po skanie sekretów) i oddaje poziom, zasięg (ta odpowiedź albo sesja; bez wskazania — ta
     odpowiedź) albo „zostaw” / „nie pytaj”. Rozpoznany poziom wchodzi bez drugiej karty. Intencja
     niejasna albo błąd modelu → poziom bez zmian i komunikat dla człowieka;
   - plik `register.tsx` ma 193 linie: logikę karty, etapu i tekstów wydzielasz, nie dopisujesz.
3. **Start etapu:** po `/relai-stage` mod ustala etap z argumentu albo z aktywnego planu, czyta jego
   prompt i przy pierwszej wiadomości człowieka daje go sędziemu razem z zalecanym poziomem. Limit
   4000 znaków w `judgeRequest` jest na to za mały (prompt etapu ma ok. 10 tys. znaków) — dobierz
   większy dla tej ścieżki. Etap niejednoznaczny → bez oceny. Karta podaje numer etapu.
4. **Sędzia:** `judge-prompt.ts` bez reguły, która każdą rozmowę obniża do „low”; powód w języku
   projektu; za długi powód skracany, a nie odrzucany. Test na promptach z kroku ⚑.
5. **Teksty** karty, zgody, panelu, stopki i komunikatów po polsku i angielsku, w jednym module.
6. **Panel:** próg, limit czasu, tryb, bieżący poziom z przyciskiem powrotu do ustawienia sesji,
   wyciszenie z cofnięciem, wyłącznik. Próg i limit czasu zostają między sesjami (`$.store`).
7. **Rejestr:** źródło oceny (prompt, etap), długość, czy karta się pokazała, odpowiedź (w tym upływ
   czasu). Sprawdź, że czytniki rejestru (panel, kokpit) znoszą nowe pola i stare rekordy.
8. **Dokumenty:** `effort/README.md` (zachowanie, bez obietnic niezmierzonych), wiersz moda w `README.md`,
   wpis w `docs/ARTEFAKTY.md` (instrukcja sędziego, wersja 3), pułapki z sondy do `docs/PULAPKI.md`.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_15.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Krok ⚑ rozstrzygnięty przed zmianą plików, odpowiedzi w sekcji „Bramki manualne” `STATUS.md`.
- [ ] Sonda: odpowiedzi (a)–(d) z liczbami i wersją Claude Code we wpisie dziennika.
- [ ] Testy moda, dowód negatywny: „Zaczynamy” poza startem etapu, „Commit”, wiadomość 599 znaków
      i wiadomość w trakcie tury → zero wywołań sędziego i zero kart; 600 znaków → jedno wywołanie.
- [ ] Testy moda: każda z czterech odpowiedzi, upływ czasu, zamknięcie karty i spóźnione kliknięcie;
      poziom sesji trwa po krótkiej wiadomości i po komendzie, a kończy go zmiana `/effort`.
- [ ] Własny tekst w karcie: testy moda na ścieżkę poziomu, zasięgu, „nie pytaj”, tekstu niejasnego i błędu
      modelu; próba na prawdziwym modelu sędziego (zgoda z kroku ⚑) na co najmniej 12 zwrotach po polsku
      i angielsku, z odmianą, literówką i przeczeniem („nie ustawiaj low, zostaw high”) — wszystkie
      jednoznaczne intencje wykonane, lista „tekst → wynik” we wpisie dziennika.
- [ ] Testy moda: po `/relai-stage` „Zaczynamy” daje jedną ocenę promptu etapu, druga krótka wiadomość
      żadnej; brak promptu albo dwa plany → bez oceny; start z `--zgoda-panelu` → ocena przy komendzie.
- [ ] Testy moda: projekt z „Polski” w ustawieniach ma polską kartę i panel, bez pliku — angielskie;
      powód dłuższy niż limit daje kartę, a nie błąd.
- [ ] Powtórka na logach: skrypt z progiem 600 liczy 35 ocen z 394 dopasowanych promptów z Aneksu H.
- [ ] Sędzia na promptach z kroku ⚑: lista „prompt → poziom → powód” pokazana Łukaszowi i przyjęta.
- [ ] Na żywo w aplikacji z `--plugin-dir effort` albo równoważnym ładowaniem: karta przy długim
      poleceniu, cisza przy krótkim, start etapu, upływ czasu, panel w jasnym i ciemnym motywie. Klika
      człowiek (krok ⚑).
- [ ] `claude plugin validate effort` bez błędów; `node core/tools/validate-adapters.js` → 0;
      `test-scope.js check` → 0; kopie `core/panel` w modach zgodne, jeśli rdzeń się zmienił.
- [ ] Testy: jednostkowe sekcji „Mod effort” i innych dotkniętych z `test-scope.js plan` (zdanie „Zakres
      testów: …” przed pierwszą komendą, ocena wpływu zgodnie z werdyktem `Delegacja:`, każdy przebieg
      z `record`). Testy modów uruchamiasz w Bashu, nie przez `cmd` (L-0387).
- [ ] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z autorem i czterema sekcjami szablonu.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku
      z `record`; wszystko zielone.
- [ ] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E15/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem (`%TEMP%/relai-e15-…`) wypisane
      z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E15 → `ZREALIZOWANY <data>`, E12 → `GOTOWY DO STARTU`, linia
   w dzienniku wdrożenia.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E15/` — raport, „tak”, kasowanie; liczby przed
   i po do wpisu, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis z czterema sekcjami, podpis `Autor: RelAI (Opus 5.6) + Lukasz`; lekcje do
   `docs/LEKCJE.md`, przegląd ryzyk. Dziennik ma ok. 135 KB przy progu 150 KB — sprawdź przed wpisem.
3. Bramki manualne w `STATUS.md` z sekcji „Do zrobienia przez człowieka” tego wpisu.
4. `docs/STATE.md` (299 linii przy progu 300: podmieniasz, nie dopisujesz) oraz linia „Aktywny plan”
   w `CLAUDE.md` i `AGENTS.md`.
5. `PROMPT_ETAP_12.md` już istnieje: aktualizujesz jego „Stan wyjściowy”, lekturę i zakres wydania
   o stan po E15 (mod `relai-effort` do wydania, numer z `release-check.js`).
6. Commit — propozycja, conventional message po angielsku (np. `feat(effort): ask rarely, add session
   level and timeout (TESTY_I_SPOJNOSC E15)`), z linią `Co-Authored-By`.
