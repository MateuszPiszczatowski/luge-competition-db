-- ============================================================
-- DANE PRZYKLADOWE: TORY
-- ============================================================

INSERT INTO tor (id_toru, kraj, miasto, ulica, numer, dlugosc, typ_toru) VALUES
(1, 'Niemcy', 'Winterberg', 'Zum Hohenstein', '5', 1609.00, 'sztuczny'),
(2, 'Niemcy', 'Altenberg', NULL, NULL, 1413.00, 'sztuczny'),
(3, 'Niemcy', 'Oberhof', 'Crawinkler Strasse', '2', 1354.50, 'sztuczny'),
(4, 'Lotwa', 'Sigulda', 'Sveices iela', '13', 1420.00, 'sztuczny'),
(5, 'Austria', 'Innsbruck', 'Olympiastrasse', '17', 1220.00, 'sztuczny'),
(6, 'Norwegia', 'Lillehammer', NULL, NULL, 1365.00, 'sztuczny'),
(7, 'Kanada', 'Whistler', 'Callaghan Valley Road', NULL, 1450.00, 'sztuczny'),
(8, 'Chiny', 'Yanqing', NULL, NULL, 1615.00, 'sztuczny'),
(9, 'Austria', 'Umhausen', NULL, NULL, 1200.00, 'naturalny'),
(10, 'Włochy', 'Latsch', NULL, NULL, 1100.00, 'naturalny'),
(11, 'Włochy', 'Deutschnofen', NULL, NULL, 1000.00, 'naturalny'),
(12, 'Austria', 'Mariazell', NULL, NULL, 950.00, 'naturalny'),
(13, 'Włochy', 'Cortina', 'Via dello Stadio', NULL, 1435.00, 'sztuczny');

-- ============================================================
-- DANE PRZYKLADOWE: WYDARZENIA
-- ============================================================

INSERT INTO wydarzenie (id_wydarzenia, data_rozpoczecia, data_zakonczenia, lokalizacja, typ) VALUES
(1, '2024-11-29', '2024-12-01', 'Lillehammer, Norwegia', 'puchar świata'),
(2, '2024-12-06', '2024-12-08', 'Innsbruck, Austria', 'puchar świata'),
(3, '2025-01-03', '2025-01-05', 'Sigulda, Łotwa', 'puchar świata'),
(4, '2025-01-10', '2025-01-12', 'Altenberg, Niemcy', 'puchar świata'),
(5, '2025-01-17', '2025-01-19', 'Winterberg, Niemcy', 'mistrzostwa Europy'),
(6, '2025-02-06', '2025-02-08', 'Whistler, Kanada', 'mistrzostwa świata'),
(7, '2023-01-06', '2023-01-08', 'Winterberg, Niemcy', 'mistrzostwa Europy'),
(8, '2022-01-08', '2022-01-09', 'St. Moritz, Szwajcaria', 'mistrzostwa Europy'),
(9, '2023-01-27', '2023-01-29', 'Oberhof, Niemcy', 'mistrzostwa świata'),
(10, '2021-01-29', '2021-01-31', 'Königssee, Niemcy', 'mistrzostwa świata'),
(11, '2026-01-09', '2026-01-11', 'Sigulda, Łotwa', 'mistrzostwa Europy'),
(12, '2025-02-14', '2025-02-16', 'Latsch, Włochy', 'mistrzostwa świata'),
(13, '2026-02-07', '2026-02-10', 'Cortina, Włochy', 'igrzyska olimpijskie');

-- ============================================================
-- DANE PRZYKLADOWE: ZAWODNICY
-- ============================================================

