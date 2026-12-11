# Mój portfel: wdrożenie na Vercelu

Zawartość projektu:

- `index.html`: cała strona (tracker portfela)
- `api/prices.js`: funkcja serwerowa pobierająca ceny krypto z CoinGecko
- `api/stocks.js`: funkcja serwerowa pobierająca ceny akcji i ETF-ów ze Stooq
- `package.json`: minimalny opis projektu

Nie ma tu budowania ani instalowania pakietów. Vercel sam wystawi stronę i funkcję.

## Krok 1: repozytorium na GitHubie

1. Zaloguj się na github.com (lub załóż darmowe konto).
2. Kliknij "+" w prawym górnym rogu, potem "New repository".
3. Nazwa np. `moj-portfel`, zostaw ustawienia domyślne i kliknij "Create repository".
4. Na stronie nowego repozytorium kliknij link "uploading an existing file".
5. Rozpakuj paczkę zip. Przeciągnij do okna wszystkie pliki i folder `api` (z plikiem `prices.js` w środku), tak aby `index.html` był na wierzchu, a `prices.js` w folderze `api`.
6. Na dole kliknij "Commit changes".

## Krok 2: Vercel

1. Wejdź na vercel.com i zaloguj się przez GitHuba.
2. Kliknij "Add New…", potem "Project".
3. Na liście repozytoriów wybierz `moj-portfel` i kliknij "Import". Jeśli go nie widzisz, kliknij "Adjust GitHub App Permissions" i daj Vercelowi dostęp do tego repozytorium.
4. Nic nie zmieniaj w ustawieniach (Framework Preset: Other, pola Build i Output zostaw puste) i kliknij "Deploy".
5. Po minucie dostaniesz adres w stylu `moj-portfel.vercel.app`.

Każda kolejna zmiana wgrana do repozytorium wdraża się sama.

## Jak używać cen krypto

Dodając pozycję w klasie "Krypto", wpisz identyfikator z CoinGecko (np. `bitcoin`, `ethereum`, `solana`). Znajdziesz go w adresie strony monety na coingecko.com. Przycisk "Odśwież ceny" ustawi wtedy aktualne ceny w złotych.

## Jak używać cen akcji i ETF-ów

Ceny pochodzą ze Stooq (stooq.com). Funkcja najpierw próbuje pobrać dane bez klucza. Jeśli Stooq odrzuci zapytanie z serwera, potrzebny jest darmowy klucz API (opis poniżej). Licencja Stooq dotyczy użytku niekomercyjnego, więc sprawdź jej warunki, jeśli strona ma przynosić zarobek.

### Klucz Stooq (tylko jeśli test bez klucza nie działa)

1. Wejdź na `https://stooq.com/q/d/?s=spy.us&get_apikey` i przejdź formularz z captchą, aby dostać klucz. Jeśli strona wygląda inaczej, poszukaj na stooq.com informacji o "apikey".
2. W Vercelu otwórz projekt, potem Settings, Environment Variables.
3. Dodaj zmienną o nazwie `STOOQ_API_KEY`, wklej klucz jako wartość i zapisz.
4. Wejdź w Deployments, przy ostatnim wdrożeniu kliknij trzy kropki i "Redeploy". Zmienne środowiskowe działają dopiero od nowego wdrożenia.

### Pozycje

Dodając pozycję w klasie "Akcje" lub "ETF", wpisz symbol ze Stooq i wybierz walutę, w której jest notowany. Strona przeliczy cenę na złotówki po aktualnym kursie.

- Spółki z GPW: np. `pko.pl` (waluta PLN)
- Akcje i ETF-y z USA: np. `spy.us` (waluta USD)
- ETF-y z Londynu: np. `iwda.uk`. Ceny w Londynie bywają podawane w pensach, wtedy wybierz walutę GBX
- Instrumenty z Niemiec: symbole z końcówką `.de` (waluta EUR)

Symbol znajdziesz, wyszukując spółkę lub fundusz na stooq.com. Zwracana jest ostatnia cena zamknięcia, a nie notowanie na żywo.

Stooq ma dzienny limit zapytań. Jedno odświeżenie zużywa jedno zapytanie na symbol oraz po jednym na każdą potrzebną walutę.

Ceny obligacji nadal wpisujesz ręcznie.

## Test

Po wdrożeniu otwórz `twoj-adres.vercel.app/api/prices?ids=bitcoin`. Powinieneś zobaczyć odpowiedź z ceną w PLN. Jeśli pojawi się błąd 404, sprawdź, czy plik leży dokładnie w `api/prices.js`.

Test akcji: `twoj-adres.vercel.app/api/stocks?symbols=pko.pl:PLN`. Powinieneś zobaczyć cenę w polu `prices`. Komunikat `zla_odpowiedz` w polu `errors` oznacza, że Stooq odrzucił zapytanie. Sprawdź symbol, a jeśli jest poprawny, dodaj klucz `STOOQ_API_KEY` i zrób ponowne wdrożenie.

## Domena

Własny adres dodasz w Vercelu: Project, Settings, Domains.

## Uwaga

Strona jest narzędziem informacyjnym i nie stanowi porady inwestycyjnej. Dane portfela użytkownik trzyma w swojej przeglądarce, nic nie trafia na serwer.
