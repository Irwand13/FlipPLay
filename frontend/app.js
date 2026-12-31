// Base URL API terpusat: ubah di sini saja bila backend pindah alamat.
const API_BASE_URL = ['127.0.0.1', 'localhost'].includes(window.location.hostname)
  ? 'http://127.0.0.1:8000/api'
  : 'https://flipplay-production-74b4415b.up.railway.app/api';
const TOKEN_KEY = 'flipplay_token';

let currentUser = null;
let catalogPage = 1;
let catalogLastPage = 1;
let editingId = null;
let catalogItems = [];
let activeAura = 'all';
let activeType = 'all';
let activeSort = 'default';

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

function renderProfile() {
  if (!currentUser) return;
  $('#profileAvatar').textContent = currentUser.name.trim().charAt(0).toUpperCase();
  $('#profileTitle').textContent = currentUser.name;
  $('#profileEmail').textContent = currentUser.email || '';
  $('#profileRole').textContent = currentUser.role === 'creator' ? 'Creator' : 'User';
  $('#factName').textContent = currentUser.name;
  $('#factEmail').textContent = currentUser.email || '-';
  $('#factRole').textContent = currentUser.role;
  $('#factAccess').textContent = currentUser.role === 'creator'
    ? 'Creator Studio, kelola konten milik sendiri'
    : 'Katalog dan koleksi';
  $('#profileStudio').hidden = currentUser.role !== 'creator';
}

function showView(name) {
  if (name === 'studio' && (!currentUser || currentUser.role !== 'creator')) {
    name = currentUser ? 'catalog' : 'auth';
  }
  if (name === 'profile' && !currentUser) name = 'auth';
  ['catalog', 'auth', 'studio', 'profile'].forEach((view) => {
    $(`#view-${view}`).hidden = !(view === name || (name === 'auth' && view === 'catalog'));
  });
  document.querySelectorAll('.nav-button').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.view === name);
  });
  if (name === 'studio') loadStudio();
  if (name === 'profile') renderProfile();
}

function renderAccount() {
  const loggedIn = Boolean(currentUser);
  $('#guestMenu').hidden = loggedIn;
  $('#profileMenu').hidden = !loggedIn;
  if (loggedIn) {
    $('#avatarInitial').textContent = currentUser.name.trim().charAt(0).toUpperCase();
    $('#profileName').textContent = currentUser.name;
    $('#dropdownName').textContent = currentUser.name;
    $('#dropdownEmail').textContent = currentUser.email || '';
    $('#menuStudio').hidden = currentUser.role !== 'creator';
  }
  $('#studioNav').hidden = !(loggedIn && currentUser.role === 'creator');
  $('#accountLabel').textContent = loggedIn ? `${currentUser.name} (${currentUser.role})` : '';
  const promo = $('#accountPromo');
  if (promo) promo.hidden = loggedIn;
}

function typeLabel(type) {
  return { anime: 'Anime', drama: 'Drama', manga: 'Manga', light_novel: 'Light novel' }[type] || type;
}

