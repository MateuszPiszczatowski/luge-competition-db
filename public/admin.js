/* Panel administracyjny (CRUD) - dodany ponad widokiem raportowym.
 * Sterowany danymi: kazdy zasob opisany jest specyfikacja (pola formularza,
 * klucz, budowa sciezki), a tabela renderuje kolumny zwracane przez API. */

// ---- klient API ----
async function api(method, url, body) {
  const opt = { method, headers: {} };
  if (body !== undefined) {
    opt.headers['Content-Type'] = 'application/json';
    opt.body = JSON.stringify(body);
  }
  const r = await fetch(url, opt);
  if (r.status === 204) return { ok: true, status: 204, data: null };
  const data = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data };
}

// ---- specyfikacje zasobow ----
// keyFields: pola tworzace klucz glowny (do zbudowania sciezki rekordu).
// formFields: pola edytowalne w formularzu tworzenia.
// editable: czy istnieje PUT (modyfikacja).
const TYPY_ZAWODOW = ['puchar świata', 'mistrzostwa świata', 'mistrzostwa Europy', 'igrzyska olimpijskie'];
const NAZWY_CZASU = ['start', 'międzyczas_1', 'międzyczas_2', 'międzyczas_3', 'międzyczas_4', 'zmiana_1', 'zmiana_2', 'meta'];
const STATUSY_SLIZGU = ['planowany', 'wykonany', 'anulowany', 'zdyskwalifikowany', 'nieukończony'];