INSERT INTO zawodnik (id_zawodnika, imie, nazwisko, data_urodzenia, plec, narodowosc) VALUES
(1,  'Max',      'Langenhan',   '1999-02-12', 'mężczyzna', 'Niemcy'),
(2,  'Felix',    'Loch',        '1989-07-24', 'mężczyzna', 'Niemcy'),
(3,  'Nico',     'Gleirscher',  '1994-03-17', 'mężczyzna', 'Austria'),
(4,  'Tucker',   'West',        '1995-04-27', 'mężczyzna', 'Stany Zjednoczone'),
(5,  'Jonny',    'Gustafson',   '1998-09-15', 'mężczyzna', 'Stany Zjednoczone'),
(6,  'Hannes',   'Orlamünder',  '1996-05-20', 'mężczyzna', 'Niemcy'),
(7,  'Paul',     'Gubitz',      '1997-11-03', 'mężczyzna', 'Niemcy'),
(8,  'Mārtiņš',  'Bots',        '1998-01-29', 'mężczyzna', 'Łotwa'),
(9,  'Roberts',  'Plūme',       '2001-06-14', 'mężczyzna', 'Łotwa'),
(10, 'Tobias',   'Wendl',       '1987-04-30', 'mężczyzna', 'Niemcy'),
(11, 'Tobias',   'Arlt',        '1987-06-30', 'mężczyzna', 'Niemcy'),
(12, 'Julia',    'Taubitz',     '1996-01-07', 'kobieta',   'Niemcy'),
(13, 'Merle',    'Fräbel',      '2001-08-22', 'kobieta',   'Niemcy'),
(14, 'Emily',    'Sweeney',     '1993-11-02', 'kobieta',   'Stany Zjednoczone'),
(15, 'Madeleine','Egle',        '1997-03-11', 'kobieta',   'Austria'),
(16, 'Ashley',   'Farquharson', '1999-12-05', 'kobieta',   'Stany Zjednoczone'),
(17, 'Summer',   'Britcher',    '1994-09-19', 'kobieta',   'Stany Zjednoczone'),
(18, 'Selina',   'Egle',        '2002-02-18', 'kobieta',   'Austria'),
(19, 'Lara',     'Kipp',        '2003-07-25', 'kobieta',   'Austria'),
(20, 'Jessica',  'Degenhardt',  '2002-04-10', 'kobieta',   'Niemcy'),
(21, 'Cheyenne', 'Rosenthal',   '2000-10-12', 'kobieta',   'Niemcy'),
(22, 'Dominik',  'Fischnaller',  '1993-09-13', 'mężczyzna', 'Włochy'),
(23, 'Sandra',   'Robatscher',   '1996-02-19', 'kobieta',   'Włochy'),
(24, 'Emanuel',  'Rieder',       '1995-05-10', 'mężczyzna', 'Włochy'),
(25, 'Simon',    'Kainzwaldner', '1997-08-22', 'mężczyzna', 'Włochy');

-- ============================================================
-- DANE PRZYKLADOWE: TRENERZY
-- ============================================================

INSERT INTO trener (id_trenera, imie, nazwisko, narodowosc) VALUES
(1, 'Norbert', 'Loch',      'Niemcy'),
(2, 'Georg',   'Hackl',     'Niemcy'),
(3, 'Mark',    'Grimmette', 'Stany Zjednoczone'),
(4, 'Rolands', 'Pakalns',   'Łotwa');

-- ============================================================
-- DANE PRZYKLADOWE: TRENER_ZAWODNIK
-- ============================================================

INSERT INTO trener_zawodnik (id_trenera, id_zawodnika) VALUES
(1, 1), (1, 2), (1, 3), (1, 12), (1, 13), (1, 15), (1, 18), (1, 19),
(2, 1), (2, 6), (2, 7), (2, 10), (2, 11), (2, 20), (2, 21),
(3, 4), (3, 5), (3, 14), (3, 16), (3, 17),
(4, 8), (4, 9);

-- ============================================================
-- DANE PRZYKLADOWE: PUNKTY POMIARU PREDKOSCI
-- ============================================================

INSERT INTO punkt_pomiaru_predkosci (id_punktu, nazwa, id_toru) VALUES
(1, 'Kahler Asten',  1),
(2, 'Bremberg',      1),
(3, 'Kahleberg',     2),
(4, 'Gaiziņkalns',   4),
(5, 'Whistler Peak', 7),
(6, 'Blackcomb',     7),
(7, 'Rennsteig',     3),
(8, 'Schneekopf',    3),
(9, 'Vermoi',        10);

-- ============================================================
-- DANE PRZYKLADOWE: WYSTEPY (przez procedury)
-- ============================================================

