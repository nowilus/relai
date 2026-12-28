# PROMPT_ETAP_2 — Porządek we wpisach instalacji: raport, usunięcie martwych wpisów, przycisk w kokpicie

Plan: LEKKA_INSTALACJA • Etap: **E2 z E5** • Wygenerowano: 2026-12-28 (autor: Opus 5.6, w rytuale „Na koniec” E1) • Wykonawca: **Opus 5.6 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (narzędzie zmienia plik w profilu użytkownika, wspólny dla wszystkich pluginów).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/LEKKA_INSTALACJA/PLAN.html` | sekcja 10, **Aneks B** (zakres E2, nowe kryterium, R4) ma pierwszeństwo; potem sekcje 5 (pkt 5), 6 (wiersz E2), 7 (R4), 8. Czytasz od linii 250, wcześniej są osadzone fonty |
| `docs/plany/LEKKA_INSTALACJA/POMIAR_E1.md` | sekcja „Przywrócenie”: co CLI zostawia po `plugin uninstall` i jak zmienia plik wpisów |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 3, 4, 5, 13 i 15 oraz L-0447 |
| `docs/PULAPKI.md` | P-052, P-058, P-062 i P-107 — zapis ustawień przez CLI, wpisy lokalne, `update` bez `--scope`, zachowanie `plugin uninstall` |
| `core/process/plugin-scope.js` | gotowy wzór: czysta logika, wstrzykiwane CLI, dziennik zmian i cofnięcie; `kluczSciezki` porównuje ścieżki bez wielkości liter na Windows |
| `core/tools/relai-scope.js` | wzór cienkiego narzędzia nad logiką z `core/process/` |
| `adapters/claude-code/commands/relai-clean.md` | kroki 2–7 i zakazy komendy, do której dochodzi grupa |
| `mods/hooks/inventory.ts`, `mods/hooks/cockpit.ts`, `mods/hooks/register.tsx` | kokpit już czyta `installed_plugins.json` (`parseInstalls`) i ma karty z pytaniem oraz `runScopeCall`; przycisk dochodzi do tego układu |
| `docs/TESTY.md` | sekcje „Rdzeń procesu”, „Mod mods”, „Adapter Codex”, „Spójność adapterów” |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Zakres „Porządek we wpisach” (wybór Łukasza 2026-12-28, Aneks B): raport, usunięcie wpisów nieistniejących folderów po „tak”,
  polecenia aktualizacji dla istniejących projektów. **Katalogów w cache narzędzie nie kasuje** — robi to Claude Code.
- Miejsca: grupa w `/relai-clean` i przycisk w kokpicie `relai-mods` z kartą „Tak / Nie”. Bez nowej komendy (plan, sekcja 2).
- Folder na odłączonym dysku albo zasobie sieciowym nie jest „nieistniejący”: narzędzie pokazuje go osobno i nie usuwa jego wpisu (Aneks B).
- R4: ponowne sprawdzenie folderu tuż przed zapisem, raport przed „tak”, kopia zapasowa pliku.
- Ustawienia pluginów zmienia się przez CLI (P-052). Bezpośredni zapis `installed_plugins.json` wchodzi w grę tylko wtedy, gdy CLI nie potrafi usunąć
  wpisu nieistniejącego folderu, i **wymaga osobnej decyzji Łukasza** (Aneks B).
- Każda zmiana w prawdziwym `~/.claude` — osobne „tak” Łukasza. Próby idą na podstawionym katalogu domowym.
- **Granica:** przenosiny do `plugin/`, mapa wydania i walidator ścieżek to E3; Codex i Cursor na żywo to E4; dokumenty i wydanie to E5.
  Numerów wersji nie podbijasz.

## Stan wyjściowy (co realnie zastajesz po E1)

E1 zakończony werdyktem PRZECHODZI: aktualizacja ze źródła `"./"` na `"./plugin"` działa, waga 5,7 MB zamiast 118,5 MB. Kod repozytorium się nie zmienił.
Claude Code aplikacji: 2.1.358.

```
core/process/plugin-scope.js      # tryb "RelAI tylko w projektach": logika nad enabledPlugins, wstrzykiwane CLI
core/tools/relai-scope.js         # jego narzędzie
core/process/work-artifacts.js    # raport i kasowanie /relai-clean (clean-work.js to kopia u użytkownika); tylko projekt i os.tmpdir()
adapters/claude-code/commands/relai-clean.md   # źródło; Codex: adapters/codex/skills/relai-clean/SKILL.md
mods/hooks/                       # kokpit: inventory.ts (odczyt), cockpit.ts (logika), register.tsx, trail-*.tsx (widok)
```

Wpisy na maszynie Łukasza (FAKT 2026-12-28, tylko odczyt):

- `relai@relai`: 25 wpisów, 11 prowadzi do nieistniejących folderów (3.6.0: 4, 3.7.0: 1, 3.13.1: 6). Wersję 3.13.1 trzymają wyłącznie martwe wpisy.
- Mody mają własne martwe wpisy: `relai-panel` 11, `relai-progress` 11, `relai-cache-keeper` 11, a pięć modów oszczędzania po 6.
- Dwa wpisy 3.8.0 (`~\desktop\relai`, `~\desktop\targikielce`) to te same foldery co `~\Desktop\RelAI` i `~\Desktop\TargiKielce`, zapisane inną wielkością liter.
- CLI: `plugin uninstall` ma `--scope`, ale nie ma opcji wskazania folderu; działa na katalogu, z którego jest wołane.

**Czego jeszcze nie ma (zakres tego etapu):** raportu, kto trzyma stare wersje; narzędzia usuwającego martwe wpisy; grupy w `/relai-clean`; przycisku w kokpicie.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 5, 13, 15.
**Ryzyka etapu:** R4 planu w brzmieniu z Aneksu B.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/LEKKA_INSTALACJA/E2/`.** Wszystko tymczasowe — skrypty
> pomiarowe, materiał testowy, wyjścia narzędzi, pobrane paczki — powstaje tam. Artefakt, który
> z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy, klon cudzego repozytorium),
> wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od slugu projektu.