function coverElement(media, className) {
  const wrap = document.createElement('div');
  wrap.className = className;
  wrap.dataset.mediaId = String(media.id);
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

function applyCatalogView(items) {
  let view = filterAura(items);
  if (activeType !== 'all') view = view.filter((m) => m.type === activeType);
  const sorted = [...view];
  if (activeSort === 'title') sorted.sort((a, b) => a.title.localeCompare(b.title));
  if (activeSort === 'year-desc') sorted.sort((a, b) => (b.year || 0) - (a.year || 0));
  if (activeSort === 'year-asc') sorted.sort((a, b) => (a.year || 0) - (b.year || 0));
  if (activeSort === 'episodes') sorted.sort((a, b) => (b.episodes || 0) - (a.episodes || 0));
  return sorted;
}

function makeCard(media, index) {
  const card = document.createElement('article');
  card.className = 'card';
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Lihat detail ${media.title}`);
  card.addEventListener('click', () => openDetail(media));
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openDetail(media); }
  });
  const poster = document.createElement('div');
  poster.className = 'poster';
  const rank = document.createElement('span');
  rank.className = 'rank';
  rank.textContent = String(index + 1);
  const typeBadge = document.createElement('span');
  typeBadge.className = 'poster-badge';
  typeBadge.textContent = typeLabel(media.type);
  const rating = document.createElement('span');
  rating.className = 'poster-rating';
  rating.dataset.ratingFor = String(media.id);
  rating.textContent = apiInfo.get(media.id)?.rating ? `★ ${apiInfo.get(media.id).rating}` : '';
  const eps = document.createElement('span');
  eps.className = 'poster-eps';
  eps.textContent = media.episodes ? `${media.episodes} ep` : '';
  poster.append(coverElement(media, 'cover'), rank, typeBadge, rating, eps);
  const heading = document.createElement('h3');
  heading.className = 'card-title';
  heading.textContent = media.year ? `${media.title} (${media.year})` : media.title;
  const meta = document.createElement('p');
  meta.className = 'meta';
  meta.textContent = [media.genre, media.creator].filter(Boolean).join(' · ');
  card.append(poster, heading, meta);
  return card;
}

function renderTypeRows(items) {
  const wrap = $('#typeRows');
  wrap.replaceChildren();
  [['anime', 'Anime'], ['drama', 'Drama Korea & Series'], ['manga', 'Manga'], ['light_novel', 'Light Novel']].forEach(([type, label]) => {
    const subset = items.filter((m) => m.type === type);
    if (!subset.length) return;
    const section = document.createElement('section');
    section.className = 'row-section';
    const head = document.createElement('div');
    head.className = 'row-head';
    const heading = document.createElement('h2');
    heading.textContent = label;
    const arrows = document.createElement('div');
    arrows.className = 'row-arrows';
    const prev = document.createElement('button');
    prev.type = 'button'; prev.textContent = '‹'; prev.setAttribute('aria-label', `Geser ${label} ke kiri`);
    const next = document.createElement('button');
    next.type = 'button'; next.textContent = '›'; next.setAttribute('aria-label', `Geser ${label} ke kanan`);
    arrows.append(prev, next);
    const viewAll = document.createElement('button');
    viewAll.type = 'button';
    viewAll.className = 'view-all';
    viewAll.textContent = 'Lihat semua ›';
    viewAll.addEventListener('click', () => {
      activeType = type;
      document.querySelectorAll('.chip').forEach((b) => b.classList.toggle('is-active', b.dataset.type === type));
      loadCatalog(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    const headRight = document.createElement('div');
    headRight.className = 'row-head-right';
    headRight.append(viewAll, arrows);
    head.append(heading, headRight);
    const row = document.createElement('div');
    row.className = 'row-scroll';
    subset.forEach((media, index) => row.appendChild(makeCard(media, index)));
    prev.addEventListener('click', () => row.scrollBy({ left: -row.clientWidth * 0.8, behavior: 'smooth' }));
    next.addEventListener('click', () => row.scrollBy({ left: row.clientWidth * 0.8, behavior: 'smooth' }));
    section.append(head, row);
    wrap.appendChild(section);
  });
}

let tvmazePopularMedia = [];
const categoryMedia = { anime: [], drama: [], manga: [], light_novel: [] };

function renderOwnCatalogRow(items) {
  const wrap = $('#typeRows');
  if (!wrap || !items.length) return;
  wrap.replaceChildren();
  const section = document.createElement('section');
  section.className = 'row-section';
  const head = document.createElement('div');
  head.className = 'row-head';
  const heading = document.createElement('h2');
  heading.textContent = 'Katalog FlipPlay';
  const arrows = document.createElement('div');
  arrows.className = 'row-arrows';
  const prev = document.createElement('button');
  prev.type = 'button'; prev.textContent = '‹'; prev.setAttribute('aria-label', 'Geser Katalog FlipPlay ke kiri');
  const next = document.createElement('button');
  next.type = 'button'; next.textContent = '›'; next.setAttribute('aria-label', 'Geser Katalog FlipPlay ke kanan');
  arrows.append(prev, next);
  head.append(heading, arrows);
  const row = document.createElement('div');
  row.className = 'row-scroll';
  items.forEach((media, index) => row.appendChild(makeCard(media, index)));
  prev.addEventListener('click', () => row.scrollBy({ left: -row.clientWidth * 0.8, behavior: 'smooth' }));
  next.addEventListener('click', () => row.scrollBy({ left: row.clientWidth * 0.8, behavior: 'smooth' }));
  section.append(head, row);
  wrap.appendChild(section);
}

function mixTvmazeIntoGrid() {
  const grid = $('#catalogGrid');
  if (!grid || !tvmazePopularMedia.length) return;
  if (catalogPage !== 1 || activeAura !== 'all') return;
  if ($('#searchTitle').value.trim() || $('#searchGenre').value.trim()) return;
  if (grid.querySelector('[data-mixed]')) return;
  const existing = new Set(catalogItems.map((m) => m.title.toLowerCase()));
  let rank = grid.children.length;
  (activeType === 'all' ? tvmazePopularMedia : categoryMedia[activeType] || [])
    .filter((media) => !existing.has(media.title.toLowerCase()))
    .slice(0, 18)
    .forEach((media) => {
      const card = makeCard(media, rank);
      card.dataset.mixed = '1';
      grid.appendChild(card);
      rank += 1;
    });
}

async function loadTvmazeFilms() {
  const wrap = $('#tvmazeRows');
  if (!wrap || wrap.dataset.loaded) return;
  wrap.dataset.loaded = '1';
  try {
    const pages = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(async (page) => {
      const response = await fetch(`https://api.tvmaze.com/shows?page=${page}`);
      return response.ok ? response.json() : [];
    }));
    const shows = pages.flat()
      .filter((show) => show.rating?.average && show.image)
      .sort((a, b) => b.rating.average - a.rating.average);

    function toMedia(show) {
      const media = {
        id: `tvmaze-${show.id}`,
        title: show.name,
        type: 'drama',
        genre: (show.genres || []).join(', '),
        year: show.premiered ? Number(show.premiered.slice(0, 4)) : null,
        creator: show.network?.name || show.webChannel?.name || null,
        episodes: null,
        is_available: true,
        cover_url: show.image.original || show.image.medium,
      };
      apiInfo.set(media.id, {
        image: media.cover_url,
        rating: show.rating.average,
        summary: (show.summary || '').replace(/<[^>]*>/g, '').trim() || null,
        genres: show.genres || [],
        status: show.status || null,
        premiered: show.premiered || null,
        runtime: show.averageRuntime || show.runtime || null,
        language: show.language || null,
        network: media.creator,
        url: show.url || null,
        cast: [],
      });
      return media;
    }

    function addRow(title, list) {
      if (list.length < 10) return;
      const section = document.createElement('section');
      section.className = 'row-section';
      const head = document.createElement('div');
      head.className = 'row-head';
      const heading = document.createElement('h2');
      heading.textContent = title;
      const arrows = document.createElement('div');
      arrows.className = 'row-arrows';
      const prev = document.createElement('button');
      prev.type = 'button'; prev.textContent = '‹'; prev.setAttribute('aria-label', `Geser ${title} ke kiri`);
      const next = document.createElement('button');
      next.type = 'button'; next.textContent = '›'; next.setAttribute('aria-label', `Geser ${title} ke kanan`);
      arrows.append(prev, next);
      head.append(heading, arrows);
      const row = document.createElement('div');
      row.className = 'row-scroll';
      list.slice(0, 18).forEach((show, index) => row.appendChild(makeCard(toMedia(show), index)));
      prev.addEventListener('click', () => row.scrollBy({ left: -row.clientWidth * 0.8, behavior: 'smooth' }));
      next.addEventListener('click', () => row.scrollBy({ left: row.clientWidth * 0.8, behavior: 'smooth' }));
      section.append(head, row);
      wrap.appendChild(section);
    }

    tvmazePopularMedia = shows.slice(0, 24).map((show) => toMedia(show));
    mixTvmazeIntoGrid();
    addRow('Film & Series Populer', shows);
    categoryMedia.anime = shows.filter((show) => (show.genres || []).includes('Anime')).slice(0, 24).map((show) => toMedia(show));
    categoryMedia.drama = shows.filter((show) => show.language === 'Korean').slice(0, 24).map((show) => toMedia(show));
    mixTvmazeIntoGrid();
    addRow('Anime', shows.filter((show) => (show.genres || []).includes('Anime')));
    addRow('Drama Korea', shows.filter((show) => show.language === 'Korean'));
    [
      ['Action', 'Action'],
      ['Comedy', 'Comedy'],
      ['Romance', 'Romance'],
      ['Science Fiction', 'Science-Fiction'],
      ['Thriller', 'Thriller'],
      ['Horror', 'Horror'],
      ['Crime', 'Crime'],
      ['Fantasy', 'Fantasy'],
    ].forEach(([label, genre]) => {
      addRow(label, shows.filter((show) => (show.genres || []).includes(genre)));
    });
  } catch (error) {
    // TVmaze tidak terjangkau: katalog FlipPlay tetap jalan.
  }
  await loadKitsuRows(wrap);
}

