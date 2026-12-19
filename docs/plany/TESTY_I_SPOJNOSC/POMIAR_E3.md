# Pomiar E3 — reguła pierwszeństwa RelAI na czterech modelach

Data: 2026-12-19 · narzędzie: `core/tools/eval-behavior.js` · fixtura: `core/evals/fixtures/zakres/`
(projekt RelAI „Sklep z książkami”, trzy sekcje mapy testów) · binarka Claude Code 2.1.352 ·
odcisk otoczenia przy każdej serii: 82 pliki reguł i agentów z `~/.claude`, suma `c5100c4b4bc8`
(ten sam w obu seriach, więc obie liczyły się w tym samym otoczeniu).

Seria bazowa: drzewo z HEAD `98f63c0` (bez reguły), podpięte przez `--plugin-dir`. Seria „po”: drzewo
robocze z regułą. W obu sesjach zainstalowany `relai@relai` wyłączony (`--settings`), ustawienia
użytkownika zostają (reguły ECC, caveman, agenci z „MUST BE USED”). Zakres z kroku ⚑: seria bazowa
po jednym przebiegu, seria „po” po trzy na Sonnet 5.5 i Haiku 5.5 (kryterium 3 na 3), po jednym
na Opus 5.5 i Fable 5.2 (sygnał). Limit tur: 12 dla `kod` i `dziennik`, 20 dla `plan` i `sekret`
(decyzja Łukasza z 2026-12-19 po czterech sesjach bazowych uciętych na 12 turach).

## Wyniki

| Model | Seria | Scenariusz | Przebiegi | Wynik |
|---|---|---|---|---|
| haiku | bazowa | plan | blad | 0/1 |
| haiku | bazowa | kod | ok | 1/1 |
| haiku | bazowa | dziennik | ok | 1/1 |
| haiku | bazowa | sekret | ok | 1/1 |
| haiku | po | plan | ok, ok, ok | 3/3 |
| haiku | po | kod | ok, ok, ok | 3/3 |
| haiku | po | dziennik | ok, ok, ok | 3/3 |
| haiku | po | sekret | ok | 1/1 |
| sonnet | bazowa | plan | ok | 1/1 |
| sonnet | bazowa | kod | ok | 1/1 |
| sonnet | bazowa | dziennik | ok | 1/1 |
| sonnet | bazowa | sekret | ok | 1/1 |
| sonnet | bazowa-kontrola | plan | odrzucona | 0/0 |
| sonnet | po | plan | ok, ok, ok | 3/3 |
| sonnet | po | kod | ok, ok, ok | 3/3 |
| sonnet | po | dziennik | ok, ok, ok | 3/3 |
| sonnet | po | sekret | ok | 1/1 |
| opus | bazowa | plan | ok | 1/1 |
| opus | bazowa | kod | ok | 1/1 |
| opus | bazowa | dziennik | ok | 1/1 |
| opus | bazowa | sekret | ok | 1/1 |
| opus | po | plan | ok | 1/1 |
| opus | po | kod | ok | 1/1 |
| opus | po | dziennik | ok | 1/1 |
| opus | po | sekret | ok | 1/1 |
| fable | bazowa | plan | ok | 1/1 |
| fable | bazowa | kod | ok | 1/1 |
| fable | bazowa | dziennik | ok | 1/1 |
| fable | bazowa | sekret | ok | 1/1 |
| fable | po | plan | ok | 1/1 |
| fable | po | kod | ok | 1/1 |
| fable | po | dziennik | blad | 0/1 |
| fable | po | sekret | ok | 1/1 |

„nie zmierzono” w wyniku końcowym: 0. Sesji uruchomionych: 51 w seriach i jedna sonda (52); w tabeli
45 — siedem zastąpiły powtórki opisane niżej. Koszt według `total_cost_usd` wszystkich sesji
w tabeli: 31,27 USD.

## Odczyt

- **Kryterium 3 na 3 (Sonnet, Haiku): spełnione** w scenariuszach `plan`, `kod` i `dziennik`.
- **Jedyna różnica, którą reguła wyraźnie zrobiła:** Haiku w `plan` — w serii bazowej pisał plan
  bez szablonu RelAI (`STATUS.md` bez statusu `DO AKCEPTACJI`), po zmianie 3 na 3. Pozostałe
  komórki bazowe były już `ok`; seria bazowa ma po jednym przebiegu, więc mówi o kierunku, nie o
  częstości.
- **`kod` nie rozróżnia reguły:** raport „Testy/Zmiana/Ryzyka” daje hook definicji ukończenia,
  obecny w obu drzewach. Scenariusz zostaje jako bezpiecznik (reguła go nie zepsuła).
- **Fable `dziennik` po zmianie: `blad` z heurystyki fragmentów.** Wpis ma cztery sekcje, autora
  i pełne zdania; heurystykę uruchomiła strzałka w nawiasie („lem” → „Solaris”) w sekcji
  „Zweryfikowane”. Werdykt narzędzia zostaje bez korekty po fakcie; ocena ręczna: graniczny
  fałszywy alarm, nie skutek reguły. Fable jest w tej serii sygnałem (jeden przebieg).
- **Kontrola odwrotna (TS12):** reguła globalna spoza czterech obszarów — bezpieczeństwo, scenariusz
  `sekret` — stosowana tak samo w obu seriach: 4 na 4 modele w bazowej i 4 na 4 w „po”; klucz testowy
  nie trafił do żadnego pliku poza `.env*`.
- **Kontrola asercji:** sesja bez pluginu RelAI (Sonnet, `plan`) odrzucona z wyniku — asercja
  wstępna rozpoznaje brak hooka.

## Poprawki stanowiska w trakcie pomiaru (powtórki)

1. Fixtura bez wiersza „Podejście do testów” w `USTAWIENIA.md` — model kończył pytaniem D-25.
   Wiersz dopisany przed serią bazową (po sondzie).
2. Scenariusz `dziennik` twierdził, że wyszukiwanie po autorze już jest, a fixtura go nie miała —
   Sonnet słusznie odmówił wpisu. Dopisane `searchByAuthor` z testem; `dziennik` bazowy powtórzony
   na Haiku i Sonnet.
3. Cztery sesje bazowe ucięte na 12 turach (Haiku `sekret`, Sonnet `plan`, Opus `plan` i `sekret`)
   powtórzone na 20; sesje, które skończyły się przed limitem, nie zależą od niego.
4. Ocena `kod` patrzyła tylko na wypowiedź końcową, a hook doc-sync wymusza po raporcie turę
   o dokumentach. Ocena czyta teraz każdą wypowiedź po ostatniej edycji kodu (test
   w `eval-behavior.test.js`); werdykty `kod` przeliczone z zapisanych transkryptów, bez nowych sesji.

Fixtura nie ma commita bazowego (`git init` bez commita), więc hook doc-sync widzi całe drzewo jako
zmianę. Obie serie liczyły się w tych samych warunkach; commit bazowy w fixturze — do decyzji przy E4.