1. **Pomiar CLI przed kodem** — na podstawionym katalogu domowym albo próbnym pluginie: czy `plugin uninstall --scope local` usuwa wpis folderu, którego
   już nie ma (np. wołane z folderu odtworzonego pod tą samą ścieżką). Najpierw sprawdź, że podstawiony katalog domowy naprawdę odcina prawdziwy profil.
   CLI nie potrafi → **pytanie do Łukasza** o bezpośrednią zmianę pliku, zanim powstanie kod zapisu.
2. **Dwa pytania do Łukasza na początku**, razem z punktem 1, bo Aneks B ich nie rozstrzyga: czy porządek obejmuje też martwe wpisy modów `@relai`
   (Aneks mówi o `relai@relai`) i co zrobić z wpisem powtórzonym pod inną wielkością liter (tylko pokazać czy usuwać po „tak”).
3. **`core/process/` — nowy moduł logiki** (nazwa do ustalenia, np. `install-entries.js`): klasyfikacja wpisów na żywe, martwe, niedostępne (dysk albo zasób
   odłączony) i powtórzone; kto trzyma którą wersję i ile ona waży; plan usunięcia; ponowne sprawdzenie folderu tuż przed zapisem; kopia zapasowa.
   Nieznany kształt pliku → odmowa, bez zapisu.
4. **`core/tools/` — narzędzie `raport` / `usun`** nad tą logiką; `raport` niczego nie zapisuje. Dla żywych projektów na starej wersji podaje gotowe polecenie
   aktualizacji (`plugin update … --scope local` z folderu projektu, P-062), sprawdzone w powłoce, do której odsyła (L-0434).
5. **`/relai-clean`** — osobna grupa w `adapters/claude-code/commands/relai-clean.md` i wersji Codeksa oraz Cursora. Dzisiejszy zakaz „nie kasujesz niczego poza
   projektem i `os.tmpdir()`” zostaje dla plików; wyjątek dla wpisów instalacji jest nazwany wprost. Kopię narzędzia u użytkownika podkłada hook startu,
   tą samą drogą co `clean-work.js`.
6. **Kokpit `relai-mods`** — przycisk z liczbą martwych wpisów i kartą „Tak / Nie”, w stylu istniejących kart; brak martwych wpisów → przycisku nie ma.
   Po polsku i po angielsku.
