/* Saneczkarstwo - aplikacja (front): Mateusz Piszczatowski.
 * Baza danych to projekt zespolowy (patrz schema.sql / README). */

// ---- przelaczanie widokow (bez routingu, bez historii) ----
const widokLista = document.getElementById('widok-lista');
const widokDane = document.getElementById('widok-dane');
const widokStat = document.getElementById('widok-stat');
const btnLista = document.getElementById('btn-lista');
const btnDane = document.getElementById('btn-dane');
const btnStat = document.getElementById('btn-stat');

function pokazLista() {
  widokLista.classList.remove('hidden');
  widokDane.classList.add('hidden');
  widokStat.classList.add('hidden');
  btnLista.classList.add('active');
  btnDane.classList.remove('active');
  btnStat.classList.remove('active');
}
function pokazDane() {
  widokDane.classList.remove('hidden');
  widokLista.classList.add('hidden');
  widokStat.classList.add('hidden');
  btnDane.classList.add('active');
  btnLista.classList.remove('active');
  btnStat.classList.remove('active');
}
function pokazStat() {
  widokStat.classList.remove('hidden');
  widokLista.classList.add('hidden');
  widokDane.classList.add('hidden');
  document.getElementById('widok-admin').classList.add('hidden');
  btnStat.classList.add('active');
  btnLista.classList.remove('active');
  btnDane.classList.remove('active');
  document.getElementById('btn-admin').classList.remove('active');
  if (!statZaladowane) { zaladujStatystyki(); statZaladowane = true; }
}
btnLista.addEventListener('click', pokazLista);
btnDane.addEventListener('click', pokazDane);
btnStat.addEventListener('click', pokazStat);

