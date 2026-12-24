# PROMPT_ETAP_5 — logo, README i wydanie nowego wyglądu

Plan: NOWY_WYGLAD • Etap: **E5 z E7** • Wygenerowano: 2026-12-24 (autor: Opus 5.6, po zamknięciu E7 planu USPRAWNIENIA_PANELU) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeża sesja — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (znak marki i publiczne wydanie dziesięciu komponentów, którego nie da się cicho cofnąć).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/NOWY_WYGLAD/PLAN.html` | sekcje 2, 6 (wiersz E5), 7 i 9. Pierwsze linie to osadzone pismo: szukaj `id="s6"` |
| `docs/plany/NOWY_WYGLAD/STATUS.md` i `docs/plany/USPRAWNIENIA_PANELU/STATUS.md` | bramki manualne obu planów: część z nich blokuje wydanie |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | 3.7, 4.1b, 5 i 5.1: litery Nunito, ikony, kolory, zakazy wyglądu |
| `docs/zasoby/branding/zbuduj.js` i `docs/zasoby/branding/zrodla/` | jak dziś powstają logo, baner i diagram; treść diagramu do zachowania |
| `docs/zasoby/PANEL_RELAI/GRAFIKI/wektor.mjs`, `zapisz-art.mjs` | droga od arkusza Codeksa do kształtów |
| `docs/plany/NOWY_WYGLAD/WZOR/narzedzia/arkusze.mjs` | treść poprzednich zleceń dla Codeksa: ten sam styl rysunku |
| `core/panel/{trailkit.mjs,drawntext.mjs,icons-panel.mjs}` | `iconSvg`, `wordsSvg` i 48 ikon, w tym po jednej dla każdej z 16 komend |
| `README.md`, `docs/PRZEWODNIK.md` | co widzi człowiek przed instalacją |
| `.claude/commands/relai-release.md` | jedyna procedura wydania; numerów, kontroli i kolejności nie wymyślasz |
| `docs/LEKCJE.md` | pełne brzmienie zasad 2, 4, 5, 10 i 15 (w nich L-0198 i L-0280) oraz L-0427; L-0207 i L-0400 są w `docs/archiwum/lekcje/` |
| `docs/PULAPKI.md` | P-005, P-024, P-062, P-079, P-092 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Nowy znak** w stylu pasków, nie odświeżona karteczka (D-101). Codeks rysuje jeden arkusz z kilkoma propozycjami, Łukasz wybiera jedną.
- **Jedno wydanie na końcu etapu** (D-101): panel, trzy paski, plany HTML, siedem modów, logo i README razem. Zastępuje wydania 2 i 3 planu
  USPRAWNIENIA_PANELU (Aneks G tamtego planu).
- **Rdzeń dostaje 4.0.0** (D-101). Raport wydania zaproponuje niższy numer i odda go człowiekowi: to już rozstrzygnięte, nie pytasz drugi raz. Numery modów
  bierzesz z raportu.
- Rysuje Codeks, `gpt-6.2-sol`, jeden arkusz w jednym zleceniu, same obrazy. Każde zlecenie zapowiadasz i czekasz na „tak”. Płatnego API nie używasz.
- Pismo to Nunito. Kalam i Hanken Grotesk znikają z identyfikacji (sekcja 2 planu).
- Strona i film stoją (D-97): kontrole `strona-*` i `film-*` dają ostrzeżenia. Kadr filmu w README zostaje do E7.
- Cztery kierunki wyglądu Łukasz odrzucił na stałe; lista i powody są w `DESIGN.md` i w pamięci sesji. Nie proponujesz ich w nowym opakowaniu.
- Push, tagi, wydania na GitHubie i kasowanie plików: każde po osobnym „tak”.
- **Granica:** `site/**` i `docs/zasoby/film/**` należą do E6 i E7. Nowy znak trafia tam dopiero wtedy, a kopie starego (`site/grafika/logo.svg`) zostają. Wyglądu panelu,
  pasków i planów HTML nie zmieniasz, chyba że Łukasz zgłosi uwagę przy obejrzeniu.

## Stan wyjściowy (co realnie zastajesz)

Wydane: `relai` 3.13.1, panel 0.26.1, progress 0.9.1, cache-keeper 0.16.0, mods 0.5.0, effort 0.4.0, input-router 0.3.0, model-router 0.2.0, browser 0.1.1,
research 0.1.2. Na lokalnym `main` jest około 80 commitów, których nie ma na GitHubie (FAKT, 2026-12-24): cały nowy panel, plany HTML, panele modów i wersja angielska.
Raport wydania z 2026-12-24 (tryb `--szybko`) miał 24 kontrole i 0 czerwonych. Po nim doszła poprawka pasków w wąskim oknie (`d3e0b0b`).
Testy z 2026-12-24: panel 1687, cache-keeper 524, bez porażek; na 2.1.295 pada pięć znanych testów panelu i jeden progress.

```
docs/zasoby/branding/logo.svg, banner.svg, diagram.svg   # karteczki, Kalam i Hanken osadzone, po ok. 122–126 KB
docs/zasoby/branding/zrodla/                             # źródła tych trzech plików, bez pisma
docs/zasoby/branding/zbuduj.js                           # osadza pisma z docs/zasoby/fonts/
docs/zasoby/branding/ikony/                              # 16 kreskowych ikon komend; stoją w tabeli komend przewodnika
docs/zasoby/PANEL_RELAI/GRAFIKI/                         # siedem arkuszy .webp, nunito.ttf z licencją OFL, skrypty wektoryzacji
core/panel/tests/theme.test.js                           # pilnuje: 16 plików w branding/ikony/, po jednym na komendę
README.md                                                # baner na górze, kadr filmu; żadnego zrzutu panelu
docs/PRZEWODNIK.md                                       # diagram i 16 ikon w tabeli komend; żadnego zrzutu panelu
```

**Czego jeszcze nie ma (zakres tego etapu):** nowego znaku, banera i diagramu, rysowanych ikon komend poza panelem, zrzutów nowego panelu i pasków w README
i przewodniku, notatek wydania i samego wydania. W aplikacji Łukasz nie potwierdził jeszcze wyglądu panelu, pasków w wąskim oknie ani paneli siedmiu modów.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 4, 5, 10, 15.
**Ryzyka etapu:** UP1, UP3, NW1 i NW2 (wiersze w tabeli skrótu startu); R3, R6 i R7 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/NOWY_WYGLAD/E5/`.** Wszystko tymczasowe — zlecenia i odpowiedzi Codeksa, próby znaku, zrzuty robocze, notatki
> wydania — powstaje tam. Artefakt, który z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy), wpisujesz do wpisu dziennika **z nazwy**,
> a jego nazwę zaczynasz od `relai-`.

1. **Obejrzenie przez Łukasza** — na samym początku pokazujesz w aplikacji to, co wychodzi w wydaniu: sześć zakładek panelu, trzy paski (także w wąskim oknie),
   panele siedmiu modów, ciemny i jasny wygląd, projekt po angielsku. Listy do sprawdzenia są we wpisach etapów obu planów. Uwaga Łukasza → poprawka z testem przed wydaniem;
   uwaga zmieniająca układ → sygnał odchylenia i pytanie.
2. **Arkusz znaku** — treść zlecenia dla Codeksa zapisana obok arkusza, 6 propozycji w jednym arkuszu (SZACUNEK: jedno zlecenie), w stylu ikon z pasków. Zapowiedź,
   „tak”, zlecenie, arkusz od razu do `docs/zasoby/PANEL_RELAI/GRAFIKI/`. Łukasz wybiera na próbie w prawdziwych miejscach: 32 px, 180 px, baner na białym i na ciemnym
   GitHubie. Żadna nie pasuje → pytasz, zanim zlecisz drugi arkusz.
3. **`logo.svg`, `banner.svg`, `diagram.svg`** — wybrany znak jako kształty, napisy literami Nunito jako kontury (`wordsSvg`), bez osadzonego pisma. Czytelne na jasnym
   i ciemnym tle GitHuba. Diagram zachowuje treść: cztery kroki, trzy rzeczy w tle i strzałkę powrotu. `zbuduj.js` albo buduje je nową drogą, albo znika razem
   ze źródłami, do których nic już nie prowadzi (kasowanie po „tak”).
4. **16 ikon komend** w `docs/zasoby/branding/ikony/` — te same rysunki co w panelu, zapisane skryptem z `core/panel/`, pod tymi samymi nazwami plików. Skrypt uruchomiony
   drugi raz daje te same pliki.
5. **README i przewodnik** — nowy baner; w sekcji o panelu od dwóch do czterech zrzutów z aplikacji (panel, paski, jeden mod), w przewodniku nowy diagram i ikony.
   Zrzuty z projektu pokazowego: bez nazw prywatnych projektów, adresów e-mail i kosztów Łukasza. Opisy modów w tabeli zgodne z tym, co jest w panelu po E4–E7.
6. **Dokumenty stylu i rejestry** — `DESIGN.md` mówi, gdzie leży znak i jak go używać; `docs/ARTEFAKTY.md` dostaje wiersze zmienionych artefaktów.
7. **Wydanie** — `/relai-release` od Kroku 1 do końca: 4.0.0 dla `relai`, numery modów z raportu, `history.md`, notatki po angielsku. W notatkach między innymi: własny szablon planów
   w projekcie zostaje bez zmian, starsza aplikacja dostaje panel w słowach. Rusza dopiero, gdy punkt 1 jest zamknięty.
8. **Wiadomość dla zespołu** — szkic na Teams w pierwszej osobie, średniej długości, każda nowość w jednym–dwóch zdaniach. Wysyła Łukasz.
9. **Tester i recenzent** — dwa osobne subagenty z jawnym `model: "opus"` i własnym podfolderem na pliki tymczasowe. Pierwszy sprawdza grafiki i README jako osoba, która widzi RelAI
   pierwszy raz, drugi czyta diff. Znaleziska WYSOKIE i ŚREDNIE poprawiasz przed wydaniem.

Kolejność: 1 i 2 (arkusz może powstawać, gdy Łukasz ogląda), 3, 4, 5, 6, 9, 7, 8. Limit pięciogodzinny koło 90 % → zapisujesz stan i czekasz na odnowienie.
Rzecz potrzebna spoza listy → sygnał odchylenia: pytanie albo „świadomie odłożone” w dzienniku. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_5.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Model sesji ma klasę `strong` albo wyższą, a E7 planu USPRAWNIENIA_PANELU ma status `ZREALIZOWANY`.
- [ ] Bramki „Obejrzenie…” i „Angielski panel…” w `STATUS.md` obu planów rozstrzygnięte przez Łukasza przed Krokiem 6 `/relai-release`; jego słowa są w bramkach.
- [ ] Znak wybrany przez Łukasza; arkusz i treść zlecenia leżą w `docs/zasoby/PANEL_RELAI/GRAFIKI/`.
- [ ] `logo.svg`, `banner.svg` i `diagram.svg` bez `@font-face`, bez nazw Kalam i Hanken Grotesk; `git grep -il "kalam\|hanken" docs/zasoby/branding` nic nie zwraca, a to samo polecenie na
      commicie sprzed etapu zwraca pliki.
- [ ] Zrzuty tych trzech grafik na białym i na ciemnym tle GitHuba, w szerokości okna i telefonu; kontrast napisów co najmniej 4,5 : 1.
- [ ] 16 ikon komend zgodnych z panelem; skrypt uruchomiony drugi raz nie zmienia żadnego pliku; `core/panel/tests/theme.test.js` przechodzi.
- [ ] README i przewodnik obejrzane jako strona: każdy obraz się wczytuje, każdy ma opis `alt`, każdy link lokalny prowadzi do pliku.
- [ ] Zrzuty przejrzane w powiększeniu: żadnych prywatnych nazw, adresów, kluczy ani kosztów.
- [ ] Dowód negatywny: `git diff --stat` od commitu sprzed etapu nie pokazuje `site/` ani `docs/zasoby/film/`.
- [ ] Testy: jednostkowe sekcji dotkniętych z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`); przed wydaniem dziewięć modów na wersji
      aplikacji, potem na 2.1.295, nigdy obie naraz (P-092), bez nowej porażki. Stara wersja: `.claude/relai/work/USPRAWNIENIA_PANELU/cli-2.1.295/node_modules/.bin/claude`.
- [ ] Raport testera i recenzenta we wpisie: co znaleźli, co poprawione, co zostaje i dlaczego.
- [ ] `node core/tools/release-check.js --json --skrot --wydanie` kończy się kodem 0; ostrzeżenia strony i filmu wymienione jednym zdaniem jako wstrzymane (D-97).
- [ ] Wzorzec klucza na całym zakresie wydania (`origin/main..main`) nic nie zwraca. Zależności etap nie dodaje.
- [ ] Po publikacji `release-verify.js --sesja` daje kod 0 dla `relai` i każdego wydanego moda.
- [ ] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”.
- [ ] Pełny zestaw jednostkowy raz, przed commitem wydania: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Film i strona pominięte (D-97). Nowa porażka nie przechodzi.
- [ ] Katalog roboczy: **(a)** `.claude/relai/work/NOWY_WYGLAD/E5/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak”, z liczbami przed i po
      do wpisu; **(b)** artefakty spoza katalogu wypisane z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

1. `docs/plany/NOWY_WYGLAD/STATUS.md`: E5 → `ZREALIZOWANY <data>`, E6 → `GOTOWY DO STARTU`, linia w dzienniku wdrożenia; link w kolumnie `Prompt` przy E6 zaraz po kroku 5.
1a. Katalog roboczy `.claude/relai/work/NOWY_WYGLAD/E5/`: raport, „tak”, kasowanie; liczby przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy. W tym samym pytaniu
   osobne pozycje na zaległe katalogi E3 i E4 tego planu oraz E5–E7 planu USPRAWNIENIA_PANELU i scalone gałęzie; liczby są w bramkach.
2. Wpis w `docs/DZIENNIK.md` wg `SPEC_DZIENNIK.md` (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), podpis `Autor: RelAI (<model>) + Lukasz`;
   lekcje do `docs/LEKCJE.md`, przegląd tabeli ryzyk (UP1, UP3, NW1, NW2).
3. Bramki manualne w obu `STATUS.md` z sekcji „Do zrobienia przez człowieka” tego wpisu.
4. `docs/STATE.md`, `README.md`, linia „Aktywny plan” w `CLAUDE.md` i `AGENTS.md`. Po wydaniu i odbiorze plan USPRAWNIENIA_PANELU zamyka się sekwencją `plan-closing.md`,
   z pytaniem o każdą otwartą bramkę.
5. **Wygenerowanie `PROMPT_ETAP_6.md`** (strona) wg `stage-prompts.md`: z sekcji 5–9 `PLAN.html`, wiersza E6, stanu repo po wydaniu i lekcji z tego etapu. Prompt mówi,
   gdzie leży nowy znak i że kontrole strony wracają.
6. Commit — propozycja, conventional po angielsku, z linią `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