7. **Testy** na fiksturze `installed_plugins.json`: wpis martwy, żywy, zakres `user`, odłączony dysk, folder odtworzony między raportem a zapisem, powtórzony
   wpis z inną wielkością liter, nieznany kształt pliku, wpisy obcych marketplace nietknięte.
8. **Dokumenty:** `core/MANIFEST.json`, `core/tools/release-map.json`, `docs/TESTY.md`, `docs/ARTEFAKTY.md` (nowa wersja `/relai-clean`), `docs/KOMENDY.md`, jeśli zmienia się opis.
9. **Pierwszy przebieg u Łukasza** po osobnym „tak”, z raportem przed i po.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_2.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji ma klasę `strong` albo wyższą; `git status --short` przed pracą pokazuje najwyżej `.claude/launch.json`.
- [x] Wynik pomiaru CLI (zakres, pkt 1) zapisany z poleceniem i wyjściem; odpowiedzi Łukasza na pytania z pkt 1–2 zacytowane we wpisie.
- [x] Testy: jednostkowe sekcji »Rdzeń procesu«, »Mod mods« i pozostałych z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą komendą,
      każdy przebieg z `record`); osiem przypadków z zakresu, pkt 7, przechodzi.
- [x] **Dowód negatywny na fiksturze:** po `usun` wpisy żywe, niedostępne i obce są identyczne jak przed — porównanie treści niezależne od kolejności pól
      (L-0447), z kontrolą pozytywną, która wykrywa podmienioną wersję.
- [x] `raport` nie zmienia żadnego pliku: suma `installed_plugins.json` przed i po ta sama.
- [x] Folder odtworzony po raporcie, a przed zapisem, zachowuje wpis (test wyścigu z R4).
- [x] `"$CLAUDE_CODE_EXECPATH" plugin validate mods` → „Validation passed”; karta kokpitu obejrzana na żywo przez Łukasza albo zapisana jako bramka manualna.
- [x] Przebieg u Łukasza po „tak”: żaden wpis `relai@relai` nie prowadzi do nieistniejącego folderu, wpisy istniejących projektów identyczne, kopia zapasowa istnieje.
- [x] Podstawy bezpieczeństwa: ścieżki z `installed_plugins.json` nie trafiają do powłoki jako sklejony tekst; zapis wyłącznie do tego jednego pliku i kopii.
- [x] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem i cytatami każdego „tak”.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`; zielone wszystkie sekcje.
      *(2026-12-28: 20 z 21 komend zielonych; Film 21 z 22, porażka zastana w E1 — brak `node_modules`; Łukasz: „Zamknij, porażka zastana”)*
- [x] Katalog roboczy `.claude/relai/work/LEKKA_INSTALACJA/E2/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`; otwarty etap raport pomija —
      wtedy `find`/`du`) i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza katalogu wypisane z nazwy z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/LEKKA_INSTALACJA/STATUS.md`: E2 → `ZREALIZOWANY <data>`, E3 → `GOTOWY DO STARTU`, linia w dzienniku wdrożenia; link do `PROMPT_ETAP_3.md`
   w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/LEKKA_INSTALACJA/E2/` — raport, „tak”, kasowanie; liczby przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), podpis
   `Autor: RelAI (Opus 5.6) + Lukasz`; przegląd ryzyk; lekcje do `docs/LEKCJE.md`, pułapki do `docs/PULAPKI.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” z wpisu → sekcja „Bramki manualne” `STATUS.md`, status `OTWARTA`.
4. `docs/STATE.md` — stan planu po E2.
5. **Wygeneruj `PROMPT_ETAP_3.md`** (przenosiny i narzędzia repo) wg `.claude/relai/templates/SPEC_PROMPT_ETAPU.md`: `PLAN.html` sekcje 5, 6 (wiersz E3),
   7 (R2, R5, R6, R8), Aneksy A i B, sekcje „Czego ten pomiar nie mówi” i „Uwaga dla E3” z `POMIAR_E1.md`, realny stan po E2 i lekcje z E2.
6. Commit — propozycja, conventional po angielsku.
