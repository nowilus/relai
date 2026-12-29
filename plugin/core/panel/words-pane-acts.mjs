// RelAI core / panel: words-pane-acts — the English words of what a press does and says about it: pane-acts.ts,
// card-answer.ts and files.ts (lang.mjs says how a pair works). "make a plan" is the phrase the English cheat sheet and
// the description of the planning skill know.

/** @type {import('./lang.mjs').Pairs} */
export const EN = Object.freeze({
  'pliku nie da się odczytać, więc panel go nie nadpisuje': 'the file cannot be read, so the panel does not overwrite it',
  'plik zmienił się od narysowania Mapy, więc panel go nie nadpisuje. Mapa jest już odświeżona, naciśnij jeszcze raz':
    'the file has changed since the Map was drawn, so the panel does not overwrite it. The Map is up to date now: press again',
  'Sprawdzam, których modeli brakuje w cenniku…': 'Checking which models the price list lacks…',

  // What went out
  'Wysłano do czatu: {1}': 'Sent to the chat: {1}',
  'Odpowiedź Claude pojawi się w czacie tej sesji.': "Claude will reply in this session's chat.",
  'Spróbuj ponownie albo wpisz komendę w czacie.': 'Try again, or type the command in the chat.',
  'Nie wysłano {1}': '{1} was not sent',
  'Spróbuj ponownie albo napisz frazę w czacie.': 'Try again, or write the phrase in the chat.',
  'Nie wysłano „{1}”': '“{1}” was not sent',

  // A new plan
  'Claude dopyta o szczegóły i napisze plan w docs/plany. Niczego nie zbuduje, dopóki planu nie zaakceptujesz.':
    'Claude will ask about the details and write a plan in docs/plany. It builds nothing until you accept the plan.',
  'Przygotuj plan: {1}': 'make a plan: {1}',
  'Przygotuj plan': 'make a plan',

  // The clean-up list
  'Spróbuj „Wczytaj ponownie” albo wpisz /relai-clean w czacie.': 'Try “Load again”, or type /relai-clean in the chat.',
  'Wczytuję listę rzeczy do sprzątania…': 'Loading what can be cleaned up…',
  'Nie wczytano listy: {1}{2}': 'The list did not load: {1}{2}',
  'Lista wczytana: {1} do wyboru': 'List loaded: {1} to choose from',
  'grupa|grupy|grup': 'group|groups',
  'Lista wczytana: nie ma czego sprzątać': 'List loaded: nothing to clean up',
  'Zaznacz grupy w formularzu sprzątania i naciśnij „Przygotuj sprzątanie”.': 'Select groups in the clean-up form and press “Prepare the clean-up”.',
  'Nie wczytano listy': 'The list did not load',

  // The crew
  'Skład zmienisz tylko przed startem przebiegu i z poprawnym zadania.json.': 'You can change a line-up only before the run starts, and only if zadania.json can be read.',
  'Skład przebiegu {1} bez edycji: {2}': 'The line-up of run {1} cannot be edited: {2}',
  'Wpisz nazwę modelu bez spacji albo zostaw puste.': 'Type a model name without spaces, or leave it empty.',
  'Wybierz inną wartość z listy.': 'Choose another value from the list.',
  'Nie zmieniono {1}: {2}': '{1} was not changed: {2}',
  'Skład się zmienił, więc karta zniknęła. Zatwierdź go ponownie.': 'The line-up changed, so the card is gone. Approve it again.',
  'Składu działającej załogi nie zmienisz z panelu.': 'The panel cannot change the line-up of a running crew.',
  'Porzuć zmiany i otwórz edycję ponownie.': 'Drop the changes and open the editor again.',
  'Nie zapisano składu {1}: {2}.': 'The line-up of {1} was not saved: {2}.',

  // The answer to a card
  'Odczyt strony cennika przerwano. Przeczytać ją jeszcze raz?': 'Reading the price page was interrupted. Read it again?',
  'Spróbuj później przyciskiem w sekcji Cennik.': 'Try again later with the button in the Price list section.',
  'Nie zaktualizowano cennika': 'The price list was not updated',
  'Nie zaktualizowano cennika: {1}': 'The price list was not updated: {1}',
  'karta wskazuje inną stronę': 'the card points at another page',
  'Przygotuj kartę od nowa.': 'Prepare the card again.',
  'Karta nieaktualna, nic nie wysłano: {1}.': 'The card is out of date, nothing was sent: {1}.',
  'Otwieram nową sesję z etapem {1}…': 'Opening a new session with stage {1}…',
  'Zapisuję plik…': 'Saving the file…',
  'Wysyłam do czatu: {1}…': 'Sending to the chat: {1}…',
  'Skopiuj prompt i otwórz nową sesję ręcznie albo wybierz sesję „świeża”.': 'Copy the prompt and open a new session by hand, or choose the “fresh” session.',
  'Sprawdź stan projektu i przygotuj kartę ponownie.': 'Check the state of the project and prepare the card again.',
  'Nie wysłano ({1}, krok {2})': 'Not sent ({1}, step {2})',
  'Zapisano: {1}': 'Saved: {1}',
  'Zakładki panelu liczą już z tego pliku.': 'The panel tabs now use this file.',
  'Przypomnienie zostaje.': 'The reminder stays.',
  'Anulowano: {1} — cennik nietknięty, wyciszenia nie zapisano': 'Cancelled: {1}. The price list is untouched; muting was not saved',
  'nic nie wysłano': 'nothing was sent',
  'cennik nietknięty, przypomnienie wyciszone do zmiany daty cennika': 'the price list is untouched, the reminder is muted until its date changes',
  'cennik nietknięty': 'the price list is untouched',
  'Anulowano: {1} — {2}': 'Cancelled: {1}; {2}',
});