const ADMIN = {
  tory: {
    label: 'Tory', list: '/api/tory', create: '/api/tory', keyFields: ['id_toru'],
    rowPath: (r) => `/api/tory/${r.id_toru}`,
    formFields: [
      { name: 'kraj', label: 'Kraj', required: true },
      { name: 'miasto', label: 'Miasto', required: true },
      { name: 'ulica', label: 'Ulica' },
      { name: 'numer', label: 'Numer' },
      { name: 'dlugosc', label: 'Długość (m)', type: 'number', step: '0.01', required: true },
      { name: 'typ_toru', label: 'Typ toru', type: 'select', options: ['sztuczny', 'naturalny'], required: true },
    ],
  },
  wydarzenia: {
    label: 'Wydarzenia', list: '/api/wydarzenia', create: '/api/wydarzenia', keyFields: ['id_wydarzenia'],
    rowPath: (r) => `/api/wydarzenia/${r.id_wydarzenia}`,
    formFields: [
      { name: 'data_rozpoczecia', label: 'Data rozpoczęcia', type: 'date', required: true },
      { name: 'data_zakonczenia', label: 'Data zakończenia', type: 'date', required: true },
      { name: 'lokalizacja', label: 'Lokalizacja', required: true },
      { name: 'typ', label: 'Typ zawodów', type: 'select', options: TYPY_ZAWODOW, required: true },
    ],
  },
  zawodnicy: {
    label: 'Zawodnicy', list: '/api/zawodnicy', create: '/api/zawodnicy', keyFields: ['id_zawodnika'],
    rowPath: (r) => `/api/zawodnicy/${r.id_zawodnika}`,
    formFields: [
      { name: 'imie', label: 'Imię', required: true },
      { name: 'nazwisko', label: 'Nazwisko', required: true },
      { name: 'data_urodzenia', label: 'Data urodzenia', type: 'date', required: true },
      { name: 'plec', label: 'Płeć', type: 'select', options: ['kobieta', 'mężczyzna'], required: true },
      { name: 'narodowosc', label: 'Narodowość', required: true },
    ],
  },
  trenerzy: {
    label: 'Trenerzy', list: '/api/trenerzy', create: '/api/trenerzy', keyFields: ['id_trenera'],
    rowPath: (r) => `/api/trenerzy/${r.id_trenera}`,
    formFields: [
      { name: 'imie', label: 'Imię', required: true },
      { name: 'nazwisko', label: 'Nazwisko', required: true },
      { name: 'narodowosc', label: 'Narodowość', required: true },
    ],
  },
  'punkty-pomiaru': {
    label: 'Punkty pomiaru prędkości', list: '/api/punkty-pomiaru', create: '/api/punkty-pomiaru', keyFields: ['id_punktu'],
    rowPath: (r) => `/api/punkty-pomiaru/${r.id_punktu}`,
    formFields: [
      { name: 'nazwa', label: 'Nazwa', required: true },
      { name: 'id_toru', label: 'ID toru', type: 'number', required: true },
    ],
  },
  slizgi: {
    label: 'Ślizgi', list: '/api/slizgi', create: '/api/slizgi', keyFields: ['id_slizgu'],
    rowPath: (r) => `/api/slizgi/${r.id_slizgu}`,
    formFields: [
      { name: 'srednia_predkosc', label: 'Średnia prędkość (km/h)', type: 'number', step: '0.01', required: true },
      { name: 'status_slizgu', label: 'Status', type: 'select', options: STATUSY_SLIZGU, required: true },
      { name: 'id_wystepu', label: 'ID występu', type: 'number', required: true },
    ],
  },
  wystepy: {
    label: 'Występy', list: '/api/wystepy', create: '/api/wystepy', keyFields: ['id_wystepu'],
    rowPath: (r) => `/api/wystepy/${r.id_wystepu}`,
    // tworzenie idzie przez procedure wg pola 'typ'; edycja zmienia tylko pola bazowe.
    formFields: [
      { name: 'typ', label: 'Typ', type: 'select', options: ['jednoosobowy', 'dwuosobowy', 'sztafeta'], required: true, createOnly: true },
      { name: 'reprezentowany_kraj', label: 'Kraj (np. GER)', required: true },
      { name: 'oznaczenie_podczas_zawodow', label: 'Oznaczenie', required: true },
      { name: 'id_wydarzenia', label: 'ID wydarzenia', type: 'number', required: true },
      { name: 'id_toru', label: 'ID toru', type: 'number', required: true },
      { name: 'id_zawodnika', label: 'Zawodnik (jednoosobowy)', type: 'number', createOnly: true },
      { name: 'id_zawodnika_1', label: 'Zawodnik 1 (dwuosobowy)', type: 'number', createOnly: true },
      { name: 'id_zawodnika_2', label: 'Zawodnik 2 (dwuosobowy)', type: 'number', createOnly: true },
      { name: 'id_zawodnika_m', label: 'Mężczyzna (sztafeta)', type: 'number', createOnly: true },
      { name: 'id_zawodnika_k', label: 'Kobieta (sztafeta)', type: 'number', createOnly: true },
      { name: 'id_zawodnika_d1', label: 'Dwójka 1 (sztafeta)', type: 'number', createOnly: true },
      { name: 'id_zawodnika_d2', label: 'Dwójka 2 (sztafeta)', type: 'number', createOnly: true },
    ],
  },
  'pomiary-predkosci': {
    label: 'Pomiary prędkości', list: '/api/pomiary-predkosci', create: '/api/pomiary-predkosci',
    keyFields: ['id_slizgu', 'id_punktu'],
    rowPath: (r) => `/api/pomiary-predkosci/${r.id_slizgu}/${r.id_punktu}`,
    formFields: [
      { name: 'id_slizgu', label: 'ID ślizgu', type: 'number', required: true, keyOnCreate: true },
      { name: 'id_punktu', label: 'ID punktu', type: 'number', required: true, keyOnCreate: true },
      { name: 'pomiar', label: 'Pomiar (km/h)', type: 'number', step: '0.01', required: true },
    ],
  },
  'pomiary-czasu': {
    label: 'Pomiary czasu', list: '/api/pomiary-czasu', create: '/api/pomiary-czasu',
    keyFields: ['id_slizgu', 'nazwa'],
    rowPath: (r) => `/api/pomiary-czasu/${r.id_slizgu}/${encodeURIComponent(r.nazwa)}`,
    formFields: [
      { name: 'id_slizgu', label: 'ID ślizgu', type: 'number', required: true, keyOnCreate: true },
      { name: 'nazwa', label: 'Pomiar', type: 'select', options: NAZWY_CZASU, required: true, keyOnCreate: true },
      { name: 'czas_w_ms', label: 'Czas (ms)', type: 'number', required: true },
    ],
  },
  'trener-zawodnik': {
    label: 'Przypisania trener–zawodnik', list: '/api/trener-zawodnik', create: '/api/trener-zawodnik',
    keyFields: ['id_trenera', 'id_zawodnika'], editable: false,
    rowPath: (r) => `/api/trener-zawodnik/${r.id_trenera}/${r.id_zawodnika}`,
    formFields: [
      { name: 'id_trenera', label: 'ID trenera', type: 'number', required: true },
      { name: 'id_zawodnika', label: 'ID zawodnika', type: 'number', required: true },
    ],
  },
};

