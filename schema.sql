
-- ============================================================
-- Saneczkarstwo - Etap III - V1
-- Zespół: Norbert Karus, Krystian Moskal, Emil Pietkiewicz, 
--         Mateusz Piszczatowski, Jan Sanojca
-- ============================================================


DROP DATABASE IF EXISTS saneczkarstwo;
CREATE DATABASE saneczkarstwo
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_polish_ci;

USE saneczkarstwo;

-- ============================================================
-- TOR
-- ============================================================

CREATE TABLE tor (
    id_toru INT AUTO_INCREMENT PRIMARY KEY,
    kraj VARCHAR(100) NOT NULL,
    miasto VARCHAR(100) NOT NULL,
    ulica VARCHAR(100),
    numer VARCHAR(20),
    dlugosc DECIMAL(8,2) NOT NULL,
    typ_toru ENUM('sztuczny', 'naturalny') NOT NULL,

    CONSTRAINT chk_tor_dlugosc
        CHECK (dlugosc > 0)
) ENGINE=InnoDB;

-- ============================================================
-- WYDARZENIE
-- ============================================================

CREATE TABLE wydarzenie (
    id_wydarzenia INT AUTO_INCREMENT PRIMARY KEY,
    data_rozpoczecia DATE NOT NULL,
    data_zakonczenia DATE NOT NULL,
    lokalizacja VARCHAR(150) NOT NULL,
    typ ENUM(
        'puchar świata',
        'mistrzostwa świata',
        'mistrzostwa Europy',
        'igrzyska olimpijskie'
    ) NOT NULL,

    CONSTRAINT chk_wydarzenie_dat
        CHECK (data_zakonczenia >= data_rozpoczecia)
) ENGINE=InnoDB;

-- ============================================================
-- ZAWODNIK
-- ============================================================