async function loadKitsuRows(wrap) {
  const categories = [
    ['Manga', 'manga', 'manga'],
    ['Light Novel', 'novel', 'light_novel'],
  ];
  for (const [label, subtype, type] of categories) {
    try {
      const response = await fetch(
        `https://kitsu.io/api/edge/manga?filter[subtype]=${subtype}&sort=-averageRating&page[limit]=18`,
        { headers: { Accept: 'application/vnd.api+json' } },
      );
      if (!response.ok) continue;
      const payload = await response.json();
      const items = (payload.data || []).filter((entry) => entry.attributes?.posterImage);
      if (items.length < 10) continue;
      const section = document.createElement('section');
      section.className = 'row-section';
      const head = document.createElement('div');
      head.className = 'row-head';
      const heading = document.createElement('h2');
      heading.textContent = label;
      const arrows = document.createElement('div');
      arrows.className = 'row-arrows';
      const prev = document.createElement('button');
      prev.type = 'button'; prev.textContent = '‹'; prev.setAttribute('aria-label', `Geser ${label} ke kiri`);
      const next = document.createElement('button');
      next.type = 'button'; next.textContent = '›'; next.setAttribute('aria-label', `Geser ${label} ke kanan`);
      arrows.append(prev, next);
      head.append(heading, arrows);
      const row = document.createElement('div');
      row.className = 'row-scroll';
      items.forEach((entry, index) => {
        const attr = entry.attributes;
        const media = {
          id: `kitsu-${entry.id}`,
          title: attr.canonicalTitle,
          type,
          genre: label,
          year: attr.startDate ? Number(attr.startDate.slice(0, 4)) : null,
          creator: null,
          episodes: attr.chapterCount || null,
          is_available: true,
          cover_url: attr.posterImage.original || attr.posterImage.large || attr.posterImage.medium,
        };
        apiInfo.set(media.id, {
          image: media.cover_url,
          rating: attr.averageRating ? Math.round(Number(attr.averageRating)) / 10 : null,
          summary: attr.synopsis || null,
          genres: [label],
          status: attr.status || null,
          premiered: attr.startDate || null,
          runtime: null,
          language: null,
          network: 'Kitsu',
          url: `https://kitsu.io/manga/${attr.slug}`,
          cast: [],
        });
        categoryMedia[type].push(media);
        row.appendChild(makeCard(media, index));
      });
      mixTvmazeIntoGrid();
      prev.addEventListener('click', () => row.scrollBy({ left: -row.clientWidth * 0.8, behavior: 'smooth' }));
      next.addEventListener('click', () => row.scrollBy({ left: row.clientWidth * 0.8, behavior: 'smooth' }));
      section.append(head, row);
      wrap.appendChild(section);
    } catch (error) {
      // Kitsu tidak terjangkau: baris lain tetap tampil.
    }
  }
}