CALL dodaj_wystep_jednoosobowy('GER', '1', 6, 7, 1);
CALL dodaj_wystep_jednoosobowy('GER', '2', 6, 7, 2);
CALL dodaj_wystep_jednoosobowy('AUT', '3', 6, 7, 3);
CALL dodaj_wystep_jednoosobowy('GER', '1', 6, 7, 12);
CALL dodaj_wystep_jednoosobowy('GER', '2', 6, 7, 13);
CALL dodaj_wystep_jednoosobowy('USA', '3', 6, 7, 14);
CALL dodaj_wystep_dwuosobowy('GER', '1', 6, 7, 6, 7);
CALL dodaj_wystep_dwuosobowy('LAT', '2', 6, 7, 8, 9);
CALL dodaj_wystep_dwuosobowy('GER', '3', 6, 7, 10, 11);
CALL dodaj_wystep_dwuosobowy('AUT', '1', 6, 7, 18, 19);
CALL dodaj_wystep_dwuosobowy('GER', '2', 6, 7, 20, 21);
CALL dodaj_wystep_sztafeta('GER', 'GER', 6, 7, 1, 12, 10, 11);
CALL dodaj_wystep_sztafeta('AUT', 'AUT', 6, 7, 3, 15, 18, 19);
CALL dodaj_wystep_jednoosobowy('GER', '5', 3, 4, 1);
CALL dodaj_wystep_dwuosobowy('LAT', '4', 3, 4, 8, 9);
CALL dodaj_wystep_jednoosobowy('GER', '7', 5, 1, 12);
CALL dodaj_wystep_dwuosobowy('AUT', '6', 5, 1, 18, 19);
CALL dodaj_wystep_sztafeta('GER', 'GER', 1, 6, 2, 13, 6, 7);
CALL dodaj_wystep_sztafeta('AUT', 'AUT', 4, 2, 3, 15, 18, 19);
CALL dodaj_wystep_sztafeta('GER', 'GER', 9, 3, 1, 12, 10, 11);
CALL dodaj_wystep_jednoosobowy('GER', '1', 9, 3, 2);
CALL dodaj_wystep_jednoosobowy('GER', '1', 9, 3, 12);
CALL dodaj_wystep_dwuosobowy('GER', '2', 9, 3, 10, 11);
CALL dodaj_wystep_jednoosobowy('AUT', '4', 12, 10, 3);
CALL dodaj_wystep_dwuosobowy('LAT', '3', 12, 10, 8, 9);
CALL dodaj_wystep_sztafeta('GER', 'GER', 7, 1, 1, 12, 10, 11);
CALL dodaj_wystep_jednoosobowy('GER', '1', 13, 13, 1);
CALL dodaj_wystep_jednoosobowy('GER', '1', 13, 13, 12);
CALL dodaj_wystep_sztafeta('USA', 'USA', 6, 7, 4, 14, 16, 17);
CALL dodaj_wystep_jednoosobowy('GER', '1', 2, 5, 1);
CALL dodaj_wystep_jednoosobowy('GER', '2', 2, 5, 2);
CALL dodaj_wystep_jednoosobowy('AUT', '3', 2, 5, 3);
CALL dodaj_wystep_jednoosobowy('USA', '4', 2, 5, 4);
CALL dodaj_wystep_jednoosobowy('USA', '5', 2, 5, 5);
CALL dodaj_wystep_jednoosobowy('GER', '6', 2, 5, 12);
CALL dodaj_wystep_jednoosobowy('GER', '7', 2, 5, 13);
CALL dodaj_wystep_jednoosobowy('AUT', '8', 2, 5, 15);
CALL dodaj_wystep_jednoosobowy('USA', '9', 2, 5, 16);
CALL dodaj_wystep_dwuosobowy('GER', '1', 2, 5, 6, 7);
CALL dodaj_wystep_dwuosobowy('GER', '2', 2, 5, 10, 11);
CALL dodaj_wystep_dwuosobowy('LAT', '3', 2, 5, 8, 9);
CALL dodaj_wystep_sztafeta('GER', 'GER', 2, 5, 1, 12, 10, 11);
CALL dodaj_wystep_sztafeta('AUT', 'AUT', 2, 5, 3, 15, 18, 19);
CALL dodaj_wystep_sztafeta('USA', 'USA', 2, 5, 4, 14, 16, 17);
CALL dodaj_wystep_sztafeta('ITA', 'ITA', 2, 5, 22, 23, 24, 25);

-- ============================================================
-- DANE PRZYKLADOWE: SLIZGI
-- ============================================================

