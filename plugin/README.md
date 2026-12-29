# RelAI — pakiet pluginu

Ten folder jest tym, co instaluje się w Claude Code i Codeksie, a dla Cursora — źródłem, z którego
instalator kopiuje pliki do projektu. Zawiera komendy, skille, agentów, hooki i wspólny rdzeń procesu.

RelAI prowadzi dokumentację projektu: stan prac, decyzje, lekcje i plany zostają w plikach obok kodu,
więc nowa sesja zaczyna od przeczytania, gdzie naprawdę jest praca.

| Folder | Co w nim jest |
|---|---|
| `adapters/` | warstwy dla Claude Code, Codeksa i Cursora |
| `core/` | wspólny rdzeń: szablony dokumentów, skaner sekretów, proces, panel |
| `hooks/` | rejestracja hooków Codeksa |

Instalacja, przewodnik, lista zmian i kod modów są w repozytorium
[nowilus/relai](https://github.com/nowilus/relai). Licencja: MIT, plik `LICENSE` obok.