CREATE TABLE zawodnik (
    id_zawodnika INT AUTO_INCREMENT PRIMARY KEY,
    imie VARCHAR(100) NOT NULL,
    nazwisko VARCHAR(100) NOT NULL,
    data_urodzenia DATE NOT NULL,
    plec ENUM('kobieta', 'mężczyzna') NOT NULL,
    narodowosc VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- ============================================================
-- TRENER
-- ============================================================

CREATE TABLE trener (
    id_trenera INT AUTO_INCREMENT PRIMARY KEY,
    imie VARCHAR(100) NOT NULL,
    nazwisko VARCHAR(100) NOT NULL,
    narodowosc VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- ============================================================
-- WYSTEP
-- ============================================================

CREATE TABLE wystep (
    id_wystepu INT AUTO_INCREMENT PRIMARY KEY,
    reprezentowany_kraj VARCHAR(3) NOT NULL,
    oznaczenie_podczas_zawodow VARCHAR(50) NOT NULL,
    id_wydarzenia INT NOT NULL,
    id_toru INT NOT NULL,

    CONSTRAINT chk_wystep_reprezentowany_kraj
        CHECK (reprezentowany_kraj REGEXP '^[A-Z]{2,3}$'),

    CONSTRAINT fk_wystep_wydarzenie
        FOREIGN KEY (id_wydarzenia)
        REFERENCES wydarzenie(id_wydarzenia)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_wystep_tor
        FOREIGN KEY (id_toru)
        REFERENCES tor(id_toru)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- PUNKT POMIARU PREDKOSCI
-- ============================================================

CREATE TABLE punkt_pomiaru_predkosci (
    id_punktu INT AUTO_INCREMENT PRIMARY KEY,
    nazwa VARCHAR(100) NOT NULL,
    id_toru INT NOT NULL,

    CONSTRAINT fk_punkt_tor
        FOREIGN KEY (id_toru)
        REFERENCES tor(id_toru)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- SLIZG
-- ============================================================

CREATE TABLE slizg (
    id_slizgu INT AUTO_INCREMENT PRIMARY KEY,
    srednia_predkosc DECIMAL(6,2) NOT NULL,
    status_slizgu ENUM(
        'planowany',
        'wykonany',
        'anulowany',
        'zdyskwalifikowany',
        'nieukończony'
    ) NOT NULL,
    id_wystepu INT NOT NULL,

    CONSTRAINT chk_slizg_srednia_predkosc
        CHECK (srednia_predkosc > 0),

    CONSTRAINT fk_slizg_wystep
        FOREIGN KEY (id_wystepu)
        REFERENCES wystep(id_wystepu)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- POMIAR PREDKOSCI
-- ============================================================

CREATE TABLE pomiar_predkosci (
    id_slizgu INT NOT NULL,
    id_punktu INT NOT NULL,
    pomiar DECIMAL(6,2) NOT NULL,

    PRIMARY KEY (id_slizgu, id_punktu),

    CONSTRAINT chk_pomiar_predkosci
        CHECK (pomiar > 0),

    CONSTRAINT fk_pomiar_predkosci_slizg
        FOREIGN KEY (id_slizgu)
        REFERENCES slizg(id_slizgu)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_pomiar_predkosci_punkt
        FOREIGN KEY (id_punktu)
        REFERENCES punkt_pomiaru_predkosci(id_punktu)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- POMIAR CZASU
-- ============================================================

CREATE TABLE pomiar_czasu (
    nazwa ENUM(
        'start',
        'międzyczas_1',
        'międzyczas_2',
        'międzyczas_3',
        'międzyczas_4',
        'zmiana_1',
        'zmiana_2',
        'meta'
    ) NOT NULL,
    czas_w_ms INT NOT NULL,
    id_slizgu INT NOT NULL,

    PRIMARY KEY (nazwa, id_slizgu),

    CONSTRAINT chk_pomiar_czasu
        CHECK (czas_w_ms >= 0),

    CONSTRAINT fk_pomiar_czasu_slizg
        FOREIGN KEY (id_slizgu)
        REFERENCES slizg(id_slizgu)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- TRENER_ZAWODNIK
-- relacja wiele-do-wielu
-- ============================================================

CREATE TABLE trener_zawodnik (
    id_trenera INT NOT NULL,
    id_zawodnika INT NOT NULL,

    PRIMARY KEY (id_trenera, id_zawodnika),

    CONSTRAINT fk_trener_zawodnik_trener
        FOREIGN KEY (id_trenera)
        REFERENCES trener(id_trenera)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_trener_zawodnik_zawodnik
        FOREIGN KEY (id_zawodnika)
        REFERENCES zawodnik(id_zawodnika)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- JEDNOOSOBOWY
-- ============================================================

CREATE TABLE jednoosobowy (
    id_wystepu INT PRIMARY KEY,
    id_zawodnika INT NOT NULL,

    CONSTRAINT fk_jednoosobowy_wystep
        FOREIGN KEY (id_wystepu)
        REFERENCES wystep(id_wystepu)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_jednoosobowy_zawodnik
        FOREIGN KEY (id_zawodnika)
        REFERENCES zawodnik(id_zawodnika)
        ON DELETE RESTRICT
        ON UPDATE NO ACTION
) ENGINE=InnoDB;

-- ============================================================
-- DWUOSOBOWY
-- ============================================================

CREATE TABLE dwuosobowy (
    id_wystepu INT PRIMARY KEY,
    id_zawodnika_1 INT NOT NULL,
    id_zawodnika_2 INT NOT NULL,

    CONSTRAINT chk_dwuosobowy_rozni_zawodnicy
        CHECK (id_zawodnika_1 <> id_zawodnika_2),

    CONSTRAINT fk_dwuosobowy_wystep
        FOREIGN KEY (id_wystepu)
        REFERENCES wystep(id_wystepu)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_dwuosobowy_zawodnik_1
        FOREIGN KEY (id_zawodnika_1)
        REFERENCES zawodnik(id_zawodnika)
        ON DELETE RESTRICT
        ON UPDATE NO ACTION,

    CONSTRAINT fk_dwuosobowy_zawodnik_2
        FOREIGN KEY (id_zawodnika_2)
        REFERENCES zawodnik(id_zawodnika)
        ON DELETE RESTRICT
        ON UPDATE NO ACTION
) ENGINE=InnoDB;

-- ============================================================
-- SZTAFETA
-- ============================================================

CREATE TABLE sztafeta (
    id_wystepu INT PRIMARY KEY,
    id_zawodnika_m INT NOT NULL,
    id_zawodnika_k INT NOT NULL,
    id_zawodnika_d1 INT NOT NULL,
    id_zawodnika_d2 INT NOT NULL,

    CONSTRAINT chk_sztafeta_rozni_zawodnicy
        CHECK (
            id_zawodnika_m <> id_zawodnika_k
            AND id_zawodnika_m <> id_zawodnika_d1
            AND id_zawodnika_m <> id_zawodnika_d2
            AND id_zawodnika_k <> id_zawodnika_d1
            AND id_zawodnika_k <> id_zawodnika_d2
            AND id_zawodnika_d1 <> id_zawodnika_d2
        ),

    CONSTRAINT fk_sztafeta_wystep
        FOREIGN KEY (id_wystepu)
        REFERENCES wystep(id_wystepu)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_sztafeta_zawodnik_m
        FOREIGN KEY (id_zawodnika_m)
        REFERENCES zawodnik(id_zawodnika)
        ON DELETE RESTRICT
        ON UPDATE NO ACTION,

    CONSTRAINT fk_sztafeta_zawodnik_k
        FOREIGN KEY (id_zawodnika_k)
        REFERENCES zawodnik(id_zawodnika)
        ON DELETE RESTRICT
        ON UPDATE NO ACTION,

    CONSTRAINT fk_sztafeta_zawodnik_d1
        FOREIGN KEY (id_zawodnika_d1)
        REFERENCES zawodnik(id_zawodnika)
        ON DELETE RESTRICT
        ON UPDATE NO ACTION,

    CONSTRAINT fk_sztafeta_zawodnik_d2
        FOREIGN KEY (id_zawodnika_d2)
        REFERENCES zawodnik(id_zawodnika)
        ON DELETE RESTRICT
        ON UPDATE NO ACTION
) ENGINE=InnoDB;

-- ============================================================
-- TRIGGERY: ROZLACZNOSC I PELNOSC SPECJALIZACJI WYSTEPU
-- ============================================================

DELIMITER $$

CREATE TRIGGER trg_jednoosobowy_bi
BEFORE INSERT ON jednoosobowy
FOR EACH ROW
BEGIN
    IF EXISTS (SELECT 1 FROM dwuosobowy WHERE id_wystepu = NEW.id_wystepu)
       OR EXISTS (SELECT 1 FROM sztafeta WHERE id_wystepu = NEW.id_wystepu) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Wystep nalezy juz do innego podtypu - naruszenie rozlacznosci';
    END IF;
END$$

CREATE TRIGGER trg_jednoosobowy_bu
BEFORE UPDATE ON jednoosobowy
FOR EACH ROW
BEGIN
    IF NEW.id_wystepu <> OLD.id_wystepu THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Zmiana id_wystepu w podtypie jest zabroniona';
    END IF;
END$$

CREATE TRIGGER trg_jednoosobowy_bd
BEFORE DELETE ON jednoosobowy
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Nie mozna usunac podtypu bezposrednio - usun caly wystep';
END$$

CREATE TRIGGER trg_dwuosobowy_bi
BEFORE INSERT ON dwuosobowy
FOR EACH ROW
BEGIN
    IF EXISTS (SELECT 1 FROM jednoosobowy WHERE id_wystepu = NEW.id_wystepu)
       OR EXISTS (SELECT 1 FROM sztafeta WHERE id_wystepu = NEW.id_wystepu) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Wystep nalezy juz do innego podtypu - naruszenie rozlacznosci';
    END IF;
END$$

CREATE TRIGGER trg_dwuosobowy_bu
BEFORE UPDATE ON dwuosobowy
FOR EACH ROW
BEGIN
    IF NEW.id_wystepu <> OLD.id_wystepu THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Zmiana id_wystepu w podtypie jest zabroniona';
    END IF;
END$$

CREATE TRIGGER trg_dwuosobowy_bd
BEFORE DELETE ON dwuosobowy
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Nie mozna usunac podtypu bezposrednio - usun caly wystep';
END$$

CREATE TRIGGER trg_sztafeta_bi
BEFORE INSERT ON sztafeta
FOR EACH ROW
BEGIN
    IF EXISTS (SELECT 1 FROM jednoosobowy WHERE id_wystepu = NEW.id_wystepu)
       OR EXISTS (SELECT 1 FROM dwuosobowy WHERE id_wystepu = NEW.id_wystepu) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Wystep nalezy juz do innego podtypu - naruszenie rozlacznosci';
    END IF;
END$$

CREATE TRIGGER trg_sztafeta_bu
BEFORE UPDATE ON sztafeta
FOR EACH ROW
BEGIN
    IF NEW.id_wystepu <> OLD.id_wystepu THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Zmiana id_wystepu w podtypie jest zabroniona';
    END IF;
END$$

CREATE TRIGGER trg_sztafeta_bd
BEFORE DELETE ON sztafeta
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Nie mozna usunac podtypu bezposrednio - usun caly wystep';
END$$

-- ============================================================
-- TRIGGERY: NAZWY POMIAROW CZASU ZAREZERWOWANE DLA SZTAFET
-- ============================================================

CREATE TRIGGER trg_pomiar_czasu_zmiana_bi
BEFORE INSERT ON pomiar_czasu
FOR EACH ROW
BEGIN
    IF NEW.nazwa IN ('zmiana_1', 'zmiana_2')
       AND NOT EXISTS (
           SELECT 1
           FROM slizg s
           JOIN sztafeta sz ON sz.id_wystepu = s.id_wystepu
           WHERE s.id_slizgu = NEW.id_slizgu
       ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Nazwy zmiana_1/zmiana_2 sa dozwolone tylko dla slizgow sztafet';
    END IF;
END$$

CREATE TRIGGER trg_pomiar_czasu_zmiana_bu
BEFORE UPDATE ON pomiar_czasu
FOR EACH ROW
BEGIN
    IF NEW.nazwa IN ('zmiana_1', 'zmiana_2')
       AND NOT EXISTS (
           SELECT 1
           FROM slizg s
           JOIN sztafeta sz ON sz.id_wystepu = s.id_wystepu
           WHERE s.id_slizgu = NEW.id_slizgu
       ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Nazwy zmiana_1/zmiana_2 sa dozwolone tylko dla slizgow sztafet';
    END IF;
END$$

-- ============================================================
-- PROCEDURY DODAWANIA WYSTEPOW
-- ============================================================

CREATE PROCEDURE dodaj_wystep_jednoosobowy(
    IN p_reprezentowany_kraj VARCHAR(3),
    IN p_oznaczenie VARCHAR(50),
    IN p_id_wydarzenia INT,
    IN p_id_toru INT,
    IN p_id_zawodnika INT
)
BEGIN
    DECLARE v_id_wystepu INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    INSERT INTO wystep (reprezentowany_kraj, oznaczenie_podczas_zawodow, id_wydarzenia, id_toru)
    VALUES (p_reprezentowany_kraj, p_oznaczenie, p_id_wydarzenia, p_id_toru);

    SET v_id_wystepu = LAST_INSERT_ID();

    INSERT INTO jednoosobowy (id_wystepu, id_zawodnika)
    VALUES (v_id_wystepu, p_id_zawodnika);
    COMMIT;
END$$

CREATE PROCEDURE dodaj_wystep_dwuosobowy(
    IN p_reprezentowany_kraj VARCHAR(3),
    IN p_oznaczenie VARCHAR(50),
    IN p_id_wydarzenia INT,
    IN p_id_toru INT,
    IN p_id_zawodnika_1 INT,
    IN p_id_zawodnika_2 INT
)
BEGIN
    DECLARE v_id_wystepu INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    INSERT INTO wystep (reprezentowany_kraj, oznaczenie_podczas_zawodow, id_wydarzenia, id_toru)
    VALUES (p_reprezentowany_kraj, p_oznaczenie, p_id_wydarzenia, p_id_toru);

    SET v_id_wystepu = LAST_INSERT_ID();

    INSERT INTO dwuosobowy (id_wystepu, id_zawodnika_1, id_zawodnika_2)
    VALUES (v_id_wystepu, p_id_zawodnika_1, p_id_zawodnika_2);
    COMMIT;
END$$

CREATE PROCEDURE dodaj_wystep_sztafeta(
    IN p_reprezentowany_kraj VARCHAR(3),
    IN p_oznaczenie VARCHAR(50),
    IN p_id_wydarzenia INT,
    IN p_id_toru INT,
    IN p_id_zawodnika_m INT,
    IN p_id_zawodnika_k INT,
    IN p_id_zawodnika_d1 INT,
    IN p_id_zawodnika_d2 INT
)
BEGIN
    DECLARE v_id_wystepu INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    INSERT INTO wystep (reprezentowany_kraj, oznaczenie_podczas_zawodow, id_wydarzenia, id_toru)
    VALUES (p_reprezentowany_kraj, p_oznaczenie, p_id_wydarzenia, p_id_toru);

    SET v_id_wystepu = LAST_INSERT_ID();

    INSERT INTO sztafeta (id_wystepu, id_zawodnika_m, id_zawodnika_k, id_zawodnika_d1, id_zawodnika_d2)
    VALUES (v_id_wystepu, p_id_zawodnika_m, p_id_zawodnika_k, p_id_zawodnika_d1, p_id_zawodnika_d2);
    COMMIT;
END$$

-- ============================================================
-- FUNKCJA: WYNIK WYSTEPU (suma czasow ukonczonych slizgow)
-- ============================================================

CREATE FUNCTION wynik_wystepu(p_id_wystepu INT)
RETURNS INT
READS SQL DATA
BEGIN
    DECLARE v_typ VARCHAR(30);
    DECLARE v_oczekiwane INT;
    DECLARE v_liczba INT;
    DECLARE v_suma INT;

    IF EXISTS (SELECT 1 FROM sztafeta WHERE id_wystepu = p_id_wystepu) THEN
        SET v_oczekiwane = 1;
    ELSE
        SELECT wd.typ INTO v_typ
        FROM wystep w
        JOIN wydarzenie wd ON wd.id_wydarzenia = w.id_wydarzenia
        WHERE w.id_wystepu = p_id_wystepu;

        IF v_typ = 'igrzyska olimpijskie'
           AND EXISTS (SELECT 1 FROM jednoosobowy WHERE id_wystepu = p_id_wystepu) THEN
            SET v_oczekiwane = 4;
        ELSE
            SET v_oczekiwane = 2;
        END IF;
    END IF;

    SELECT COUNT(*), COALESCE(SUM(pc.czas_w_ms), 0)
    INTO v_liczba, v_suma
    FROM slizg s
    JOIN pomiar_czasu pc ON pc.id_slizgu = s.id_slizgu AND pc.nazwa = 'meta'
    WHERE s.id_wystepu = p_id_wystepu
      AND s.status_slizgu = 'wykonany';

    IF v_liczba = v_oczekiwane THEN
        RETURN v_suma;
    ELSE
        RETURN NULL;
    END IF;
END$$

DELIMITER ;

-- ============================================================
-- WIDOK: WYNIKI ZAWODOW Z MIEJSCAMI
-- ============================================================

CREATE VIEW wynik_zawodow AS
SELECT
    t.id_wydarzenia,
    t.lokalizacja,
    t.typ_zawodow,
    t.data_rozpoczecia,
    t.data_zakonczenia,
    t.kategoria,
    t.id_wystepu,
    t.reprezentowany_kraj,
    t.oznaczenie,
    t.wynik_ms,
    t.status,
    CASE WHEN t.wynik_ms IS NOT NULL THEN
        RANK() OVER (
            PARTITION BY t.id_wydarzenia, t.kategoria
            ORDER BY (t.wynik_ms IS NULL), t.wynik_ms ASC
        )
    END AS miejsce
FROM (
    SELECT
        w.id_wystepu,
        w.id_wydarzenia,
        wd.lokalizacja,
        wd.typ AS typ_zawodow,
        wd.data_rozpoczecia,
        wd.data_zakonczenia,
        w.reprezentowany_kraj,
        w.oznaczenie_podczas_zawodow AS oznaczenie,
        CASE
            WHEN j.id_wystepu IS NOT NULL THEN CONCAT('jedynki ', zj.plec)
            WHEN d.id_wystepu IS NOT NULL THEN CONCAT('dwójki ', zd.plec)
            WHEN s.id_wystepu IS NOT NULL THEN 'sztafeta'
        END AS kategoria,
        wynik_wystepu(w.id_wystepu) AS wynik_ms,
        CASE
            WHEN wynik_wystepu(w.id_wystepu) IS NOT NULL THEN NULL
            WHEN EXISTS (SELECT 1 FROM slizg sl WHERE sl.id_wystepu = w.id_wystepu AND sl.status_slizgu = 'zdyskwalifikowany') THEN 'DSQ'
            WHEN EXISTS (SELECT 1 FROM slizg sl WHERE sl.id_wystepu = w.id_wystepu AND sl.status_slizgu = 'nieukończony') THEN 'DNF'
            ELSE NULL
        END AS status
    FROM wystep w
    JOIN wydarzenie wd ON wd.id_wydarzenia = w.id_wydarzenia
    LEFT JOIN jednoosobowy j ON j.id_wystepu = w.id_wystepu
    LEFT JOIN zawodnik zj ON zj.id_zawodnika = j.id_zawodnika
    LEFT JOIN dwuosobowy d ON d.id_wystepu = w.id_wystepu
    LEFT JOIN zawodnik zd ON zd.id_zawodnika = d.id_zawodnika_1
    LEFT JOIN sztafeta s ON s.id_wystepu = w.id_wystepu
) t
WHERE t.wynik_ms IS NOT NULL OR t.status IS NOT NULL;

-- ============================================================
-- ROLA APLIKACYJNA
-- ============================================================

DROP ROLE IF EXISTS app_role;
CREATE ROLE app_role;

GRANT SELECT ON saneczkarstwo.* TO app_role;

GRANT INSERT, UPDATE, DELETE ON saneczkarstwo.tor                     TO app_role;
GRANT INSERT, UPDATE, DELETE ON saneczkarstwo.wydarzenie              TO app_role;
GRANT INSERT, UPDATE, DELETE ON saneczkarstwo.zawodnik               TO app_role;
GRANT INSERT, UPDATE, DELETE ON saneczkarstwo.trener                  TO app_role;
GRANT INSERT, UPDATE, DELETE ON saneczkarstwo.punkt_pomiaru_predkosci TO app_role;
GRANT INSERT, UPDATE, DELETE ON saneczkarstwo.slizg                   TO app_role;
GRANT INSERT, UPDATE, DELETE ON saneczkarstwo.pomiar_predkosci        TO app_role;
GRANT INSERT, UPDATE, DELETE ON saneczkarstwo.pomiar_czasu            TO app_role;
GRANT INSERT, UPDATE, DELETE ON saneczkarstwo.trener_zawodnik         TO app_role;

GRANT EXECUTE ON PROCEDURE saneczkarstwo.dodaj_wystep_jednoosobowy TO app_role;
GRANT EXECUTE ON PROCEDURE saneczkarstwo.dodaj_wystep_dwuosobowy   TO app_role;
GRANT EXECUTE ON PROCEDURE saneczkarstwo.dodaj_wystep_sztafeta     TO app_role;
GRANT EXECUTE ON FUNCTION  saneczkarstwo.wynik_wystepu             TO app_role;

-- ============================================================
-- PROCEDURA TWORZENIA UZYTKOWNIKA APLIKACYJNEGO
-- ============================================================

DELIMITER $$

CREATE PROCEDURE stworz_uzytkownika_app(
    IN p_nazwa VARCHAR(80),
    IN p_host VARCHAR(60),
    IN p_haslo VARCHAR(100)
)
BEGIN
    IF EXISTS (SELECT 1 FROM mysql.user WHERE User = p_nazwa AND Host = p_host) THEN
        SIGNAL SQLSTATE '01000'
            SET MESSAGE_TEXT = 'Uzytkownik o podanej nazwie juz istnieje - pomijam tworzenie';
    ELSE
        SET @sql_create = CONCAT('CREATE USER ', QUOTE(p_nazwa), '@', QUOTE(p_host),
                                 ' IDENTIFIED BY ', QUOTE(p_haslo));
        PREPARE stmt FROM @sql_create;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;

        SET @sql_grant = CONCAT('GRANT app_role TO ', QUOTE(p_nazwa), '@', QUOTE(p_host));
        PREPARE stmt FROM @sql_grant;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;

        SET @sql_default = CONCAT('SET DEFAULT ROLE app_role FOR ', QUOTE(p_nazwa), '@', QUOTE(p_host));
        PREPARE stmt FROM @sql_default;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END IF;
END$$

DELIMITER ;

-- ============================================================
-- UTWORZENIE UZYTKOWNIKA "user"
-- ============================================================

DROP USER IF EXISTS 'user'@'localhost';
CALL stworz_uzytkownika_app('user', 'localhost', 'Change_me123!');
