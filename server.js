/* Saneczkarstwo - aplikacja (API + frontend): Mateusz Piszczatowski.
 * Baza danych (schema.sql, seed.sql) to projekt zespolowy:
 *   Norbert Karus, Krystian Moskal, Emil Pietkiewicz, Mateusz Piszczatowski, Jan Sanojca. */

const path = require('path');
const express = require('express');
const mysql = require('mysql2/promise');
require('dotenv').config();

// Pula polaczen do bazy (konto aplikacyjne z .env)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'saneczkarstwo',
  waitForConnections: true,
  connectionLimit: 5,
  dateStrings: true,
});

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

// GET /api/zawody - lista zawodow z paginacja i filtrami
app.get('/api/zawody', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 8));
    const offset = (page - 1) * pageSize;

    const search = (req.query.search || '').trim();
    const typ = (req.query.typ || '').trim();
    const dataOd = (req.query.dataOd || '').trim();
    const dataDo = (req.query.dataDo || '').trim();

    // warunki budowane z parametrami
    const warunki = [];
    const params = [];
    if (search) { warunki.push("CONCAT(lokalizacja, ' ', typ) LIKE ?"); params.push('%' + search + '%'); }
    if (typ) { warunki.push('typ = ?'); params.push(typ); }
    if (dataOd) { warunki.push('data_rozpoczecia >= ?'); params.push(dataOd); }
    if (dataDo) { warunki.push('data_rozpoczecia <= ?'); params.push(dataDo); }
    const whereSql = warunki.length ? 'WHERE ' + warunki.join(' AND ') : '';

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM wydarzenie ${whereSql}`, params);

    // LIMIT/OFFSET to zwalidowane liczby calkowite, więc mogą być wklejone poza params
    const [data] = await pool.query(
      `SELECT id_wydarzenia, data_rozpoczecia, data_zakonczenia, lokalizacja, typ
       FROM wydarzenie
       ${whereSql}
       ORDER BY data_rozpoczecia DESC
       LIMIT ${pageSize} OFFSET ${offset}`, params);

    res.json({ data, page, pageSize, total, totalPages: Math.ceil(total / pageSize) || 1 });
  } catch (err) {
    console.error('GET /api/zawody:', err.message);
    res.status(500).json({ error: 'Blad serwera przy pobieraniu listy zawodow' });
  }
});

// GET /api/zawody/:id/wyniki - dane zawodow + wyniki z widoku wynik_zawodow
app.get('/api/zawody/:id/wyniki', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Niepoprawny identyfikator zawodow' });
    }

    const [zawody] = await pool.query(
      `SELECT id_wydarzenia, data_rozpoczecia, data_zakonczenia, lokalizacja, typ
       FROM wydarzenie WHERE id_wydarzenia = ?`, [id]);
    if (zawody.length === 0) {
      return res.status(404).json({ error: 'Nie znaleziono zawodow o podanym ID' });
    }

    const [wyniki] = await pool.query(
      `SELECT kategoria, reprezentowany_kraj, oznaczenie, wynik_ms, status, miejsce
       FROM wynik_zawodow
       WHERE id_wydarzenia = ?
       ORDER BY kategoria, (miejsce IS NULL), miejsce, oznaczenie`, [id]);

    res.json({ zawody: zawody[0], wyniki });
  } catch (err) {
    console.error('GET /api/zawody/:id/wyniki:', err.message);
    res.status(500).json({ error: 'Blad serwera przy pobieraniu wynikow' });
  }
});

// GET /api/statystyki/kraje - ranking panstw wg medali z widoku wynik_zawodow.
// Klasyfikacja: najpierw zlote (1. miejsce), potem srebrne, brazowe, a na koniec
// najlepszy czas. Filtry: typ zawodow, kategoria, zakres dat. Paginacja.
app.get('/api/statystyki/kraje', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 10));
    const offset = (page - 1) * pageSize;

    const filtry = ['wynik_ms IS NOT NULL'];
    const params = [];
    const dodajFiltr = (warunek, wartosc) => { if (wartosc) { filtry.push(warunek); params.push(wartosc); } };
    dodajFiltr('typ_zawodow = ?', (req.query.typ || '').trim());
    dodajFiltr('kategoria = ?', (req.query.kategoria || '').trim());
    dodajFiltr('data_rozpoczecia >= ?', (req.query.dataOd || '').trim());
    dodajFiltr('data_rozpoczecia <= ?', (req.query.dataDo || '').trim());
    const whereSql = 'WHERE ' + filtry.join(' AND ');

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(DISTINCT reprezentowany_kraj) AS total FROM wynik_zawodow ${whereSql}`, params);

    const [data] = await pool.query(
      `SELECT reprezentowany_kraj            AS kraj,
              COUNT(*)                       AS starty,
              SUM(miejsce = 1)               AS zlote,
              SUM(miejsce = 2)               AS srebrne,
              SUM(miejsce = 3)               AS brazowe,
              SUM(miejsce BETWEEN 1 AND 3)   AS podia,
              MIN(wynik_ms)                  AS najlepszy_ms
       FROM wynik_zawodow
       ${whereSql}
       GROUP BY reprezentowany_kraj
       ORDER BY zlote DESC, srebrne DESC, brazowe DESC, najlepszy_ms ASC, kraj
       LIMIT ${pageSize} OFFSET ${offset}`, params);

    res.json({ data, page, pageSize, total, totalPages: Math.ceil(total / pageSize) || 1 });
  } catch (err) {
    console.error('GET /api/statystyki/kraje:', err.message);
    res.status(500).json({ error: 'Blad serwera przy pobieraniu statystyk krajow' });
  }
});