INSERT INTO slizg (id_slizgu, srednia_predkosc, status_slizgu, id_wystepu) VALUES
(1,  104.57, 'wykonany',          1),
(2,  104.44, 'wykonany',          1),
(3,  104.20, 'wykonany',          2),
(4,  103.90, 'wykonany',          2),
(5,  103.60, 'wykonany',          3),
(6,  103.10, 'nieukończony',      3),
(7,  101.94, 'wykonany',          4),
(8,  101.50, 'wykonany',          4),
(9,  100.90, 'wykonany',          5),
(10, 100.60, 'wykonany',          6),
(11, 100.30, 'zdyskwalifikowany', 6),
(12, 106.42, 'wykonany',          7),
(13, 106.10, 'wykonany',          7),
(14, 105.80, 'wykonany',          8),
(15, 106.00, 'wykonany',          9),
(16, 101.20, 'wykonany',          10),
(17, 100.80, 'wykonany',          11),
(18, 91.92,  'wykonany',          12),
(19, 91.85,  'wykonany',          13),
(20, 102.86, 'wykonany',          14),
(21, 103.20, 'wykonany',          15),
(22, 112.69, 'wykonany',          16),
(23, 113.10, 'wykonany',          17),
(24, 112.20, 'planowany',         16),
(25, 102.40, 'anulowany',         14),
(26, 86.97,  'wykonany',          18),
(27, 90.41,  'wykonany',          19),
(28, 87.86,  'wykonany',          20),
(29, 97.82,  'wykonany',          21),
(30, 97.50,  'zdyskwalifikowany', 21),
(31, 98.31,  'wykonany',          22),
(32, 97.90,  'nieukończony',      22),
(33, 98.60,  'wykonany',          23),
(34, 56.17,  'wykonany',          24),
(35, 55.40,  'anulowany',         24),
(36, 57.20,  'wykonany',          25),
(37, 101.00, 'wykonany',          5),
(38, 101.10, 'planowany',         10),
(39, 105.50, 'zdyskwalifikowany', 8),
(40, 105.70, 'zdyskwalifikowany', 9),
(44, 111.80, 'anulowany',         16),
(45, 112.60, 'planowany',         17),
(46, 90.00,  'nieukończony',      26),
(47, 104.50, 'wykonany',          27),
(48, 104.30, 'wykonany',          27),
(49, 104.60, 'wykonany',          27),
(50, 104.40, 'wykonany',          27),
(51, 101.30, 'wykonany',          28),
(52, 101.10, 'wykonany',          28),
(53, 101.50, 'wykonany',          28),
(54, 101.20, 'wykonany',          28),
(55, 91.92,  'wykonany',          29),
(56, 100.09, 'wykonany',          30),
(57, 100.00, 'wykonany',          30),
(58, 99.91,  'wykonany',          31),
(59, 99.80,  'wykonany',          31),
(60, 99.70,  'wykonany',          32),
(61, 99.59,  'wykonany',          32),
(62, 99.43,  'wykonany',          33),
(63, 99.30,  'wykonany',          33),
(64, 99.14,  'wykonany',          34),
(65, 99.01,  'wykonany',          34),
(66, 97.17,  'wykonany',          35),
(67, 97.04,  'wykonany',          35),
(68, 96.89,  'wykonany',          36),
(69, 96.76,  'wykonany',          36),
(70, 96.61,  'wykonany',          37),
(71, 96.49,  'wykonany',          37),
(72, 96.29,  'wykonany',          38),
(73, 96.15,  'wykonany',          38),
(74, 101.20, 'wykonany',          39),
(75, 101.08, 'wykonany',          39),
(76, 100.92, 'wykonany',          40),
(77, 100.80, 'wykonany',          40),
(78, 100.62, 'wykonany',          41),
(79, 100.50, 'wykonany',          41),
(80, 100.20, 'wykonany',          42),
(81, 99.97,  'wykonany',          43),
(82, 99.74,  'wykonany',          44),
(83, 99.37,  'wykonany',          45);

-- ============================================================
-- DANE PRZYKLADOWE: POMIARY PREDKOSCI
-- ============================================================

INSERT INTO pomiar_predkosci (id_slizgu, id_punktu, pomiar) VALUES
(1,  5, 128.50),
(1,  6, 134.20),
(2,  5, 127.90),
(2,  6, 133.80),
(7,  5, 124.10),
(7,  6, 129.40),
(12, 5, 125.50),
(12, 6, 131.20),
(20, 4, 130.10),
(21, 4, 129.50),
(22, 1, 124.80),
(22, 2, 129.80),
(23, 1, 122.50),
(23, 2, 127.40),
(29, 7, 124.50),
(29, 8, 133.20),
(31, 7, 123.10),
(31, 8, 129.20),
(33, 8, 130.60),
(34, 9, 72.40),
(36, 9, 71.80);