let studioItems = [];
let studioType = 'all';
function filterStudioItems() {
  const query = ($('#studioSearch')?.value || '').toLowerCase();
  return studioItems.filter((media) =>
    (studioType === 'all' || media.type === studioType) &&
    media.title.toLowerCase().includes(query));
}
let detailScrollY = 0;
function openDetail(media) {
  detailScrollY = window.scrollY;
  const body = $('#detailBody');
  body.replaceChildren();
  const layout = document.createElement('div');
  layout.className = 'detail-layout';
  layout.appendChild(coverElement(media, 'detail-cover'));
  const info = document.createElement('div');
  const heading = document.createElement('h2');
  heading.id = 'detailTitle';
  heading.textContent = media.title;
  const meta = document.createElement('p');
  meta.className = 'meta';
  meta.textContent = mediaMeta(media);
  const badge = document.createElement('span');
  badge.className = media.is_available ? 'badge' : 'badge off';
  badge.textContent = media.is_available ? 'Tersedia di FlipPlay' : 'Belum tersedia';
  const watch = document.createElement('a');
  watch.className = 'button watch-button';
  watch.textContent = (media.type === 'manga' || media.type === 'light_novel') ? '▶ Baca' : '▶ Nonton';
  watch.href = apiInfo.get(media.id)?.url || `https://www.tvmaze.com/search?q=${encodeURIComponent(media.title)}`;
  watch.target = '_blank';
  watch.rel = 'noopener noreferrer';
  const rating = typeof media.id === 'number' ? null : apiInfo.get(media.id)?.rating;
  if (rating) {
    const ratingEl = document.createElement('p');
    ratingEl.className = 'detail-rating';
    ratingEl.textContent = `Rating penonton ${rating}/10`;
    info.append(heading, meta, ratingEl, badge, watch);
  } else {
    info.append(heading, meta, badge, watch);
  }
  layout.appendChild(info);
  body.appendChild(layout);
  const isOwnCatalog = typeof media.id === 'number';
  const extra = isOwnCatalog ? null : apiInfo.get(media.id);
  if (extra?.summary) {
    const synopsisTitle = document.createElement('h3');
    synopsisTitle.className = 'related-title';
    synopsisTitle.textContent = 'Sinopsis';
    const synopsis = document.createElement('p');
    synopsis.className = 'detail-summary';
    synopsis.textContent = extra.summary;
    body.append(synopsisTitle, synopsis);
  }
  if (extra) {
    const facts = [
      ['Rating penonton', extra.rating ? `${extra.rating}/10` : null],
      ['Genre', extra.genres?.length ? extra.genres.join(', ') : null],
      ['Status', extra.status],
      ['Pertama tayang', extra.premiered],
      ['Durasi rata-rata', extra.runtime ? `${extra.runtime} menit` : null],
      ['Bahasa', extra.language],
      ['Jaringan', extra.network],
    ].filter(([, value]) => value);
    if (facts.length) {
      const factsTitle = document.createElement('h3');
      factsTitle.className = 'related-title';
      factsTitle.textContent = 'Info dari TVmaze';
      const list = document.createElement('dl');
      list.className = 'detail-facts';
      facts.forEach(([label, value]) => {
        const dt = document.createElement('dt'); dt.textContent = label;
        const dd = document.createElement('dd'); dd.textContent = value;
        list.append(dt, dd);
      });
      body.append(factsTitle, list);
    }
    if (extra.cast?.length) {
      const castTitle = document.createElement('h3');
      castTitle.className = 'related-title';
      castTitle.textContent = 'Pemeran';
      const castRow = document.createElement('div');
      castRow.className = 'cast-row';
      extra.cast.forEach((name) => {
        const chip = document.createElement('span');
        chip.className = 'cast-chip';
        chip.textContent = name;
        castRow.appendChild(chip);
      });
      body.append(castTitle, castRow);
    }
  }
  const related = catalogItems.filter((m) => m.id !== media.id && (m.genre === media.genre || m.type === media.type)).slice(0, 6);
  if (related.length) {
    const relatedTitle = document.createElement('h3');
    relatedTitle.className = 'related-title';
    relatedTitle.textContent = 'Judul terkait';
    const relatedRow = document.createElement('div');
    relatedRow.className = 'related-row';
    related.forEach((item, index) => relatedRow.appendChild(makeCard(item, index)));
    body.append(relatedTitle, relatedRow);
  }
  $('#detailDialog').showModal();
}

