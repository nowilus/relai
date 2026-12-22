# Nakładka rodziny `openai`

overlay-date: 2026-12-22

Uzupełnienie [REGULY.md](../REGULY.md) i [SZABLONY.md](../SZABLONY.md) dla modelu docelowego,
którego pozycja na liście narzędzia (`.claude/relai/MODELE-<narzędzie>.md`) ma `family: openai`.
Rdzeń obowiązuje dalej w całości; nakładka mówi, **jak** to samo powiedzieć temu modelowi.

**Jak czytasz zakres reguły.** `rodzina` — reguła obowiązuje przy każdym modelu z `family: openai`.
Ta nakładka nie ma dziś reguł z nazwą modelu. Dostawca prowadzi osobny przewodnik dla każdej
generacji GPT-6 i każdy opisuje inne nawyki, więc reguła mówi, z której generacji pochodzi. Dla
pozostałych modeli rodziny jest hipotezą do pomiaru.

**Każda reguła ma źródło i datę odczytu.** Reguła bez nich nie wchodzi do tego pliku. Linia
`overlay-date` to data ostatniego odczytu źródeł — hook startu mówi, gdy jest starsza niż 30 dni.
Adres `developers.openai.com/api/docs/guides/latest-model` pokazuje zawsze najnowszy model, więc jego
treść się zmienia. Reguły odsyłają do stałych adresów z nazwą modelu na końcu.

---

## Reguły rodziny

### O1 — Cel, ograniczenia i kontrakt wyjścia zamiast kroków

Zakres: rodzina.
Prompt podaje jasny cel, twarde ograniczenia i jawny kształt wyniku, a **nie rozpisuje kroków
pośrednich**. Sekcje rusztowania zostają (zadanie, zakres, ograniczenia, `Gotowe, gdy`), ale
dopisków typu „najpierw zrób A, potem B" nie dokładasz, gdy oryginał ich nie ma. Źródło wiąże to
z modelami rozumującymi GPT-5.
Źródło: https://developers.openai.com/api/docs/guides/reasoning · odczyt 2026-12-22

### O2 — „Gotowe, gdy" razem z tym, jak to sprawdzić

Zakres: rodzina.
Sekcja `Gotowe, gdy` przy pracy agentowej mówi nie tylko, co ma być prawdą, ale też **jak model ma
to sprawdzić** (komenda, test, stan pliku). Warunek bez sposobu sprawdzenia dopisujesz z markerem
dopowiedzenia.
Źródło: https://developers.openai.com/api/docs/guides/reasoning · odczyt 2026-12-22
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra.md · odczyt 2026-12-22

### O3 — Polecenie użytkownika przed skillem

Zakres: rodzina.
Prompt dla agenta, który ma dostęp do skilli albo pliku `AGENTS.md`, zawiera zdanie, że jawne
polecenie użytkownika ma pierwszeństwo przed procedurą skilla. Mówi o tym przewodnik GPT-6: ta
generacja mocniej reaguje na treść skilli i plików instrukcji, a niejasna wskazówka potrafi ją
zatrzymać. Przewodniki 6.2 i 6.3 tego nie powtarzają.
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6-astra.md · odczyt 2026-12-22

### O4 — Zachęta do działania zamiast pytań w trakcie

Zakres: rodzina.
W granicach działania dopisujesz: wykonaj pracę, na którą kontekst już pozwala, i doprowadź zadanie
do końca; nie zatrzymuj się na potwierdzeniu, że to możliwe, ani na propozycji planu. Drobną,
odwracalną niejasność model rozstrzyga sam i mówi, co założył. Gdy przeszkoda dotyczy części
zadania, kończy resztę i mówi, czego nie zrobił i dlaczego. Pyta przed podmianą wyniku na inny niż
zamówiony. Bramki „zatrzymaj się i zapytaj" z rdzenia zostają **wyłącznie** dla czynności
nieodwracalnych, zależności i wyjścia poza zakres. Zachętę do działania niosą przewodniki GPT-6
i 6.2, a zdania o przeszkodzie i podmianie wyniku przewodnik 6.3.
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6-astra.md · odczyt 2026-12-22
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6.2-astra.md · odczyt 2026-12-22
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra.md · odczyt 2026-12-22

### O5 — Raport końcowy zrozumiały sam, meldunek tylko o tym, co ważne

Zakres: rodzina.
Zamiast „po każdym kroku meldujesz" prosisz o raport na końcu: co zrobiono, co sprawdzono i czym,
co zostało. Raport ma być zrozumiały dla kogoś, kto nie czytał meldunków, bez skrótów roboczych
(przewodnik 6.2). W trakcie model mówi o planie na początku, o ważnym odkryciu i o zmianie kierunku,
póki człowiek może jeszcze zareagować (przewodnik 6.3). Częstotliwość meldunków podajesz tylko
wtedy, gdy oryginał o nią prosi.
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6.2-astra.md · odczyt 2026-12-22
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra.md · odczyt 2026-12-22

### O6 — Format tylko tam, gdzie wynik go wymaga

Zakres: rodzina.
Nie dopisujesz ogólnych poleceń o formatowaniu, długości ani stylu („pisz zwięźle", „zawsze dodaj
podsumowanie"). Zostają te, od których zależy użycie wyniku: format pliku, układ tabeli, konwencja
projektu. Od 6.2 model sam pisze krócej i prościej, a przewodnik 6.3 radzi zdejmować ogólne polecenia
o formacie po jednym i porównywać wynik. Pierwsza generacja GPT-6 formatuje dużo, więc przy jej
modelu i wyniku, który ma być prozą, dopisujesz zdanie o akapitach zamiast list.
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra.md · odczyt 2026-12-22
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6.2-astra.md · odczyt 2026-12-22
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6-astra.md · odczyt 2026-12-22

### O7 — Testy znaczące, nie lustrzane

Zakres: rodzina.
Przy zmianie w kodzie prompt prosi o testy właściwe dla zmiany i o wymagane kontrole; testów dla
zmian odwracalnych i drobnych, które tylko powtarzają implementację, nie zamawia. Po zielonych
kontrolach testowanie poszerza się tylko wtedy, gdy uzasadnia to nowa zmiana albo porażka. Mówią
o tym przewodniki GPT-6 i 6.2.
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6-astra.md · odczyt 2026-12-22
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6.2-astra.md · odczyt 2026-12-22

### O8 — Odbiorca i cel przy tekście dla kogoś innego

Zakres: rodzina.
Gdy wynikiem jest wiadomość, dokument albo opis dla osoby spoza rozmowy, prompt podaje odbiorcę
i cel tekstu oraz to, co z kontekstu ma zostać poza nim (notatki robocze, przebieg diagnozy).
Odbiorcy nie ma w oryginale → dopisujesz go z markerem dopowiedzenia albo pytasz.
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra.md · odczyt 2026-12-22
Źródło: https://developers.openai.com/api/docs/guides/latest-model/gpt-6.2-astra.md · odczyt 2026-12-22
