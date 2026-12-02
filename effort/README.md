# RelAI Effort — 0.2.0

Mod Claude Code. Wymaga Claude Code z modami (zmierzono na Claude Code 2.1.325).

Instalacja w projekcie: `claude plugin install relai-effort@relai --scope local`.

## Co robi

Przed turą głównego czatu pomocnik-sędzia proponuje poziom effortu (low, medium albo high). Sędzią jest model poziomu balanced z listy modeli projektu (`.claude/relai/MODELE-claude-code.md`); w pomiarze był to `claude-sonnet-5-5`. W trybie `ask` propozycja pojawia się jako karta i to człowiek decyduje, czy przełączyć. W trybie `auto` mod przełącza sam. Jawny effort etapu RelAI jest chroniony w trybie `auto` i nie zostaje nadpisany.

## Polecenia

- `/relai-effort` albo `stats` — stan i ostatnia propozycja.
- `on` / `off` — przełącznik modu.
- `ask` — karta przed każdą zmianą.
- `auto` — zmiana bez karty, poza etapami z jawnym effortem.
- `pane` — panel z przełącznikami.

## Stopka

Gdy mod nadpisuje effort tury, pasek statusu pod polem wpisywania pokazuje obok nazwy modu `effort <poziom> (mod; base <poziom bazowy>)`, na przykład `effort low (mod; base medium)`. Wskaźnik aplikacji obok dalej pokazuje poziom ustawiony przez `/effort`, bo mod nie zmienia ustawienia sesji. Stopka pojawia się w turze z nadpisaniem i zostaje po jej zakończeniu. Znika w następnej turze głównego czatu, w której mod niczego nie nadpisuje. Poziom równy bazowemu (także „zostaw” bez wcześniejszego nadpisania) nie jest nadpisaniem i stopki nie pokazuje.

## Kiedy mod jest bierny

- Zgoda: wiersz „Mody oszczędzania” w `docs/USTAWIENIA.md` pyta raz na projekt. Do czasu odpowiedzi sesja bez człowieka zostaje bierna.
- Bliźniak BenAI: gdy włączony jest `effort-optimizer@token-saving-mods`, mod śpi.
- Skaner sekretów i zgoda bramkują sędziego. Tekst z sekretem nie trafia do modelu.

## Rejestr oszczędności

Każda propozycja zapisuje rekord w `~/.claude/relai/oszczednosci/rejestr/`: poziom z (`from`), poziom na (`to`), powód sędziego i koszt sędziego. `from` to poziom bazowy sesji, czyli ustawiony przez `/effort`, także po turze, w której mod go nadpisał. Po turze bez nadpisania `from` i `to` są tym samym poziomem bazowym. Rekord effortu nie deklaruje oszczędności tokenów. W bilansie odejmuje się tylko koszt sędziego.

## Znane ograniczenia

- Po nieudanym werdykcie silnik wraca do poziomu bazowego, czyli ustawionego przez `/effort`.
- Werdykt bez powodu albo z za długim powodem zostaje odrzucony. Mod zostawia wtedy poziom bez zmian.
- Propozycja w karcie czeka na decyzję człowieka. Wybór „zostaw” nie zmienia poziomu.
