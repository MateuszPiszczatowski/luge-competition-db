# Saneczkarstwo - luge competition database

A web application over a designed **MySQL** database for the sport of **luge** (saneczkarstwo): competitions, tracks, athletes, performances, runs, speed/time measurements and results. A thin **Express + mysql2** backend exposes a JSON API; a dependency-free vanilla-JS frontend consumes it. Built for the *Podstawy Baz Danych* (Database Fundamentals) course (team project).

**Detailed description below in English and Polish. - Szczegółowy opis poniżej po angielsku i polsku.**

---

## English

### The database
A normalized MySQL schema (`schema.sql`) centred on a **performance** (`wystep`) that specialises - via a disjoint, total subtype hierarchy enforced by triggers - into **single** (`jednoosobowy`), **double** (`dwuosobowy`) or **relay** (`sztafeta`). Around it: tracks (`tor`), events (`wydarzenie`), athletes (`zawodnik`), coaches (`trener`, many-to-many via `trener_zawodnik`), runs (`slizg`) with their speed (`pomiar_predkosci`) and time (`pomiar_czasu`) measurements.

The schema ships with:
- **CHECK constraints and foreign keys** (with appropriate `ON DELETE` `CASCADE`/`RESTRICT`).
- **Triggers** enforcing subtype disjointness/immutability and protecting timing rows.
- **Stored procedures** `dodaj_wystep_jednoosobowy` / `_dwuosobowy` / `_sztafeta` that insert a `wystep` and its subtype atomically in one transaction.
- A **function** `wynik_wystepu(id)` computing a performance's total time (only when the expected number of completed runs exists), and a **view** `wynik_zawodow` ranking results per event/category with `RANK()`.
- A dedicated **application role** (`app_role`) and login user with least-privilege grants.

`seed.sql` loads a realistic sample dataset (real tracks, events, athletes, coaches; performances created through the procedures).

### Backend (API)
`server.js` - Express with a `mysql2/promise` connection pool. Current read-only reporting endpoints:

| Method & path | Purpose |
|---|---|
| `GET /api/zawody` | Events list with pagination and filters (search, type, date range). |
| `GET /api/zawody/:id/wyniki` | One event plus its ranked results (from the `wynik_zawodow` view). |
| `GET /api/statystyki/kraje` | Country ranking by wins / podiums / best time. |
| `GET /api/slizgi/top` | Fastest runs with athlete/track/event details and filters. |

All queries use parameterised statements; validated integers are interpolated only for `LIMIT`/`OFFSET`.

### Frontend
`public/` - a dependency-free single page (`index.html` + `app.js` + `style.css`) that browses events, drills into results, and shows the country and fastest-run views.

### Run
1. `npm install`
2. Create the database: `mysql -u root -p < schema.sql` then `mysql -u root -p < seed.sql` (`schema.sql` also creates the least-privilege app user).
3. `cp .env.example .env` and adjust the connection settings (defaults: `localhost:3306`, db `saneczkarstwo`, user `user`).
4. `npm start` and open <http://localhost:3000>.

---

## Polski

### Baza danych
Znormalizowany schemat MySQL (`schema.sql`) zbudowany wokół **występu** (`wystep`), który specjalizuje się - przez rozłączną i pełną hierarchię podtypów pilnowaną triggerami - na **jedynki** (`jednoosobowy`), **dwójki** (`dwuosobowy`) lub **sztafetę** (`sztafeta`). Wokół: tory (`tor`), wydarzenia (`wydarzenie`), zawodnicy (`zawodnik`), trenerzy (`trener`, relacja wiele-do-wielu przez `trener_zawodnik`), ślizgi (`slizg`) wraz z pomiarami prędkości (`pomiar_predkosci`) i czasu (`pomiar_czasu`).

Schemat zawiera:
- **Ograniczenia CHECK i klucze obce** (z odpowiednim `ON DELETE` `CASCADE`/`RESTRICT`).
- **Triggery** pilnujące rozłączności/niezmienności podtypów oraz wierszy pomiaru czasu.
- **Procedury składowane** `dodaj_wystep_jednoosobowy` / `_dwuosobowy` / `_sztafeta`, które atomowo (w jednej transakcji) wstawiają `wystep` i jego podtyp.
- **Funkcję** `wynik_wystepu(id)` liczącą łączny czas występu (tylko gdy istnieje oczekiwana liczba ukończonych ślizgów) oraz **widok** `wynik_zawodow` rankingujący wyniki w obrębie wydarzenia/kategorii przez `RANK()`.
- Dedykowaną **rolę aplikacyjną** (`app_role`) i użytkownika logowania z minimalnymi uprawnieniami.

`seed.sql` wgrywa realistyczny zestaw danych (prawdziwe tory, wydarzenia, zawodnicy, trenerzy; występy tworzone przez procedury).

### Backend (API)
`server.js` - Express z pulą połączeń `mysql2/promise`. Obecne endpointy raportujące (tylko odczyt):

| Metoda i ścieżka | Cel |
|---|---|
| `GET /api/zawody` | Lista wydarzeń z paginacją i filtrami (szukaj, typ, zakres dat). |
| `GET /api/zawody/:id/wyniki` | Jedno wydarzenie wraz z rankingiem wyników (z widoku `wynik_zawodow`). |
| `GET /api/statystyki/kraje` | Ranking krajów wg zwycięstw / podiów / najlepszego czasu. |
| `GET /api/slizgi/top` | Najszybsze ślizgi ze szczegółami zawodnika/toru/wydarzenia i filtrami. |

Wszystkie zapytania używają zapytań parametryzowanych; zwalidowane liczby całkowite wstawiane są bezpośrednio tylko dla `LIMIT`/`OFFSET`.

### Frontend
`public/` - bezzależnościowa pojedyncza strona (`index.html` + `app.js` + `style.css`) do przeglądania wydarzeń, wchodzenia w wyniki oraz podglądu rankingu krajów i najszybszych ślizgów.

### Uruchomienie
1. `npm install`
2. Utwórz bazę: `mysql -u root -p < schema.sql`, następnie `mysql -u root -p < seed.sql` (`schema.sql` tworzy też użytkownika aplikacyjnego o minimalnych uprawnieniach).
3. `cp .env.example .env` i dostosuj parametry połączenia (domyślnie: `localhost:3306`, baza `saneczkarstwo`, użytkownik `user`).
4. `npm start` i otwórz <http://localhost:3000>.
