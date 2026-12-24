# PROMPT_ETAP_5 — zakładka „Teraz” i Komendy w stylu Szlaku

Plan: USPRAWNIENIA_PANELU • Etap: **E5 z E8** • Wygenerowano: 2026-12-24 (autor: Opus 5.6, w rytuale „Na koniec” etapu E2 planu NOWY_WYGLAD) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (nowy układ zakładek, twarde granice rysowania i zgodność ze starą wersją silnika).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/USPRAWNIENIA_PANELU/PLAN.html` | sekcje 5, 6 (wiersz E5), 7, 8 oraz Aneksy D i E. Pierwsze linie to osadzone pismo: szukaj `id="s5"` i czytaj zakresami |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | 4.1a, 4.1b (tabela scen, gotowe części, droga zapasowa), 5, 6, 8, 9, 12 |
| `docs/plany/NOWY_WYGLAD/WZOR.md` | uwagi Łukasza dosłownie, kolejność zakładki, progi |
| `docs/plany/NOWY_WYGLAD/WZOR/kod/view.tsx` | zakładki „Teraz” i Komendy z przyjętego wzoru: dane, kolejność, słowa |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/D_proba_E3.md` | sekcje 1, 5 i 6: odmiana A, pas, budżet kafli |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/B_ux.md` | znaleziska B3.10, B3.12, B3.14 i B3.22 |
| `panel/hooks/trail-draw.tsx` i jego test | części Szlaku jako elementy, z których składasz obie zakładki |
| `panel/hooks/{register.tsx,pane-commands.tsx,pane-now.tsx,pane-strip.tsx,pane-frame.tsx,pane-parts.tsx,since.ts}` | dzisiejszy układ, który zmieniasz |
| `core/panel/{scene-now.mjs,scene-commands.mjs,scene.mjs,trail.mjs}` | sceny i ich granice |
| `docs/LEKCJE.md` | pełne brzmienie zasad 4, 5, 13 i 15 oraz L-0400, L-0402, L-0404, L-0406, L-0407, L-0409 |
| `docs/PULAPKI.md` | P-024, P-064, P-089, P-091, P-092, P-093, P-094 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Wygląd to **Szlak**; sceny, ikony i części są przyjęte przez Łukasza („przyjmuje”, 2026-12-24). Nie rysujesz własnych.
- Kolejność zakładki: zakładki z ikoną, pas na pytanie i wynik, scena, karta tego, co trwa, kafle, listy.
- Funkcje komend bez zmian: formularze, karty „Tak / Nie”, pas z E4, tabela wersji `since.ts`.
- „Teraz” czyta tylko dane bieżącej sesji i plików planu, żeby otwierała się szybko.
- Formularz otwiera się nad kaflami. Mod, którego nie ma, dostaje „Kopiuj polecenie” i zdanie, co zrobić potem.
- Trzy etapy idą równolegle, każdy na własnej gałęzi (D-99, Aneks E). Scala je sesja prowadząca.
- **Granica:** Koszty, Oszczędności, Dokumenty, Mapa i Pomoc dostają tylko nowy pasek zakładek; ich wnętrze to E6. Połączenie
  Kosztów z Oszczędnościami to E6, więc do jego końca zakładek jest siedem. Wydania w tym etapie nie ma.

## Stan wyjściowy (co realnie zastajesz)

Wydane: `relai` 3.13.1, `relai-panel` 0.26.1. E4 panelu i E2 planu NOWY_WYGLAD są w repo, niewydane. Testy z 2026-12-24:
panel 459 z 459 na 2.1.355 i 454 z 459 na 2.1.295 (pięć znanych porażek: trzy „the band order”, „the plan bar, calm”,
„the bar in the tool's own colors”); pełny zestaw 19 komend, 2362 testy, 0 porażek.

```
core/panel/trail.mjs, trailkit.mjs        # kafel, lista, nagłówek, karta, zakładki, siatka, światło pod kursorem
core/panel/scene.mjs, scene-*.mjs         # sześć scen; scene-now i scene-commands są Twoje do wpięcia
core/panel/icons-{commands,mods,panel}.mjs
core/panel/theme.mjs                      # TAB_ICONS ma już „now” i sześć zakładek
panel/hooks/trail-draw.tsx                # trailDraw(el, { px, isDrawn, isLit }): części z polami do kliknięcia i wersją słowną
panel/hooks/register.tsx                  # 788 linii; panel otwiera się na Komendach, „Teraz” to pasek nad nimi (pane-now.tsx)
docs/plany/NOWY_WYGLAD/WZOR/narzedzia/    # podglad.mjs (strona ze scenami do Edge), pomiar.ps1, panel-foto.ps1, zamkniecie.mjs
```

**Czego jeszcze nie ma (zakres tego etapu):** zakładki „Teraz”, kafli komend i modów, sceny w żadnej zakładce, paska
zakładek z ikonami, projektu bez planu z przyciskiem „Przygotuj plan…”, testu wagi złożonej zakładki.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 4, 5, 13, 15.
**Ryzyka etapu:** NW1, NW2 i UP1 (tabela w dzienniku); R5, R6 i R7 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/USPRAWNIENIA_PANELU/E5/`.** Wszystko tymczasowe — skrypty
> pomiarowe, zrzuty, wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi leżeć **poza** projektem (`%TEMP%`,
> katalog domowy), wpisujesz do wpisu etapu **z nazwy**, a jego nazwę zaczynasz od `relai-`.

