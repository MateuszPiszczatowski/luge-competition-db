# Saneczkarstwo - luge competition database

A web application over a designed **MariaDB** database for the sport of **luge** (saneczkarstwo): competitions, tracks, athletes, performances, runs, speed/time measurements and results. A thin **Express + mysql2** backend exposes a full **CRUD** JSON API; a dependency-free vanilla-JS frontend (report views **and** an admin panel) consumes it. Built for the *Podstawy Baz Danych* (Database Fundamentals) course - the **database** is a team project; the **application** (API + frontend) is mine (see Authors below).

**Detailed description below in English and Polish. - Szczegółowy opis poniżej po angielsku i polsku.**

---

## English

### The database
A normalized MariaDB schema (`schema.sql`) centred on a **performance** (`wystep`) that specialises - via a disjoint, total subtype hierarchy enforced by triggers - into **single** (`jednoosobowy`), **double** (`dwuosobowy`) or **relay** (`sztafeta`). Around it: tracks (`tor`), events (`wydarzenie`), athletes (`zawodnik`), coaches (`trener`, many-to-many via `trener_zawodnik`), runs (`slizg`) with their speed (`pomiar_predkosci`) and time (`pomiar_czasu`) measurements.

The schema ships with:
- **CHECK constraints and foreign keys** (with appropriate `ON DELETE` `CASCADE`/`RESTRICT`).
- **Triggers** enforcing subtype disjointness/immutability and protecting timing rows.
- **Stored procedures** `dodaj_wystep_jednoosobowy` / `_dwuosobowy` / `_sztafeta` that insert a `wystep` and its subtype atomically in one transaction.
- A **function** `wynik_wystepu(id)` computing a performance's total time (only when the expected number of completed runs exists), and a **view** `wynik_zawodow` ranking results per event/category with `RANK()`.
- A dedicated **application role** (`app_role`) and login user with least-privilege grants.

`seed.sql` loads a realistic sample dataset (real tracks, events, athletes, coaches; performances created through the procedures).

### Backend (API)
`server.js` - Express with a `mysql2/promise` connection pool. Every query is parameterised (validated integers are interpolated only for `LIMIT`/`OFFSET`), and database errors are mapped to clean HTTP codes (`409` duplicate / still-referenced, `400` FK / CHECK / trigger `SIGNAL`, `404` missing).

**Reporting endpoints (read-only):**

| Method & path | Purpose |
|---|---|
| `GET /api/zawody` | Events list with pagination and filters (search, type, date range). |
| `GET /api/zawody/:id/wyniki` | One event plus its ranked results (from the `wynik_zawodow` view). |
| `GET /api/statystyki/kraje` | Country ranking by wins / podiums / best time. |
| `GET /api/slizgi/top` | Fastest runs with athlete/track/event details and filters. |

**Full CRUD** (`GET` list & `/:id`, `POST`, `PUT`, `DELETE`) for every resource:

| Resource | Path | Notes |
|---|---|---|
| Tracks | `/api/tory` | |
| Events | `/api/wydarzenia` | |
| Athletes | `/api/zawodnicy` | |
| Coaches | `/api/trenerzy` | |
| Speed points | `/api/punkty-pomiaru` | |
| Runs | `/api/slizgi` | |
| Performances | `/api/wystepy` | **created through the stored procedures** - `POST` with `typ` = `jednoosobowy` / `dwuosobowy` / `sztafeta` |
| Speed measurements | `/api/pomiary-predkosci` | composite key `…/:idSlizgu/:idPunktu` |
| Time measurements | `/api/pomiary-czasu` | composite key `…/:idSlizgu/:nazwa` |
| Coach-athlete links | `/api/trener-zawodnik` | composite key; assign / list / unassign |

### Frontend
`public/` - a dependency-free single page. Two report views (`app.js`: browse events → ranked results, plus country and fastest-run stats) and an **admin panel** (`admin.js`): a data-driven CRUD UI that lists every resource and creates/edits/deletes records through the API.

### Run

1. `npm install`
2. Create the database: `mariadb -u root -p < schema.sql` then `mariadb -u root -p saneczkarstwo < seed.sql` (`schema.sql` also creates the least-privilege app user; `seed.sql` needs the database selected).
3. `cp .env.example .env` and adjust the connection settings (defaults: `localhost:3306`, db `saneczkarstwo`, user `user`).
4. `npm start` and open <http://localhost:3000>.

---

## Polski

### Baza danych
Znormalizowany schemat MariaDB (`schema.sql`) zbudowany wokół **występu** (`wystep`), który specjalizuje się - przez rozłączną i pełną hierarchię podtypów pilnowaną triggerami - na **jedynki** (`jednoosobowy`), **dwójki** (`dwuosobowy`) lub **sztafetę** (`sztafeta`). Wokół: tory (`tor`), wydarzenia (`wydarzenie`), zawodnicy (`zawodnik`), trenerzy (`trener`, relacja wiele-do-wielu przez `trener_zawodnik`), ślizgi (`slizg`) wraz z pomiarami prędkości (`pomiar_predkosci`) i czasu (`pomiar_czasu`).

