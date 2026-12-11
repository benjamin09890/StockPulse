# Mój portfel: wdrożenie na Vercelu

Zawartość projektu:

- `index.html`: cała strona (tracker portfela)
- `api/prices.js`: funkcja serwerowa pobierająca ceny krypto z CoinGecko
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

Dodając pozycję w klasie "Krypto", wpisz identyfikator z CoinGecko (np. `bitcoin`, `ethereum`, `solana`). Znajdziesz go w adresie strony monety na coingecko.com. Przycisk "Odśwież ceny krypto" ustawi wtedy aktualne ceny w złotych.

Ceny akcji, ETF-ów i obligacji nadal wpisujesz ręcznie.

## Test

Po wdrożeniu otwórz `twoj-adres.vercel.app/api/prices?ids=bitcoin`. Powinieneś zobaczyć odpowiedź z ceną w PLN. Jeśli pojawi się błąd 404, sprawdź, czy plik leży dokładnie w `api/prices.js`.

## Domena

Własny adres dodasz w Vercelu: Project, Settings, Domains.

## Uwaga

Strona jest narzędziem informacyjnym i nie stanowi porady inwestycyjnej. Dane portfela użytkownik trzyma w swojej przeglądarce, nic nie trafia na serwer.