// ---- pomocnicze ----
function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
function formatCzas(ms) {
  if (ms === null || ms === undefined) return '—';
  const msek = ms % 1000;
  const sek = Math.floor(ms / 1000) % 60;
  const min = Math.floor(ms / 60000);
  return `${min}:${String(sek).padStart(2, '0')}.${String(msek).padStart(3, '0')}`;
}
function esc(v) {
  return String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// ---- LISTA ZAWODOW ----
const fSearch = document.getElementById('f-search');
const fTyp = document.getElementById('f-typ');
const fOd = document.getElementById('f-od');
const fDo = document.getElementById('f-do');
const listaEl = document.getElementById('lista');
const paginacjaEl = document.getElementById('paginacja');
let strona = 1;
const ROZMIAR = 8;

async function pobierzZawody() {
  const params = new URLSearchParams();
  if (fSearch.value.trim()) params.set('search', fSearch.value.trim());
  if (fTyp.value) params.set('typ', fTyp.value);
  if (fOd.value) params.set('dataOd', fOd.value);
  if (fDo.value) params.set('dataDo', fDo.value);
  params.set('page', strona);
  params.set('pageSize', ROZMIAR);

  listaEl.innerHTML = '<p class="info">Ladowanie...</p>';
  try {
    const r = await fetch('/api/zawody?' + params.toString());
    const json = await r.json();
    if (!r.ok) throw new Error(json.error || 'Blad pobierania');
    renderLista(json);
  } catch (e) {
    listaEl.innerHTML = `<p class="blad">${esc(e.message)}</p>`;
    paginacjaEl.innerHTML = '';
  }
}

function renderLista(json) {
  if (json.data.length === 0) {
    listaEl.innerHTML = '<p class="info">Brak zawodow spelniajacych kryteria.</p>';
    paginacjaEl.innerHTML = '';
    return;
  }
  listaEl.innerHTML = json.data.map(z => `
    <div class="karta">
      <button class="id-link" data-id="${z.id_wydarzenia}">#${z.id_wydarzenia}</button>
      <div class="karta-tresc">
        <strong>${esc(z.lokalizacja)}</strong>
        <span class="typ">${esc(z.typ)}</span>
        <span class="daty">${esc(z.data_rozpoczecia)} - ${esc(z.data_zakonczenia)}</span>
      </div>
    </div>`).join('');

  listaEl.querySelectorAll('.id-link').forEach(b =>
    b.addEventListener('click', () => wczytajWyniki(b.dataset.id)));

  const { page, totalPages, total } = json;
  paginacjaEl.innerHTML = `
    <button id="prev" ${page <= 1 ? 'disabled' : ''}>&lsaquo; Poprzednia</button>
    <span>Strona ${page} z ${totalPages} (${total} zawodow)</span>
    <button id="next" ${page >= totalPages ? 'disabled' : ''}>Nastepna &rsaquo;</button>`;
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  if (prev) prev.addEventListener('click', () => { strona--; pobierzZawody(); });
  if (next) next.addEventListener('click', () => { strona++; pobierzZawody(); });
}

// debounce na wpisywaniu w szukajke; zmiana dat odswieza od razu
const odswiezOdFiltra = debounce(() => { strona = 1; pobierzZawody(); }, 350);
fSearch.addEventListener('input', odswiezOdFiltra);
fTyp.addEventListener('change', () => { strona = 1; pobierzZawody(); });
fOd.addEventListener('change', () => { strona = 1; pobierzZawody(); });
fDo.addEventListener('change', () => { strona = 1; pobierzZawody(); });

// ---- DANE ZAWODOW ----
const dId = document.getElementById('d-id');
const btnLoad = document.getElementById('btn-load');
const szczegolyEl = document.getElementById('szczegoly');
const wynikiEl = document.getElementById('wyniki');

btnLoad.addEventListener('click', () => wczytajWyniki(dId.value));
dId.addEventListener('keydown', e => { if (e.key === 'Enter') wczytajWyniki(dId.value); });

async function wczytajWyniki(id) {
  id = parseInt(id, 10);
  if (!id || id <= 0) {
    pokazDane();
    szczegolyEl.innerHTML = '<p class="blad">Podaj poprawne ID.</p>';
    wynikiEl.innerHTML = '';
    return;
  }
  pokazDane();
  dId.value = id;
  szczegolyEl.innerHTML = '<p class="info">Ladowanie...</p>';
  wynikiEl.innerHTML = '';
  try {
    const r = await fetch('/api/zawody/' + id + '/wyniki');
    const json = await r.json();
    if (!r.ok) throw new Error(json.error || 'Blad pobierania');
    renderSzczegoly(json.zawody);
    renderWyniki(json.wyniki);
  } catch (e) {
    szczegolyEl.innerHTML = `<p class="blad">${esc(e.message)}</p>`;
  }
}

function renderSzczegoly(z) {
  szczegolyEl.innerHTML = `
    <div class="naglowek-zawodow">
      <h2>#${z.id_wydarzenia} &middot; ${esc(z.lokalizacja)}</h2>
      <p><span class="typ">${esc(z.typ)}</span> &middot; ${esc(z.data_rozpoczecia)} - ${esc(z.data_zakonczenia)}</p>
    </div>`;
}

function renderWyniki(wyniki) {
  if (!wyniki.length) {
    wynikiEl.innerHTML = '<p class="info">Brak wynikow dla tych zawodow.</p>';
    return;
  }
  let html = '';
  let aktualnaKat = null;
  for (const w of wyniki) {
    if (w.kategoria !== aktualnaKat) {
      if (aktualnaKat !== null) html += '</tbody></table>';
      aktualnaKat = w.kategoria;
      html += `<h3>${esc(w.kategoria)}</h3>
        <table class="wyniki-tab"><thead><tr>
          <th>Miejsce</th><th>Kraj</th><th>Nr</th><th>Czas</th><th>Status</th>
        </tr></thead><tbody>`;
    }
    html += `<tr class="${w.miejsce === null ? 'niesklas' : ''}">
      <td>${w.miejsce ?? '—'}</td>
      <td>${esc(w.reprezentowany_kraj)}</td>
      <td>${esc(w.oznaczenie)}</td>
      <td>${formatCzas(w.wynik_ms)}</td>
      <td>${esc(w.status ?? '')}</td>
    </tr>`;
  }
  html += '</tbody></table>';
  wynikiEl.innerHTML = html;
}

// ---- STATYSTYKI (ranking panstw + najszybsze slizgi) ----
const statKrajeEl = document.getElementById('stat-kraje');
const statSlizgiEl = document.getElementById('stat-slizgi');
const statAllStatus = document.getElementById('stat-all-status');
let statZaladowane = false;

statAllStatus.addEventListener('change', zaladujSlizgi);

function zaladujStatystyki() { zaladujKraje(); zaladujSlizgi(); }

async function zaladujKraje() {
  statKrajeEl.innerHTML = '<p class="info">Ladowanie...</p>';
  try {
    const r = await fetch('/api/statystyki/kraje?pageSize=20');
    const json = await r.json();
    if (!r.ok) throw new Error(json.error || 'Blad pobierania');
    if (!json.data.length) { statKrajeEl.innerHTML = '<p class="info">Brak danych.</p>'; return; }
    statKrajeEl.innerHTML = `<table class="wyniki-tab"><thead><tr>
        <th>Kraj</th><th>Złote</th><th>Srebrne</th><th>Brązowe</th><th>Podia</th><th>Starty</th><th>Najlepszy</th>
      </tr></thead><tbody>` + json.data.map(k => `<tr>
        <td>${esc(k.kraj)}</td><td>${esc(k.zlote)}</td><td>${esc(k.srebrne)}</td><td>${esc(k.brazowe)}</td>
        <td>${esc(k.podia)}</td><td>${esc(k.starty)}</td><td>${formatCzas(k.najlepszy_ms)}</td>
      </tr>`).join('') + '</tbody></table>';
  } catch (e) { statKrajeEl.innerHTML = `<p class="blad">${esc(e.message)}</p>`; }
}

async function zaladujSlizgi() {
  statSlizgiEl.innerHTML = '<p class="info">Ladowanie...</p>';
  const q = statAllStatus.checked ? '?pageSize=20&status=wszystkie' : '?pageSize=20';
  try {
    const r = await fetch('/api/slizgi/top' + q);
    const json = await r.json();
    if (!r.ok) throw new Error(json.error || 'Blad pobierania');
    if (!json.data.length) { statSlizgiEl.innerHTML = '<p class="info">Brak danych.</p>'; return; }
    statSlizgiEl.innerHTML = `<table class="wyniki-tab"><thead><tr>
        <th>Prędkość</th><th>Kategoria</th><th>Zawodnicy</th><th>Kraj</th><th>Tor</th><th>Status</th>
      </tr></thead><tbody>` + json.data.map(s => `<tr>
        <td>${esc(s.srednia_predkosc)}</td><td>${esc(s.kategoria)}</td><td>${esc(s.zawodnicy)}</td>
        <td>${esc(s.reprezentowany_kraj)}</td><td>${esc(s.tor_miasto)}, ${esc(s.tor_kraj)}</td><td>${esc(s.status_slizgu)}</td>
      </tr>`).join('') + '</tbody></table>';
  } catch (e) { statSlizgiEl.innerHTML = `<p class="blad">${esc(e.message)}</p>`; }
}

// ---- start ----
pobierzZawody();