**Praca równoległa:** jesteś na własnej gałęzi w osobnym folderze roboczym. Zmieniasz wyłącznie `panel/**` i ten prompt;
w `core/panel/` możesz dodać nowy plik albo eksport, a istniejący zmieniasz tylko przy usterce i wypisujesz to we wpisie.
Kopie robi `node core/tools/sync-panel-core.js`. Claude Code 2.1.295 do testów zgodności leży tylko w głównym folderze projektu, nie w Twojej gałęzi:
`<główny folder>/.claude/relai/work/USPRAWNIENIA_PANELU/cli-2.1.295/node_modules/.bin/claude`; tylko uruchamiasz, nic tam nie zapisujesz. Nie ruszasz `mods/`, `progress/`, `effort/`, `input-router/`, `model-router/`,
`browser/`, `research/`, `core/templates/` (poza kopiami z generatora) ani wspólnych dokumentów z listy w „Na koniec”.

1. **Zakładka „Teraz”** — `panel/hooks/pane-now.tsx`: pierwsza i otwierana domyślnie. Scena `sceneNow`, karta etapu z punktami
   weryfikacji i głównym przyciskiem, kafle: koszt tej sesji, najbliższy limit, zmienione dokumenty, postęp planu. Każdy kafel
   prowadzi do swojej zakładki.
2. **Projekt bez planu (U10)** — „Przygotuj plan…” z polem na opis, przez kartę „Tak / Nie”; koszt, limit i dokumenty działają.
3. **Pasek zakładek** — `trailDraw().tabs` w `panel/hooks/pane-parts.tsx` albo `pane-frame.tsx`, klawisze 1–7. Zapisana wartość
   zakładki sprzed zmiany otwiera to samo miejsce co dotąd. Przy ok. 254 px dłuższe słowa się ucinają: rozstrzygnij, czy skrócić
   słowa, czy oddać miejsce ikonom.
4. **Komendy** — `panel/hooks/pane-commands.tsx`: scena `sceneCommands`, polecana komenda, kafle w trzech grupach i mody.
   Kafel klikalny w całości (U14), formularz nad kaflami, brak moda z „Kopiuj polecenie” i zdaniem, co dalej (U12).
5. **Formularz strażnika cache (U22)** — według znaleziska B3.22.
6. **Waga** — sceny dostają `most`: resztę budżetu zakładki. Zakładka ≤ 280 tys. znaków i waga ≤ 1 200; test na najcięższych
   danych najpierw potwierdza, że program je widzi.
7. **Droga zapasowa** — terminal, VS Code, telefon i 2.1.295 mają te same dane i akcje słowami.
8. **Tester i recenzent** — dwa osobne subagenty: pierwszy pisze testy i podkłada defekty, drugi czyta diff tylko do odczytu.
   Znaleziska WYSOKIE i ŚREDNIE poprawiasz przed zamknięciem.