Schemat zawiera:
- **Ograniczenia CHECK i klucze obce** (z odpowiednim `ON DELETE` `CASCADE`/`RESTRICT`).
- **Triggery** pilnujące rozłączności/niezmienności podtypów oraz wierszy pomiaru czasu.
- **Procedury składowane** `dodaj_wystep_jednoosobowy` / `_dwuosobowy` / `_sztafeta`, które atomowo (w jednej transakcji) wstawiają `wystep` i jego podtyp.
- **Funkcję** `wynik_wystepu(id)` liczącą łączny czas występu (tylko gdy istnieje oczekiwana liczba ukończonych ślizgów) oraz **widok** `wynik_zawodow` rankingujący wyniki w obrębie wydarzenia/kategorii przez `RANK()`.
- Dedykowaną **rolę aplikacyjną** (`app_role`) i użytkownika logowania z minimalnymi uprawnieniami.

`seed.sql` wgrywa realistyczny zestaw danych (prawdziwe tory, wydarzenia, zawodnicy, trenerzy; występy tworzone przez procedury).

### Backend (API)
`server.js` - Express z pulą połączeń `mysql2/promise`. Każde zapytanie jest parametryzowane (zwalidowane liczby całkowite wstawiane bezpośrednio tylko dla `LIMIT`/`OFFSET`), a błędy bazy mapowane są na czytelne kody HTTP (`409` duplikat / wciąż powiązany, `400` klucz obcy / CHECK / `SIGNAL` z triggera, `404` brak).

**Endpointy raportujące (tylko odczyt):**

| Metoda i ścieżka | Cel |
|---|---|
| `GET /api/zawody` | Lista wydarzeń z paginacją i filtrami (szukaj, typ, zakres dat). |
| `GET /api/zawody/:id/wyniki` | Jedno wydarzenie wraz z rankingiem wyników (z widoku `wynik_zawodow`). |
| `GET /api/statystyki/kraje` | Ranking krajów wg zwycięstw / podiów / najlepszego czasu. |
| `GET /api/slizgi/top` | Najszybsze ślizgi ze szczegółami zawodnika/toru/wydarzenia i filtrami. |

**Pełny CRUD** (`GET` lista i `/:id`, `POST`, `PUT`, `DELETE`) dla każdego zasobu:

| Zasób | Ścieżka | Uwagi |
|---|---|---|
| Tory | `/api/tory` | |
| Wydarzenia | `/api/wydarzenia` | |
| Zawodnicy | `/api/zawodnicy` | |
| Trenerzy | `/api/trenerzy` | |
| Punkty pomiaru | `/api/punkty-pomiaru` | |
| Ślizgi | `/api/slizgi` | |
| Występy | `/api/wystepy` | **tworzone przez procedury składowane** - `POST` z `typ` = `jednoosobowy` / `dwuosobowy` / `sztafeta` |
| Pomiary prędkości | `/api/pomiary-predkosci` | klucz złożony `…/:idSlizgu/:idPunktu` |
| Pomiary czasu | `/api/pomiary-czasu` | klucz złożony `…/:idSlizgu/:nazwa` |
| Przypisania trener-zawodnik | `/api/trener-zawodnik` | klucz złożony; przypisz / lista / odepnij |

### Frontend
`public/` - bezzależnościowa pojedyncza strona. Dwa widoki raportowe (`app.js`: przeglądanie wydarzeń → ranking wyników, statystyki krajów i najszybszych ślizgów) oraz **panel administracyjny** (`admin.js`): sterowany danymi interfejs CRUD, który listuje każdy zasób i tworzy/edytuje/usuwa rekordy przez API.

### Uruchomienie

1. `npm install`
2. Utwórz bazę: `mariadb -u root -p < schema.sql`, następnie `mariadb -u root -p saneczkarstwo < seed.sql` (`schema.sql` tworzy też użytkownika aplikacyjnego o minimalnych uprawnieniach; `seed.sql` wymaga wybranej bazy).
3. `cp .env.example .env` i dostosuj parametry połączenia (domyślnie: `localhost:3306`, baza `saneczkarstwo`, użytkownik `user`).
4. `npm start` i otwórz <http://localhost:3000>.

---

## Authors / Autorzy

**Database / Baza danych (`schema.sql`, `seed.sql`)** - team project / projekt zespołowy: **Norbert Karus, Krystian Moskal, Emil Pietkiewicz, Mateusz Piszczatowski, Jan Sanojca**. Mateusz's contribution focused on the E/R design, its mapping to the relational model, and the stored procedures, triggers and application account (role, permissions). - Wkład Mateusza koncentrował się na projekcie E/R i jego przełożeniu na model relacyjny oraz na procedurach składowanych, triggerach i koncie aplikacyjnym (rola, uprawnienia).

**Application / Aplikacja (REST API + frontend)** - **Mateusz Piszczatowski**. The full CRUD API (incl. performance creation via the stored procedures), the statistics views, the admin panel and the MariaDB-compatibility fix were built on top of the team's database design. - Pełne API CRUD (w tym tworzenie występów przez procedury składowane), widoki statystyk, panel administracyjny i poprawka zgodności z MariaDB powstały na bazie zaprojektowanej przez zespół.