let heroTimer = null;

function renderFeatured(items) {
  const box = $('#featured');
  const heroPicks = ['Death Note', 'Attack on Titan', "Frieren: Beyond Journey's End", 'Jujutsu Kaisen', 'Squid Game'];
  const picked = heroPicks
    .map((title) => items.find((m) => m.title === title && m.is_available))
    .filter(Boolean);
  const slides = (picked.length >= 3 ? picked : items
    .filter((m) => m.is_available && !/^tes\b/i.test(m.title))
    .sort((a, b) => (Number(apiInfo.get(b.id)?.rating) || 0) - (Number(apiInfo.get(a.id)?.rating) || 0)))
    .slice(0, 5);
  if (!slides.length) { box.hidden = true; return; }
  box.hidden = false;
  box.replaceChildren();
  const dots = document.createElement('div');
  dots.className = 'hero-dots';
  let active = 0;

  function show(index) {
    active = (index + slides.length) % slides.length;
    const media = slides[active];
    box.querySelectorAll('.hero-slide').forEach((el) => el.remove());
    const slide = document.createElement('div');
    slide.className = 'hero-slide';
    const imageUrl = media.cover_url || apiInfo.get(media.id)?.image;
    if (imageUrl) {
      const img = document.createElement('img');
      img.className = 'hero-backdrop';
      img.src = imageUrl;
      img.alt = '';
      slide.appendChild(img);
    }
    const shade = document.createElement('div');
    shade.className = 'hero-shade';
    const info = document.createElement('div');
    info.className = 'hero-info';
    const badge = document.createElement('span');
    badge.className = 'hero-badge';
    badge.textContent = typeLabel(media.type).toUpperCase();
    const heading = document.createElement('h2');
    heading.textContent = media.title;
    const meta = document.createElement('p');
    meta.className = 'hero-meta';
    const rating = typeof media.id === 'number' ? null : apiInfo.get(media.id)?.rating;
    meta.textContent = [rating ? `★ ${rating}` : null, media.year, media.genre, media.episodes ? `${media.episodes} episode/chapter` : null].filter(Boolean).join(' · ');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button hero-button';
    button.textContent = (media.type === 'manga' || media.type === 'light_novel') ? '▶ Baca' : '▶ Tonton';
    button.addEventListener('click', () => openDetail(media));
    const summary = apiInfo.get(media.id)?.summary;
    if (summary) {
      const synopsis = document.createElement('p');
      synopsis.className = 'hero-summary';
      synopsis.textContent = summary;
      info.append(badge, heading, meta, synopsis, button);
    } else {
      info.append(badge, heading, meta, button);
    }
    slide.append(shade, info);
    box.prepend(slide);
    dots.replaceChildren(...slides.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = i === active ? 'hero-dot is-active' : 'hero-dot';
      dot.setAttribute('aria-label', `Unggulan ${i + 1}`);
      dot.addEventListener('click', () => { show(i); restart(); });
      return dot;
    }));
  }

  function restart() {
    clearInterval(heroTimer);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      heroTimer = setInterval(() => show(active + 1), 6000);
    }
  }

  box.appendChild(dots);
  show(0);
  restart();
}