Rzecz potrzebna spoza listy → sygnał odchylenia: zapisujesz ją we wpisie jako „świadomie odłożone” albo pytasz. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_5.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji ma klasę `strong` albo wyższą, a E2 planu NOWY_WYGLAD ma status `ZREALIZOWANY`.
- [x] Panel otwiera się na „Teraz”; test: etap, koszt, limit i dokumenty widać, a każdy kafel prowadzi do swojej zakładki.
- [x] Projekt bez planu: test pokazuje „Przygotuj plan…”, kartę i treść wysyłaną do czatu; projekt z planem tego nie ma.
- [x] Wszystkie 16 komend i komendy modów są osiągalne; test wypisuje brakujące i ma przypadek, który musi paść.
- [x] Przy 31 kolumnach pytanie i pierwszy przycisk stoją bez przewijania, ze sceną (ryzyko NW1).
- [x] Najcięższe dane „Teraz” i Komend: program je widzi, rysunek < 131 072 znaków, zakładka ≤ 280 tys. znaków, waga ≤ 1 200.
- [x] Stan z 0.26.1 (zapisana zakładka, otwarty formularz, czekająca karta) otwiera się bez błędu.
- [x] Podgląd obu zakładek w Edge przy sześciu szerokościach od 31 do 94 kolumn, ciemny i jasny; kontrast napisów co najmniej 4,5 : 1.
- [x] Testy: jednostkowe sekcji „Mod panel” i „Panel rdzenia” z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą
      komendą, każdy przebieg z `record`); panel także na 2.1.295, po bieżącej wersji (P-092), bez nowej porażki.
- [x] `sync-panel-core.js --check` bez różnic; `claude plugin validate panel` bez błędów.
- [x] Raport testera i recenzenta we wpisie: co znaleźli, co poprawione, co zostaje i dlaczego.
- [x] Dowód negatywny: `git diff --stat main` nie pokazuje plików spoza `panel/`, `core/panel/`, kopii generatora i tego planu.
- [x] Podstawy bezpieczeństwa na zmianie: wzorzec klucza nic nie zwraca, opis planu od człowieka trafia do czatu jako tekst. Zależności
      etap nie dodaje.
- [x] Plik `docs/plany/USPRAWNIENIA_PANELU/WPIS_ETAP_5.md` z gotowym wpisem dziennika, lekcjami i listą dla sesji prowadzącej.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Film i strona
      pominięte (D-97). Nowa porażka nie przechodzi.
- [x] Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E5/` przejrzany raportem i zmierzony (`find`/`du`); kasuje go sesja
      prowadząca po „tak” Łukasza. Artefakty spoza katalogu wypisane z nazwy.

Obejrzenie w żywej aplikacji i odbiór przez Łukasza robi sesja prowadząca po scaleniu: okno aplikacji jest jedno dla trzech etapów.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

Etap idzie równolegle z dwoma innymi, więc wspólne dokumenty zmienia tylko sesja prowadząca. Ty zostawiasz jej komplet w jednym pliku.

1. `STATUS.md` zmienia sesja prowadząca. We `WPIS_ETAP_5.md` podajesz gotową linię statusu i dziennika wdrożenia.
1a. Katalog roboczy: raport z liczbami do wpisu; kasowanie po scaleniu.
2. `WPIS_ETAP_5.md`: wpis wg `SPEC_DZIENNIK.md` (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez
   człowieka), podpis `Autor: RelAI (<model>) + Lukasz`; pod nim lekcje, pułapki, zmiany do `DESIGN.md` i wpływ na NW1 i UP1.
3. Bramki manualne: propozycje linii w tym samym pliku.
4. `docs/STATE.md`, `docs/DZIENNIK.md`, `docs/LEKCJE.md`, `docs/PULAPKI.md`, `docs/DECYZJE.md`, `docs/ARTEFAKTY.md`,
   `docs/zasoby/PANEL_RELAI/DESIGN.md`, `CLAUDE.md` i `AGENTS.md`: nie ruszasz ich.
5. Prompt E6 generuje sesja prowadząca po scaleniu; Ty dopisujesz we wpisie, co E6 zastanie.
6. Commit na własnej gałęzi, conventional po angielsku, z linią `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
   Zgodę na commity w gałęziach etapów Łukasz dał 2026-12-24. Niczego nie wypychasz i nie scalasz.