// GET /api/slizgi/top - najszybsze slizgi ze szczegolami (zawodnicy, tor, zawody).
// Filtry: kraj, typ zawodow, id wydarzenia, min. predkosc oraz status. Status
// domyslnie 'wykonany'; podanie status=wszystkie (lub pustego) znosi ten filtr.
app.get('/api/slizgi/top', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 10));
    const offset = (page - 1) * pageSize;

    const warunki = [];
    const params = [];

    const statusRaw = req.query.status === undefined ? 'wykonany' : String(req.query.status).trim();
    const wszystkieStatusy = ['', '*', 'wszystkie', 'all'].includes(statusRaw.toLowerCase());
    if (!wszystkieStatusy) { warunki.push('s.status_slizgu = ?'); params.push(statusRaw); }

    const kraj = (req.query.kraj || '').trim();
    if (kraj) { warunki.push('w.reprezentowany_kraj = ?'); params.push(kraj); }
    const typ = (req.query.typ || '').trim();
    if (typ) { warunki.push('wd.typ = ?'); params.push(typ); }
    const idWydarzenia = parseInt(req.query.idWydarzenia, 10);
    if (Number.isInteger(idWydarzenia) && idWydarzenia > 0) { warunki.push('wd.id_wydarzenia = ?'); params.push(idWydarzenia); }
    const minPredkosc = parseFloat(req.query.minPredkosc);
    if (Number.isFinite(minPredkosc) && minPredkosc > 0) { warunki.push('s.srednia_predkosc >= ?'); params.push(minPredkosc); }

    const whereSql = warunki.length ? 'WHERE ' + warunki.join(' AND ') : '';

    // Wspolny zestaw JOIN-ow do tabeli slizgow (wystep -> wydarzenie/tor + podtypy).
    const fromJoins = `
      FROM slizg s
      JOIN wystep w ON w.id_wystepu = s.id_wystepu
      JOIN wydarzenie wd ON wd.id_wydarzenia = w.id_wydarzenia
      JOIN tor tr ON tr.id_toru = w.id_toru
      LEFT JOIN jednoosobowy j ON j.id_wystepu = w.id_wystepu
      LEFT JOIN zawodnik zj ON zj.id_zawodnika = j.id_zawodnika
      LEFT JOIN dwuosobowy d ON d.id_wystepu = w.id_wystepu
      LEFT JOIN zawodnik zd1 ON zd1.id_zawodnika = d.id_zawodnika_1
      LEFT JOIN zawodnik zd2 ON zd2.id_zawodnika = d.id_zawodnika_2
      LEFT JOIN sztafeta sz ON sz.id_wystepu = w.id_wystepu
      LEFT JOIN zawodnik zm ON zm.id_zawodnika = sz.id_zawodnika_m
      LEFT JOIN zawodnik zk ON zk.id_zawodnika = sz.id_zawodnika_k
      LEFT JOIN zawodnik zsd1 ON zsd1.id_zawodnika = sz.id_zawodnika_d1
      LEFT JOIN zawodnik zsd2 ON zsd2.id_zawodnika = sz.id_zawodnika_d2`;

    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total ${fromJoins} ${whereSql}`, params);

    const [data] = await pool.query(
      `SELECT s.id_slizgu, s.srednia_predkosc, s.status_slizgu,
              wd.id_wydarzenia, wd.lokalizacja, wd.typ AS typ_zawodow,
              tr.miasto AS tor_miasto, tr.kraj AS tor_kraj,
              w.reprezentowany_kraj, w.oznaczenie_podczas_zawodow AS oznaczenie,
              CASE
                WHEN j.id_wystepu IS NOT NULL THEN CONCAT('jedynki ', zj.plec)
                WHEN d.id_wystepu IS NOT NULL THEN CONCAT('dwójki ', zd1.plec)
                WHEN sz.id_wystepu IS NOT NULL THEN 'sztafeta'
              END AS kategoria,
              CASE
                WHEN j.id_wystepu IS NOT NULL THEN CONCAT(zj.imie, ' ', zj.nazwisko)
                WHEN d.id_wystepu IS NOT NULL THEN CONCAT(zd1.imie, ' ', zd1.nazwisko, ' / ', zd2.imie, ' ', zd2.nazwisko)
                WHEN sz.id_wystepu IS NOT NULL THEN CONCAT(zm.imie, ' ', zm.nazwisko, ' + ', zk.imie, ' ', zk.nazwisko, ' / ', zsd1.imie, ' ', zsd1.nazwisko, ' + ', zsd2.imie, ' ', zsd2.nazwisko)
              END AS zawodnicy
       ${fromJoins}
       ${whereSql}
       ORDER BY s.srednia_predkosc DESC, wd.data_rozpoczecia DESC
       LIMIT ${pageSize} OFFSET ${offset}`, params);

    res.json({ data, page, pageSize, total, totalPages: Math.ceil(total / pageSize) || 1 });
  } catch (err) {
    console.error('GET /api/slizgi/top:', err.message);
    res.status(500).json({ error: 'Blad serwera przy pobieraniu najszybszych slizgow' });
  }
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`Serwer dziala: http://localhost:${PORT}`));