const coverCache = new Map();
const apiInfo = new Map();

async function enrichCovers(items) {
  // Cover kosong dilengkapi dari API publik TVmaze.
  // Cover upload dari API FlipPlay tetap diprioritaskan dan tidak ditimpa.
  for (const media of items) {
    try {
      let info = coverCache.get(media.title);
      if (info === undefined) {
        const response = await fetch(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(media.title)}&embed=cast`);
        const data = response.ok ? await response.json() : null;
        info = data ? {
          image: data.image?.original || data.image?.medium || null,
          rating: data.rating?.average || null,
          summary: (data.summary || '').replace(/<[^>]*>/g, '').trim() || null,
          genres: data.genres || [],
          status: data.status || null,
          premiered: data.premiered || null,
          runtime: data.averageRuntime || data.runtime || null,
          language: data.language || null,
          network: data.network?.name || data.webChannel?.name || null,
          url: data.url || null,
          cast: (data._embedded?.cast || []).slice(0, 8).map((entry) => entry.person?.name).filter(Boolean),
        } : null;
        if (!info?.image && (media.type === 'manga' || media.type === 'light_novel')) {
          const kitsu = await fetch(`https://kitsu.io/api/edge/manga?filter[text]=${encodeURIComponent(media.title)}&page[limit]=1`, {
            headers: { Accept: 'application/vnd.api+json' },
          });
          const found = kitsu.ok ? (await kitsu.json()).data?.[0] : null;
          if (found) {
            const attr = found.attributes || {};
            info = {
              ...(info || {}),
              image: attr.posterImage?.large || attr.posterImage?.medium || attr.posterImage?.original || null,
              rating: attr.averageRating ? (Number(attr.averageRating) / 10).toFixed(1) : info?.rating || null,
              summary: attr.synopsis || info?.summary || null,
              status: attr.status || info?.status || null,
              premiered: attr.startDate || info?.premiered || null,
              network: 'Kitsu',
              url: `https://kitsu.io/manga/${attr.slug}`,
              cast: info?.cast || [],
              genres: info?.genres || [],
            };
          }
        }
        coverCache.set(media.title, info);
      }
      if (!info) continue;
      apiInfo.set(media.id, info);
      if (info.rating) {
        document.querySelectorAll(`[data-rating-for="${media.id}"]`).forEach((el) => {
          el.textContent = `★ ${info.rating}`;
        });
      }
      if (!info.image || media.cover_url) continue;
      document.querySelectorAll(`[data-media-id="${media.id}"]`).forEach((wrap) => {
        if (wrap.querySelector('img')) return;
        const img = document.createElement('img');
        img.src = info.image;
        img.alt = `Cover ${media.title}`;
        img.loading = 'lazy';
        wrap.replaceChildren(img);
      });
    } catch (error) {
      // API publik tidak terjangkau: placeholder huruf tetap tampil.
    }
  }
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
  const params = new URLSearchParams({ page: String(page), per_page: '60' });
  if (activeType !== 'all') params.set('type', activeType);
  if (title) params.set('title', title);
  if (genre) params.set('genre', genre);

  status.className = 'status';
  status.textContent = 'Memuat katalog...';
  grid.replaceChildren(...Array.from({ length: 8 }, () => {
    const skeleton = document.createElement('div');
    skeleton.className = 'card skeleton';
    skeleton.setAttribute('aria-hidden', 'true');
    return skeleton;
  }));
  setBusy($('#searchButton'), true, 'Mencari...');
  try {
    const result = await api(`/media?${params.toString()}`);
    catalogItems = result.data || [];
    studioItems = result.data || [];
    const items = filterStudioItems();
    renderFeatured(catalogItems);
    renderOwnCatalogRow(catalogItems);
    loadTvmazeFilms().then(() => mixTvmazeIntoGrid());
    enrichCovers(catalogItems).then(() => renderFeatured(catalogItems));
    catalogPage = result.meta?.current_page || page;
    catalogLastPage = result.meta?.last_page || 1;
    grid.replaceChildren();

    items.forEach((media, index) => grid.appendChild(makeCard(media, index)));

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
    const result = await api('/studio/media?per_page=60');
    studioItems = result.data || [];
    catalogItems = studioItems.filter((media) => media.status === 'published');
    const items = filterStudioItems();
    renderFeatured(catalogItems);
    renderOwnCatalogRow(catalogItems);
    loadTvmazeFilms().then(() => mixTvmazeIntoGrid());
    list.replaceChildren();
    items.forEach((media, index) => {
      const item = document.createElement('article');
      item.className = 'studio-item';
      item.appendChild(coverElement(media, 'studio-thumb'));
      const info = document.createElement('div');
      info.className = 'meta';
      const heading = document.createElement('h3');
      heading.textContent = media.title;
      const meta = document.createElement('span');
      meta.textContent = `${media.genre}, ${media.year}`;
      info.append(heading, meta);
      const typeEl = document.createElement('span');
      typeEl.className = 'studio-type';
      typeEl.textContent = typeLabel(media.type);
      const epEl = document.createElement('span');
      epEl.className = 'studio-episodes';
      epEl.textContent = media.episodes ? `${media.episodes} ${media.type === 'manga' || media.type === 'light_novel' ? 'chapter' : 'episode'}` : '-';
      const statusEl = document.createElement('span');
      statusEl.className = `studio-status ${media.status === 'published' ? 'is-published' : 'is-draft'}`;
      statusEl.textContent = media.status === 'published' ? 'PUBLISHED' : 'DRAFT';
      const actions = document.createElement('div');
      actions.className = 'item-actions';
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'button button-ghost small-button';
      toggle.textContent = media.status === 'published' ? 'Jadikan Draft' : 'Publikasikan';
      toggle.addEventListener('click', () => togglePublish(media, toggle));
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
      actions.append(toggle, edit, remove);
      item.append(info, statusEl, typeEl, epEl, actions);
      list.appendChild(item);
    });
    status.textContent = items.length ? '' : 'Belum ada konten.';
    enrichCovers(items);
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
    $('#studioSuccess').textContent = wasEditing ? 'Konten berhasil diubah.' : 'Konten berhasil ditambahkan sebagai draft. Publikasikan dari daftar konten agar tampil di katalog.';
    await loadStudio();
    loadCatalog();
  } catch (error) {
    showFieldErrors(form, error.errors);
    $('#studioError').textContent = error.message;
  } finally {
    setBusy($('#studioSubmit'), false);
  }
}

