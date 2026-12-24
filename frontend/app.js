// Base URL API terpusat: ubah di sini saja bila backend pindah alamat.
const API_BASE_URL = 'http://127.0.0.1:8000/api';
const TOKEN_KEY = 'flipplay_token';

let currentUser = null;
let catalogPage = 1;
let catalogLastPage = 1;
let editingId = null;
let catalogItems = [];
let activeAura = 'all';

const $ = (selector) => document.querySelector(selector);

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

async function api(path, options = {}) {
  const headers = { Accept: 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch (error) {
    throw { message: 'Tidak bisa terhubung ke API. Pastikan backend berjalan di 127.0.0.1:8000.' };
  }

  const text = await response.text();
  let data = {};
  if (text) {
    try { data = JSON.parse(text); } catch (error) { data = { message: text }; }
  }
  if (!response.ok) {
    throw { status: response.status, message: data.message || `Request gagal (${response.status}).`, errors: data.errors || {} };
  }
  return data;
}

function setBusy(button, busy, busyText) {
  if (!button) return;
  if (busy) {
    button.dataset.label = button.textContent;
    button.textContent = busyText;
    button.disabled = true;
  } else {
    button.textContent = button.dataset.label || button.textContent;
    button.disabled = false;
  }
}

function clearFieldErrors(form) {
  form.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
}

function showFieldErrors(form, errors) {
  clearFieldErrors(form);
  Object.entries(errors || {}).forEach(([field, messages]) => {
    const el = form.querySelector(`[data-error-for="${field}"]`);
    if (el) el.textContent = Array.isArray(messages) ? messages[0] : String(messages);
  });
}

function showView(name) {
  if (name === 'studio' && (!currentUser || currentUser.role !== 'creator')) {
    name = currentUser ? 'catalog' : 'auth';
  }
  ['catalog', 'auth', 'studio'].forEach((view) => {
    $(`#view-${view}`).hidden = view !== name;
  });
  document.querySelectorAll('.nav-button').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.view === name);
  });
  if (name === 'studio') loadStudio();
}

function renderAccount() {
  const loggedIn = Boolean(currentUser);
  $('#loginNav').hidden = loggedIn;
  $('#registerNav').hidden = loggedIn;
  $('#logoutButton').hidden = !loggedIn;
  $('#studioNav').hidden = !(loggedIn && currentUser.role === 'creator');
  $('#accountLabel').textContent = loggedIn ? `${currentUser.name} (${currentUser.role})` : '';
}

function typeLabel(type) {
  return { anime: 'Anime', drama: 'Drama', manga: 'Manga', light_novel: 'Light novel' }[type] || type;
}

function coverElement(media, className) {
  const wrap = document.createElement('div');
  wrap.className = className;
  if (media.cover_url) {
    const img = document.createElement('img');
    img.src = media.cover_url;
    img.alt = `Cover ${media.title}`;
    img.loading = 'lazy';
    wrap.appendChild(img);
  } else {
    const letter = document.createElement('span');
    letter.className = 'cover-letter';
    letter.textContent = (media.title || 'F').charAt(0).toUpperCase();
    wrap.appendChild(letter);
  }
  return wrap;
}

function mediaMeta(media) {
  const parts = [typeLabel(media.type), media.genre, media.year];
  if (media.creator) parts.push(media.creator);
  if (media.episodes) parts.push(`${media.episodes} episode/chapter`);
  return parts.filter(Boolean).join(' · ');
}

function filterAura(items) {
  if (activeAura === 'energy') return items.filter((m) => /action|adventure|shounen/i.test(m.genre || ''));
  if (activeAura === 'melancholy') return items.filter((m) => m.type === 'drama' || /romance|drama|slice/i.test(m.genre || ''));
  if (activeAura === 'binge') return items.filter((m) => (m.episodes || 0) >= 50);
  return items;
}