-- ============================================================
-- DANE PRZYKLADOWE: POMIARY CZASU
-- ============================================================

INSERT INTO pomiar_czasu (nazwa, czas_w_ms, id_slizgu) VALUES
('start', 3120, 1), ('międzyczas_1', 13500, 1), ('międzyczas_2', 23800, 1), ('międzyczas_3', 33200, 1), ('międzyczas_4', 42600, 1), ('meta', 49920, 1),
('start', 3140, 2), ('międzyczas_1', 13550, 2), ('międzyczas_2', 23900, 2), ('międzyczas_3', 33260, 2), ('międzyczas_4', 42700, 2), ('meta', 49980, 2),
('start', 3260, 7), ('międzyczas_1', 14000, 7), ('międzyczas_2', 24600, 7), ('międzyczas_3', 34050, 7), ('międzyczas_4', 43500, 7), ('meta', 51210, 7),
('start', 2980, 12), ('międzyczas_1', 13200, 12), ('międzyczas_2', 23400, 12), ('międzyczas_3', 32600, 12), ('międzyczas_4', 41700, 12), ('meta', 49050, 12),
('start', 3080, 20), ('międzyczas_1', 16450, 20), ('międzyczas_2', 33050, 20), ('meta', 49700, 20),
('start', 3300, 22), ('międzyczas_1', 17250, 22), ('międzyczas_2', 34200, 22), ('meta', 51400, 22),
('start', 3100, 29), ('międzyczas_1', 13400, 29), ('międzyczas_2', 23700, 29), ('międzyczas_3', 33100, 29), ('międzyczas_4', 42500, 29), ('meta', 49850, 29),
('start', 3250, 31), ('międzyczas_1', 16400, 31), ('międzyczas_2', 33000, 31), ('meta', 49600, 31),
('start', 4200, 34), ('międzyczas_1', 24500, 34), ('międzyczas_2', 47000, 34), ('meta', 70500, 34),
('start', 3200, 9), ('meta', 51740, 9),
('start', 3050, 33), ('meta', 49450, 33),
('start', 3180, 16), ('międzyczas_1', 25200, 16), ('meta', 51580, 16),
('start', 3100, 21), ('międzyczas_1', 24500, 21), ('meta', 49530, 21),
('start', 3200, 18), ('zmiana_1', 56800, 18), ('zmiana_2', 113600, 18), ('meta', 170361, 18),
('start', 3180, 19), ('zmiana_1', 56900, 19), ('zmiana_2', 113700, 19), ('meta', 170492, 19),
('start', 3150, 27), ('zmiana_1', 56200, 27), ('zmiana_2', 112500, 27), ('meta', 168800, 27),
('start', 3210, 46), ('zmiana_1', 56500, 46), ('zmiana_2', 113200, 46),
('start', 3150, 47), ('meta', 49435, 47),
('start', 3170, 48), ('meta', 49530, 48),
('start', 3140, 49), ('meta', 49387, 49),
('start', 3160, 50), ('meta', 49483, 50),
('start', 3220, 55), ('zmiana_1', 56850, 55), ('zmiana_2', 113650, 55), ('meta', 170361, 55),
('start', 3180, 3), ('meta', 50096, 3),
('start', 3200, 4), ('meta', 50241, 4),
('start', 3240, 8), ('meta', 51429, 8),
('start', 3230, 37), ('meta', 51683, 37),
('meta', 43880, 56), ('meta', 43920, 57),
('meta', 43960, 58), ('meta', 44010, 59),
('meta', 44050, 60), ('meta', 44100, 61),
('meta', 44170, 62), ('meta', 44230, 63),
('meta', 44300, 64), ('meta', 44360, 65),
('meta', 45200, 66), ('meta', 45260, 67),
('meta', 45330, 68), ('meta', 45390, 69),
('meta', 45460, 70), ('meta', 45520, 71),
('meta', 45610, 72), ('meta', 45680, 73),
('meta', 43400, 74), ('meta', 43450, 75),
('meta', 43520, 76), ('meta', 43570, 77),
('meta', 43650, 78), ('meta', 43700, 79),
('meta', 131500, 80), ('meta', 131800, 81),
('meta', 132100, 82), ('meta', 132600, 83);