async function togglePublish(media, button) {
  const next = media.status === 'published' ? 'draft' : 'published';
  setBusy(button, true, 'Menyimpan...');
  try {
    await api(`/studio/media/${media.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    await loadStudio();
    loadCatalog();
    $('#studioStatus').className = 'status';
    $('#studioStatus').textContent = next === 'published'
      ? `"${media.title}" diterbitkan dan tampil di katalog.`
      : `"${media.title}" dikembalikan jadi draft.`;
  } catch (error) {
    $('#studioStatus').className = 'status is-error';
    $('#studioStatus').textContent = error.message;
    setBusy(button, false);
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
document.querySelectorAll('.chip').forEach((button) => {
  button.addEventListener('click', () => {
    activeType = button.dataset.type;
    document.querySelectorAll('.chip').forEach((b) => b.classList.toggle('is-active', b === button));
    loadCatalog(1);
  });
});
$('#sortSelect').addEventListener('change', (event) => {
  activeSort = event.target.value;
  loadCatalog(1);
});
$('#detailClose').addEventListener('click', () => $('#detailDialog').close());
$('#detailDialog').addEventListener('close', () => window.scrollTo(0, detailScrollY));
$('#detailDialog').addEventListener('click', (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});
function markNavType(type) {
  document.querySelectorAll('.nav-button[data-nav-type]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.navType === type);
  });
  const home = document.querySelector('.nav-button[data-view="catalog"]');
  if (home) home.classList.toggle('is-active', type === 'all');
  document.querySelectorAll('.bottom-item[data-nav-type]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.navType === type);
  });
}
document.querySelectorAll('[data-nav-type]').forEach((button) => {
  button.addEventListener('click', () => {
    activeType = button.dataset.navType;
    markNavType(activeType);
    document.querySelectorAll('.chip').forEach((b) => b.classList.toggle('is-active', b.dataset.type === activeType));
    showView('catalog');
    loadCatalog(1);
  });
});
$('#profileButton')?.addEventListener('click', () => {
  const dropdown = $('#profileDropdown');
  dropdown.hidden = !dropdown.hidden;
  $('#profileButton').setAttribute('aria-expanded', String(!dropdown.hidden));
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('#profileMenu')) {
    const dropdown = $('#profileDropdown');
    if (dropdown) dropdown.hidden = true;
  }
});
$('#menuProfile')?.addEventListener('click', () => { $('#profileDropdown').hidden = true; showView('profile'); });
$('#menuStudio')?.addEventListener('click', () => { $('#profileDropdown').hidden = true; showView('studio'); });
$('#menuCatalog')?.addEventListener('click', () => { $('#profileDropdown').hidden = true; showView('catalog'); });
$('#profileStudio')?.addEventListener('click', () => showView('studio'));
$('#profileCatalog')?.addEventListener('click', () => showView('catalog'));
window.addEventListener('scroll', () => {
  document.querySelector('.topbar')?.classList.toggle('is-scrolled', window.scrollY > 40);
}, { passive: true });
$('#searchToggle')?.addEventListener('click', () => {
  const form = $('#searchForm');
  form.classList.toggle('is-open');
  if (form.classList.contains('is-open')) $('#searchTitle').focus();
});
$('#guestButton')?.addEventListener('click', () => {
  const dropdown = $('#guestDropdown');
  dropdown.hidden = !dropdown.hidden;
  $('#guestButton').setAttribute('aria-expanded', String(!dropdown.hidden));
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('#guestMenu')) {
    const dropdown = $('#guestDropdown');
    if (dropdown) dropdown.hidden = true;
  }
});
$('#guestCatalog')?.addEventListener('click', () => { $('#guestDropdown').hidden = true; showView('catalog'); });
$('#footerLogin')?.addEventListener('click', () => { showView('auth'); showAuthTab('login'); });
$('#footerRegister')?.addEventListener('click', () => { showView('auth'); showAuthTab('register'); });
$('#footerProfile')?.addEventListener('click', () => showView(currentUser ? 'profile' : 'auth'));
$('#promoClose')?.addEventListener('click', () => { $('#accountPromo').hidden = true; });
$('#authClose')?.addEventListener('click', () => showView('catalog'));
$('#switchRegister')?.addEventListener('click', () => showAuthTab('register'));
$('#switchLogin')?.addEventListener('click', () => showAuthTab('login'));
document.querySelectorAll('[data-eye]').forEach((button) => {
  button.addEventListener('click', () => {
    const input = button.parentElement.querySelector('input');
    input.type = input.type === 'password' ? 'text' : 'password';
  });
});
$('#bottomLibrary')?.addEventListener('click', () => showView(currentUser ? 'profile' : 'auth'));
$('#promoRegister')?.addEventListener('click', () => { showView('auth'); showAuthTab('register'); });
$('#promoLogin')?.addEventListener('click', () => { showView('auth'); showAuthTab('login'); });
$('#prevPage').addEventListener('click', () => loadCatalog(catalogPage - 1));
$('#nextPage').addEventListener('click', () => loadCatalog(catalogPage + 1));
$('#studioForm').addEventListener('submit', handleStudioSubmit);
$('#studioCancel').addEventListener('click', resetStudioForm);
$('#refreshStudio').addEventListener('click', loadStudio);
$('#studioSearch')?.addEventListener('input', () => loadStudio());
document.querySelectorAll('[data-studio-type]').forEach((button) => {
  button.addEventListener('click', () => {
    studioType = button.dataset.studioType;
    document.querySelectorAll('[data-studio-type]').forEach((b) => b.classList.toggle('is-active', b === button));
    loadStudio();
  });
});

restoreSession().then(() => loadCatalog());
