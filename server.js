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

// ===========================================================================
// CRUD - pelny dostep do zasobow (tworzenie / odczyt / modyfikacja / usuniecie)
// ===========================================================================
app.use(express.json());

// Owijka na handlery async: lapie odrzucone obietnice i mapuje je na HTTP.
const handler = (fn) => (req, res) => Promise.resolve(fn(req, res)).catch((err) => mapDbError(err, res));

// Mapowanie bledow bazy (MariaDB/MySQL) na czytelne kody i komunikaty HTTP.
function mapDbError(err, res) {
  const code = err && err.code;
  switch (code) {
    case 'ER_DUP_ENTRY':
      return res.status(409).json({ error: 'Rekord narusza unikalnosc (duplikat).', detail: err.sqlMessage });
    case 'ER_NO_REFERENCED_ROW':
    case 'ER_NO_REFERENCED_ROW_2':
      return res.status(400).json({ error: 'Odwolanie do nieistniejacego rekordu (klucz obcy).', detail: err.sqlMessage });
    case 'ER_ROW_IS_REFERENCED':
    case 'ER_ROW_IS_REFERENCED_2':
      return res.status(409).json({ error: 'Rekord jest powiazany z innymi i nie moze zostac usuniety/zmieniony.', detail: err.sqlMessage });
    case 'ER_CHECK_CONSTRAINT_VIOLATED':
    case 'ER_CONSTRAINT_FAILED':
      return res.status(400).json({ error: 'Naruszenie ograniczenia CHECK.', detail: err.sqlMessage });
    case 'ER_DATA_TOO_LONG':
    case 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD':
    case 'WARN_DATA_TRUNCATED':
    case 'ER_BAD_NULL_ERROR':
      return res.status(400).json({ error: 'Niepoprawna lub brakujaca wartosc pola.', detail: err.sqlMessage });
    default:
      // Bledy zgloszone przez triggery/procedury (SIGNAL SQLSTATE '45000').
      if (err && err.sqlState === '45000') return res.status(400).json({ error: err.sqlMessage });
      // MariaDB zglasza naruszenie CHECK jako errno 4025 (mysql2 mapuje je pod
      // mylaca nazwa) - rozpoznajemy po numerze i tresci komunikatu.
      if (err && (err.errno === 4025 || /CONSTRAINT .* failed/i.test(err.sqlMessage || ''))) {
        return res.status(400).json({ error: 'Naruszenie ograniczenia CHECK.', detail: err.sqlMessage });
      }
      console.error('DB error:', code, err && (err.sqlMessage || err.message));
      return res.status(500).json({ error: 'Blad serwera bazy danych.' });
  }
}