async function loadCatalog(page = 1) {
  const status = $('#catalogStatus');
  const grid = $('#catalogGrid');
  const title = $('#searchTitle').value.trim();
  const genre = $('#searchGenre').value.trim();
  const params = new URLSearchParams({ page: String(page) });
  if (title) params.set('title', title);
  if (genre) params.set('genre', genre);

  status.className = 'status';
  status.textContent = 'Memuat katalog...';
  setBusy($('#searchButton'), true, 'Mencari...');
  try {
    const result = await api(`/media?${params.toString()}`);
    catalogItems = result.data || [];
    const items = filterAura(catalogItems);
    catalogPage = result.meta?.current_page || page;
    catalogLastPage = result.meta?.last_page || 1;
    grid.replaceChildren();

    items.forEach((media) => {
      const card = document.createElement('article');
      card.className = 'card';
      card.appendChild(coverElement(media, 'cover'));
      const body = document.createElement('div');
      body.className = 'card-body';
      const heading = document.createElement('h3');
      heading.textContent = media.title;
      const meta = document.createElement('p');
      meta.className = 'meta';
      meta.textContent = mediaMeta(media);
      const badge = document.createElement('span');
      badge.className = media.is_available ? 'badge' : 'badge off';
      badge.textContent = media.is_available ? 'Tersedia' : 'Tidak tersedia';
      body.append(heading, meta, badge);
      card.appendChild(body);
      grid.appendChild(card);
    });

    status.textContent = items.length ? '' : 'Tidak ada konten yang cocok dengan pencarian/aura ini.';
    $('#pageLabel').textContent = `Halaman ${catalogPage} dari ${catalogLastPage}`;
    $('#prevPage').hidden = catalogPage <= 1;
    $('#nextPage').hidden = catalogPage >= catalogLastPage;
  } catch (error) {
    grid.replaceChildren();
    status.className = 'status is-error';
    status.textContent = error.message;
  } finally {
    setBusy($('#searchButton'), false);
  }
}

function showAuthTab(tab) {
  $('#loginForm').hidden = tab !== 'login';
  $('#registerForm').hidden = tab !== 'register';
  $('#tabLogin').classList.toggle('is-active', tab === 'login');
  $('#tabRegister').classList.toggle('is-active', tab === 'register');
  showView('auth');
}

async function restoreSession() {
  if (!getToken()) {
    renderAccount();
    return;
  }
  try {
    const result = await api('/auth/me');
    currentUser = result.user;
  } catch (error) {
    localStorage.removeItem(TOKEN_KEY);
    currentUser = null;
  }
  renderAccount();
}

async function handleLogin(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  clearFieldErrors(form);
  $('#loginError').textContent = '';
  setBusy($('#loginSubmit'), true, 'Masuk...');
  try {
    const result = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: data.get('email'), password: data.get('password') }),
    });
    localStorage.setItem(TOKEN_KEY, result.token);
    currentUser = result.user;
    renderAccount();
    form.reset();
    showView('catalog');
    loadCatalog();
  } catch (error) {
    showFieldErrors(form, error.errors);
    $('#loginError').textContent = error.message;
  } finally {
    setBusy($('#loginSubmit'), false);
  }
}

async function handleRegister(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  clearFieldErrors(form);
  $('#registerError').textContent = '';
  $('#registerSuccess').textContent = '';
  setBusy($('#registerSubmit'), true, 'Mendaftar...');
  try {
    await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: data.get('name'),
        email: data.get('email'),
        password: data.get('password'),
      }),
    });
    form.reset();
    showAuthTab('login');
    $('#loginError').textContent = '';
    $('#registerSuccess').textContent = '';
    $('#catalogStatus').textContent = 'Akun berhasil dibuat. Silakan masuk.';
  } catch (error) {
    showFieldErrors(form, error.errors);
    $('#registerError').textContent = error.message;
  } finally {
    setBusy($('#registerSubmit'), false);
  }
}

async function handleLogout() {
  const button = $('#logoutButton');
  setBusy(button, true, 'Keluar...');
  try {
    if (getToken()) await api('/auth/logout', { method: 'POST' });
  } catch (error) {
    // Token tetap dibuang dari browser walaupun server tidak terjangkau.
  } finally {
    localStorage.removeItem(TOKEN_KEY);
    currentUser = null;
    editingId = null;
    renderAccount();
    setBusy(button, false);
    showView('catalog');
    loadCatalog();
  }
}

async function loadStudio() {
  const status = $('#studioStatus');
  const list = $('#studioList');
  status.className = 'status';
  status.textContent = 'Memuat konten Creator Studio...';
  setBusy($('#refreshStudio'), true, 'Memuat...');
  try {
    const result = await api('/studio/media');
    catalogItems = result.data || [];
    const items = filterAura(catalogItems);
    list.replaceChildren();
    items.forEach((media) => {
      const item = document.createElement('article');
      item.className = 'studio-item';
      item.appendChild(coverElement(media, 'studio-thumb'));
      const info = document.createElement('div');
      info.className = 'meta';
      const heading = document.createElement('h3');
      heading.textContent = media.title;
      const meta = document.createElement('span');
      meta.textContent = mediaMeta(media);
      info.append(heading, meta);
      const actions = document.createElement('div');
      actions.className = 'item-actions';
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'button button-ghost small-button';
      edit.textContent = 'Ubah';
      edit.addEventListener('click', () => startEdit(media));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button button-ghost small-button danger';
      remove.textContent = 'Hapus';
      remove.addEventListener('click', () => deleteMedia(media, remove));
      actions.append(edit, remove);
      item.append(info, actions);
      list.appendChild(item);
    });
    status.textContent = items.length ? '' : 'Belum ada konten.';
  } catch (error) {
    list.replaceChildren();
    status.className = 'status is-error';
    status.textContent = error.status === 403
      ? 'Creator Studio hanya untuk pengguna dengan role creator.'
      : error.message;
  } finally {
    setBusy($('#refreshStudio'), false);
  }
}