// ---- elementy DOM ----
const adminSelect = document.getElementById('a-zasob');
const adminForm = document.getElementById('a-form');
const adminTabela = document.getElementById('a-tabela');
const adminKomunikat = document.getElementById('a-komunikat');
const adminTytul = document.getElementById('a-tytul');
let aktualnyZasob = null;
let edytowanyRekord = null; // null = tryb tworzenia

function komunikat(text, typ) {
  adminKomunikat.className = 'a-komunikat ' + (typ || '');
  adminKomunikat.textContent = text || '';
}

// Wypelnia selektor zasobow.
function initAdmin() {
  adminSelect.innerHTML = Object.entries(ADMIN)
    .map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('');
  adminSelect.addEventListener('change', () => wybierzZasob(adminSelect.value));
  wybierzZasob(adminSelect.value);
}

function wybierzZasob(klucz) {
  aktualnyZasob = klucz;
  edytowanyRekord = null;
  adminTytul.textContent = ADMIN[klucz].label;
  komunikat('');
  renderForm();
  odswiezTabele();
}

// Buduje formularz tworzenia/edycji wg specyfikacji.
function renderForm() {
  const spec = ADMIN[aktualnyZasob];
  const edytuje = edytowanyRekord !== null;
  const pola = spec.formFields.filter((f) => !(edytuje && f.createOnly));
  adminForm.innerHTML = pola.map((f) => poleHtml(f, edytuje)).join('') + `
    <div class="a-akcje">
      <button type="submit">${edytuje ? 'Zapisz zmiany' : 'Dodaj'}</button>
      ${edytuje ? '<button type="button" id="a-anuluj">Anuluj</button>' : ''}
    </div>`;
  if (edytuje) {
    for (const f of pola) {
      const el = adminForm.elements[f.name];
      if (!el) continue;
      if (edytowanyRekord[f.name] != null) el.value = edytowanyRekord[f.name];
      if (f.keyOnCreate) el.disabled = true; // czesc klucza - nie zmieniamy
    }
    const anuluj = document.getElementById('a-anuluj');
    if (anuluj) anuluj.addEventListener('click', () => { edytowanyRekord = null; renderForm(); komunikat(''); });
  }
}

function poleHtml(f, edytuje) {
  const req = f.required && !edytuje ? 'required' : '';
  if (f.type === 'select') {
    const opts = f.options.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('');
    return `<label>${esc(f.label)}<select name="${f.name}" ${req}><option value="">— wybierz —</option>${opts}</select></label>`;
  }
  const step = f.step ? `step="${f.step}"` : '';
  return `<label>${esc(f.label)}<input name="${f.name}" type="${f.type || 'text'}" ${step} ${req}></label>`;
}

// Zbiera wartosci z formularza (pomija puste).
function zbierzForm() {
  const spec = ADMIN[aktualnyZasob];
  const out = {};
  for (const f of spec.formFields) {
    const el = adminForm.elements[f.name];
    if (!el || el.disabled) continue;
    const v = el.value;
    if (v !== '' && v != null) out[f.name] = v;
  }
  return out;
}

adminForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const spec = ADMIN[aktualnyZasob];
  const body = zbierzForm();
  komunikat('Przetwarzanie...');
  try {
    let res;
    if (edytowanyRekord) {
      res = await api('PUT', spec.rowPath(edytowanyRekord), body);
    } else {
      res = await api('POST', spec.create, body);
    }
    if (!res.ok) throw new Error((res.data && res.data.error) || `Błąd (HTTP ${res.status})`);
    komunikat(edytowanyRekord ? 'Zapisano zmiany.' : 'Dodano rekord.', 'ok');
    edytowanyRekord = null;
    renderForm();
    odswiezTabele();
  } catch (err) {
    komunikat(err.message, 'blad');
  }
});

async function odswiezTabele() {
  const spec = ADMIN[aktualnyZasob];
  adminTabela.innerHTML = '<p class="info">Ładowanie...</p>';
  try {
    const res = await api('GET', spec.list + '?pageSize=100');
    if (!res.ok) throw new Error((res.data && res.data.error) || 'Błąd pobierania');
    const rows = Array.isArray(res.data) ? res.data : res.data.data;
    renderTabela(rows);
  } catch (err) {
    adminTabela.innerHTML = `<p class="blad">${esc(err.message)}</p>`;
  }
}

function renderTabela(rows) {
  const spec = ADMIN[aktualnyZasob];
  if (!rows || rows.length === 0) { adminTabela.innerHTML = '<p class="info">Brak rekordów.</p>'; return; }
  const kolumny = Object.keys(rows[0]);
  const edytowalny = spec.editable !== false;
  let html = '<table class="a-tab"><thead><tr>' +
    kolumny.map((k) => `<th>${esc(k)}</th>`).join('') + '<th>Akcje</th></tr></thead><tbody>';
  rows.forEach((row, i) => {
    html += '<tr>' + kolumny.map((k) => `<td>${esc(row[k] ?? '—')}</td>`).join('') +
      `<td class="a-row-akcje">${edytowalny ? `<button data-edit="${i}">Edytuj</button>` : ''}` +
      `<button data-del="${i}" class="a-del">Usuń</button></td></tr>`;
  });
  html += '</tbody></table>';
  adminTabela.innerHTML = html;

  adminTabela.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => { edytowanyRekord = rows[+b.dataset.edit]; renderForm(); komunikat('Edytujesz wybrany rekord.'); window.scrollTo(0, 0); }));
  adminTabela.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => usun(rows[+b.dataset.del])));
}

async function usun(row) {
  const spec = ADMIN[aktualnyZasob];
  if (!confirm('Na pewno usunąć ten rekord?')) return;
  komunikat('Usuwanie...');
  try {
    const res = await api('DELETE', spec.rowPath(row));
    if (!res.ok) throw new Error((res.data && res.data.error) || `Błąd (HTTP ${res.status})`);
    komunikat('Usunięto rekord.', 'ok');
    if (edytowanyRekord) { edytowanyRekord = null; renderForm(); }
    odswiezTabele();
  } catch (err) {
    komunikat(err.message, 'blad');
  }
}

// ---- wpiecie w nawigacje ----
const widokAdmin = document.getElementById('widok-admin');
const btnAdmin = document.getElementById('btn-admin');
let adminZainicjowany = false;
btnAdmin.addEventListener('click', () => {
  widokAdmin.classList.remove('hidden');
  widokLista.classList.add('hidden');
  widokDane.classList.add('hidden');
  document.getElementById('widok-stat').classList.add('hidden');
  btnAdmin.classList.add('active');
  btnLista.classList.remove('active');
  btnDane.classList.remove('active');
  document.getElementById('btn-stat').classList.remove('active');
  if (!adminZainicjowany) { initAdmin(); adminZainicjowany = true; }
});
// Powrot do widokow raportowych chowa panel admina.
btnLista.addEventListener('click', () => { widokAdmin.classList.add('hidden'); btnAdmin.classList.remove('active'); });
btnDane.addEventListener('click', () => { widokAdmin.classList.add('hidden'); btnAdmin.classList.remove('active'); });