function parseId(v) {
  const n = parseInt(v, 10);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Wybiera i waliduje pola ciala wg specyfikacji kolumn. Rzuca blad z .http=400.
function pickBody(body, columns, { partial = false } = {}) {
  const src = body || {};
  const out = {};
  for (const col of columns) {
    if (!Object.prototype.hasOwnProperty.call(src, col.name)) {
      if (partial) continue;
      if (col.required) { const e = new Error(`Brak wymaganego pola: ${col.name}`); e.http = 400; throw e; }
      out[col.name] = null;
      continue;
    }
    let val = src[col.name];
    if (val === '' && !col.required) val = null;
    if (val === null && col.required) { const e = new Error(`Pole nie moze byc puste: ${col.name}`); e.http = 400; throw e; }
    out[col.name] = val;
  }
  if (partial && Object.keys(out).length === 0) { const e = new Error('Brak pol do aktualizacji.'); e.http = 400; throw e; }
  return out;
}

// Rejestruje komplet endpointow CRUD dla tabeli o pojedynczym kluczu INT.
function crudResource(path, { table, pk, columns, orderBy }) {
  const cols = columns.map((c) => c.name);
  const colList = cols.join(', ');
  const selectList = `${pk}, ${colList}`;

  app.get(`/api/${path}`, handler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 20));
    const offset = (page - 1) * pageSize;
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM ${table}`);
    const [data] = await pool.query(
      `SELECT ${selectList} FROM ${table} ORDER BY ${orderBy || pk} LIMIT ${pageSize} OFFSET ${offset}`);
    res.json({ data, page, pageSize, total, totalPages: Math.ceil(total / pageSize) || 1 });
  }));

  app.get(`/api/${path}/:id`, handler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Niepoprawny identyfikator.' });
    const [rows] = await pool.query(`SELECT ${selectList} FROM ${table} WHERE ${pk} = ?`, [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Nie znaleziono.' });
    res.json(rows[0]);
  }));

  app.post(`/api/${path}`, handler(async (req, res) => {
    let values;
    try { values = pickBody(req.body, columns); } catch (e) { return res.status(e.http || 400).json({ error: e.message }); }
    const [result] = await pool.query(
      `INSERT INTO ${table} (${colList}) VALUES (${cols.map(() => '?').join(', ')})`, cols.map((c) => values[c]));
    const [rows] = await pool.query(`SELECT ${selectList} FROM ${table} WHERE ${pk} = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  }));

  app.put(`/api/${path}/:id`, handler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Niepoprawny identyfikator.' });
    let values;
    try { values = pickBody(req.body, columns, { partial: true }); } catch (e) { return res.status(e.http || 400).json({ error: e.message }); }
    const keys = Object.keys(values);
    const [result] = await pool.query(
      `UPDATE ${table} SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE ${pk} = ?`, [...keys.map((k) => values[k]), id]);
    if (result.affectedRows === 0) {
      const [exists] = await pool.query(`SELECT 1 FROM ${table} WHERE ${pk} = ?`, [id]);
      if (exists.length === 0) return res.status(404).json({ error: 'Nie znaleziono.' });
    }
    const [rows] = await pool.query(`SELECT ${selectList} FROM ${table} WHERE ${pk} = ?`, [id]);
    res.json(rows[0]);
  }));

  app.delete(`/api/${path}/:id`, handler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Niepoprawny identyfikator.' });
    const [result] = await pool.query(`DELETE FROM ${table} WHERE ${pk} = ?`, [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Nie znaleziono.' });
    res.status(204).end();
  }));
}

// --- Zasoby o pojedynczym kluczu glownym ---
crudResource('tory', { table: 'tor', pk: 'id_toru', orderBy: 'kraj, miasto', columns: [
  { name: 'kraj', required: true }, { name: 'miasto', required: true },
  { name: 'ulica' }, { name: 'numer' },
  { name: 'dlugosc', required: true }, { name: 'typ_toru', required: true },
] });

crudResource('wydarzenia', { table: 'wydarzenie', pk: 'id_wydarzenia', orderBy: 'data_rozpoczecia DESC', columns: [
  { name: 'data_rozpoczecia', required: true }, { name: 'data_zakonczenia', required: true },
  { name: 'lokalizacja', required: true }, { name: 'typ', required: true },
] });

crudResource('zawodnicy', { table: 'zawodnik', pk: 'id_zawodnika', orderBy: 'nazwisko, imie', columns: [
  { name: 'imie', required: true }, { name: 'nazwisko', required: true },
  { name: 'data_urodzenia', required: true }, { name: 'plec', required: true }, { name: 'narodowosc', required: true },
] });

crudResource('trenerzy', { table: 'trener', pk: 'id_trenera', orderBy: 'nazwisko, imie', columns: [
  { name: 'imie', required: true }, { name: 'nazwisko', required: true }, { name: 'narodowosc', required: true },
] });

crudResource('punkty-pomiaru', { table: 'punkt_pomiaru_predkosci', pk: 'id_punktu', orderBy: 'id_punktu', columns: [
  { name: 'nazwa', required: true }, { name: 'id_toru', required: true },
] });

// '/api/slizgi/top' jest zdefiniowany wczesniej, wiec ':id' go nie przyslania.
crudResource('slizgi', { table: 'slizg', pk: 'id_slizgu', orderBy: 'id_slizgu', columns: [
  { name: 'srednia_predkosc', required: true }, { name: 'status_slizgu', required: true }, { name: 'id_wystepu', required: true },
] });

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`Serwer dziala: http://localhost:${PORT}`));