function resetStudioForm() {
  editingId = null;
  const form = $('#studioForm');
  form.reset();
  form.elements.is_available.checked = true;
  clearFieldErrors(form);
  $('#studioFormTitle').textContent = 'Tambah konten';
  $('#studioSubmit').textContent = 'Simpan konten';
  $('#studioCancel').hidden = true;
}

function startEdit(media) {
  editingId = media.id;
  const form = $('#studioForm');
  form.elements.title.value = media.title || '';
  form.elements.type.value = media.type || 'anime';
  form.elements.genre.value = media.genre || '';
  form.elements.year.value = media.year || '';
  form.elements.creator.value = media.creator || '';
  form.elements.episodes.value = media.episodes || '';
  form.elements.is_available.checked = Boolean(media.is_available);
  form.elements.cover.value = '';
  clearFieldErrors(form);
  $('#studioError').textContent = '';
  $('#studioSuccess').textContent = '';
  $('#studioFormTitle').textContent = 'Ubah konten';
  $('#studioSubmit').textContent = 'Simpan perubahan';
  $('#studioCancel').hidden = false;
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function handleStudioSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const source = new FormData(form);
  const payload = new FormData();
  ['title', 'type', 'genre', 'year'].forEach((field) => payload.append(field, source.get(field)));
  if (source.get('creator')) payload.append('creator', source.get('creator'));
  if (source.get('episodes')) payload.append('episodes', source.get('episodes'));
  payload.append('is_available', form.elements.is_available.checked ? '1' : '0');
  const cover = form.elements.cover.files[0];
  if (cover) payload.append('cover', cover);
  if (editingId) payload.append('_method', 'PUT');

  clearFieldErrors(form);
  $('#studioError').textContent = '';
  $('#studioSuccess').textContent = '';
  setBusy($('#studioSubmit'), true, 'Menyimpan...');
  try {
    await api(editingId ? `/studio/media/${editingId}` : '/studio/media', {
      method: 'POST',
      body: payload,
    });
    const wasEditing = Boolean(editingId);
    resetStudioForm();
    $('#studioSuccess').textContent = wasEditing ? 'Konten berhasil diubah.' : 'Konten berhasil ditambahkan dan tampil di katalog.';
    await loadStudio();
    loadCatalog();
  } catch (error) {
    showFieldErrors(form, error.errors);
    $('#studioError').textContent = error.message;
  } finally {
    setBusy($('#studioSubmit'), false);
  }
}

async function deleteMedia(media, button) {
  if (!window.confirm(`Hapus "${media.title}" dari katalog?`)) return;
  setBusy(button, true, 'Menghapus...');
  try {
    await api(`/studio/media/${media.id}`, { method: 'DELETE' });
    if (editingId === media.id) resetStudioForm();
    await loadStudio();
    loadCatalog();
  } catch (error) {
    $('#studioStatus').className = 'status is-error';
    $('#studioStatus').textContent = error.message;
    setBusy(button, false);
  }
}

document.querySelectorAll('.nav-button').forEach((button) => {
  button.addEventListener('click', () => showView(button.dataset.view));
});
$('#brandButton').addEventListener('click', () => showView('catalog'));
$('#loginNav').addEventListener('click', () => showAuthTab('login'));
$('#registerNav').addEventListener('click', () => showAuthTab('register'));
$('#tabLogin').addEventListener('click', () => showAuthTab('login'));
$('#tabRegister').addEventListener('click', () => showAuthTab('register'));
$('#loginForm').addEventListener('submit', handleLogin);
$('#registerForm').addEventListener('submit', handleRegister);
$('#logoutButton').addEventListener('click', handleLogout);
$('#searchForm').addEventListener('submit', (event) => {
  event.preventDefault();
  loadCatalog(1);
});
document.querySelectorAll('.aura').forEach((button) => {
  button.addEventListener('click', () => {
    activeAura = button.dataset.aura;
    document.querySelectorAll('.aura').forEach((b) => b.classList.toggle('is-active', b === button));
    loadCatalog(1);
  });
});
let searchTimer = null;
['searchTitle', 'searchGenre'].forEach((id) => {
  document.getElementById(id).addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadCatalog(1), 350);
  });
});
$('#prevPage').addEventListener('click', () => loadCatalog(catalogPage - 1));
$('#nextPage').addEventListener('click', () => loadCatalog(catalogPage + 1));
$('#studioForm').addEventListener('submit', handleStudioSubmit);
$('#studioCancel').addEventListener('click', resetStudioForm);
$('#refreshStudio').addEventListener('click', loadStudio);

restoreSession().then(() => loadCatalog());
