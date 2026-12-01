import { LANGS, LOCALES, STRINGS } from './i18n.js';

const $ = (id) => document.getElementById(id);

const KIND_META = {
  live: { headKey: 'head.live', detailKey: 'detail.live', action: true },
  movie: { headKey: 'head.movie', detailKey: 'detail.movie', action: true },
  series: { headKey: 'head.series', detailKey: 'detail.series', action: false },
};

function applyLanguage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = t(node.dataset.i18n);
  }
  for (const node of document.querySelectorAll('[data-i18n-html]')) {
    node.innerHTML = t(node.dataset.i18nHtml);
  }
  for (const node of document.querySelectorAll('[data-i18n-ph]')) {
    node.placeholder = t(node.dataset.i18nPh);
  }
  if (el.langSwitch) el.langSwitch.setAttribute('aria-label', t('lang.label'));
  for (const button of el.langButtons) {
    button.classList.toggle('active', button.dataset.lang === lang);
  }
  applyTheme();
}

/* ---------- tema ---------- */

const THEME_KEY = 'iptv-theme';
const THEME_ORDER = ['auto', 'light', 'dark'];
const THEME_ICON = { auto: '◐', light: '☀', dark: '🌙' };

let themeMode = 'auto';
try {
  const saved = localStorage.getItem(THEME_KEY);
  if (THEME_ORDER.includes(saved)) themeMode = saved;
} catch {}

function resolvedTheme() {
  if (themeMode !== 'auto') return themeMode;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme() {
  document.documentElement.dataset.theme = resolvedTheme();
  if (!el.themeBtn) return;
  const label = t(`theme.${themeMode}`);
  el.themeBtn.title = label;
  el.themeBtn.setAttribute('aria-label', label);
  el.themeBtn.dataset.mode = themeMode;
  el.themeIcon.textContent = THEME_ICON[themeMode];
}

async function setLanguage(next) {
  if (!LANGS.includes(next) || next === lang) return;
  lang = next;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {}
  if (!el.catNamesModal.hidden) closeCategoryNames();
  if (!el.modal.hidden) closeCategoryModal();
  applyLanguage();
  updateCatSummary();
  const source = activeSource();
  if (!source) {
    renderSources();
    return;
  }
  renderSources();
  renderSourceChips(source);
  renderTabs(source);
  renderKindToggles(source);
  renderTableHead();
  await Promise.all([loadCategories(), loadChannels()]).catch((error) => toast(error.message));
}

const KIND_ORDER = ['live', 'movie', 'series'];

const LANG_KEY = 'iptv-lang';
let storedLang = 'es';
try {
  storedLang = localStorage.getItem(LANG_KEY) || 'es';
} catch {}
let lang = LANGS.includes(storedLang) ? storedLang : 'es';

function t(key, vars) {
  const template = STRINGS[lang]?.[key] ?? STRINGS.es[key] ?? key;
  return String(template).replace(/\{(\w+)\}/g, (match, name) =>
    vars && name in vars ? String(vars[name]) : match
  );
}

const locale = () => LOCALES[lang] || LOCALES.es;
const kindLabel = (kind) => t(`kind.${kind}`);

const state = {
  sources: [],
  activeId: null,
  kind: 'live',
  categories: [],
  page: 0,
  limit: 100,
  total: 0,
  q: '',
  category: '',
};

const el = {
  themeBtn: $('btn-theme'),
  themeIcon: $('theme-icon'),
  version: $('app-version'),
  langSwitch: $('lang-switch'),
  langButtons: [...document.querySelectorAll('#lang-switch button[data-lang]')],
  form: $('conn-form'),
  name: $('f-name'),
  url: $('f-url'),
  user: $('f-user'),
  pass: $('f-pass'),
  kinds: { live: $('k-live'), movie: $('k-movie'), series: $('k-series') },
  kindCounts: { live: $('k-live-count'), movie: $('k-movie-count'), series: $('k-series-count') },
  test: $('btn-test'),
  save: $('btn-save'),
  testResult: $('test-result'),
  sourceList: $('source-list'),
  listsEmpty: $('lists-empty'),
  emptyState: $('empty-state'),
  panel: $('channel-panel'),
  tabs: $('tabs'),
  sKinds: $('s-kinds'),
  loadCats: $('btn-load-cats'),
  formCats: $('form-cats'),
  formOrderHint: $('cat-order-hint'),
  catSummary: $('cat-summary'),
  catsBtn: $('btn-cats'),
  modal: $('cat-modal'),
  modalCats: $('modal-cats'),
  modalCancel: $('modal-cancel'),
  modalApply: $('modal-apply'),
  catNamesBtn: $('btn-cat-names'),
  catNamesModal: $('cat-names-modal'),
  catNamesList: $('cat-names-list'),
  catNamesHint: $('cat-names-hint'),
  catNamesCancel: $('cat-names-cancel'),
  catNamesSave: $('cat-names-save'),
  sName: $('s-name'),
  sHost: $('s-host'),
  sChips: $('s-chips'),
  sCount: $('s-count'),
  sync: $('btn-sync'),
  m3u: $('btn-m3u'),
  json: $('btn-json'),
  del: $('btn-delete'),
  search: $('f-search'),
  category: $('f-category'),
  tableHead: $('table-head'),
  rows: $('channel-rows'),
  rowsEmpty: $('rows-empty'),
  prev: $('btn-prev'),
  next: $('btn-next'),
  pageInfo: $('page-info'),
  toast: $('toast'),
};

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);
}

function dateLabel(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(locale(), { day: '2-digit', month: 'short', year: 'numeric' });
}

let toastTimer;
function toast(message) {
  el.toast.textContent = message;
  el.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.hidden = true;
  }, 3200);
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Error ${response.status}`);
  return data;
}

function setBusy(button, busy, label) {
  if (busy) {
    button.dataset.label = button.textContent;
    button.disabled = true;
    button.innerHTML = `<span class="spinner"></span> ${esc(label || t('busy'))}`;
  } else {
    button.disabled = false;
    button.textContent = button.dataset.label || button.textContent;
  }
}

function selectedKinds() {
  return KIND_ORDER.filter((kind) => el.kinds[kind].checked);
}

/* ---------- selector de categorías ---------- */

function orderedCategories(items, selected) {
  if (!Array.isArray(selected) || !selected.length) return items;
  const position = new Map(selected.map((id, index) => [String(id), index]));
  const rank = (category) => {
    const value = position.get(String(category.categoryId));
    return value === undefined ? Number.MAX_SAFE_INTEGER : value;
  };
  return [...items].sort((a, b) => rank(a) - rank(b));
}

function updateMoveButtons(container) {
  for (const list of container.querySelectorAll('.cat-list')) {
    const items = [...list.querySelectorAll('.cat-item')];
    items.forEach((item, index) => {
      const up = item.querySelector('.cat-move button[data-move="-1"]');
      const down = item.querySelector('.cat-move button[data-move="1"]');
      if (up) up.disabled = index === 0;
      if (down) down.disabled = index === items.length - 1;
    });
  }
}

// Desplazamiento automático al arrastrar cerca del borde de la lista.
const DRAG_EDGE = 40; // franja en px, desde cada borde, donde empieza el desplazamiento
const DRAG_MAX_STEP = 18; // px por fotograma con el puntero pegado al borde

function dragScrollStep(list, y) {
  const rect = list.getBoundingClientRect();
  const inside = y >= rect.top - 4 && y <= rect.bottom + 4;
  if (!inside) return 0;
  if (y < rect.top + DRAG_EDGE) {
    const depth = Math.min(1, (rect.top + DRAG_EDGE - y) / DRAG_EDGE);
    return -Math.max(1, Math.round(depth * DRAG_MAX_STEP));
  }
  if (y > rect.bottom - DRAG_EDGE) {
    const depth = Math.min(1, (y - (rect.bottom - DRAG_EDGE)) / DRAG_EDGE);
    return Math.max(1, Math.round(depth * DRAG_MAX_STEP));
  }
  return 0;
}

// Mantiene la fila arrastrada bajo el puntero mientras la lista se desplaza sola.
// Búsqueda binaria por la mitad de cada fila: no recorre las 399 filas en cada fotograma.
function placeDraggedRow(list, y, item) {
  const rows = [...list.children].filter((row) => row.classList.contains('cat-item'));
  const pos = rows.indexOf(item);
  const others = rows.filter((row) => row !== item);
  if (!others.length) return;

  let lo = 0;
  let hi = others.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const rect = others[mid].getBoundingClientRect();
    if (rect.top + rect.height / 2 <= y) lo = mid + 1;
    else hi = mid;
  }
  if (pos === lo) return;
  list.insertBefore(item, others[lo] || null);
}

// Un solo listener por contenedor: mueve la fila arriba o abajo sin marcar la casilla.
function wirePickerOrder(container) {
  let dragged = null;
  let dragPoint = null; // { list, y } del último dragover sobre la lista
  let scrollFrame = 0;

  function stopAutoScroll() {
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    dragPoint = null;
  }

  function autoScrollTick() {
    scrollFrame = 0;
    if (!dragged || !dragPoint) return;
    const { list, y } = dragPoint;
    if (!container.contains(list)) return;
    const step = dragScrollStep(list, y);
    if (step) {
      const before = list.scrollTop;
      list.scrollTop = before + step;
      if (list.scrollTop !== before) placeDraggedRow(list, y, dragged);
    }
    scrollFrame = requestAnimationFrame(autoScrollTick);
  }

  container.addEventListener('click', (event) => {
    const button = event.target.closest('.cat-move button');
    if (!button || !container.contains(button)) return;
    const item = button.closest('.cat-item');
    const list = item?.parentElement;
    if (!list) return;
    const direction = Number(button.dataset.move);
    const target = direction < 0 ? item.previousElementSibling : item.nextElementSibling;
    if (!target) return;
    if (direction < 0) list.insertBefore(item, target);
    else list.insertBefore(target, item);
    updateMoveButtons(container);
    const again = item.querySelector(`.cat-move button[data-move="${direction}"]`);
    if (again && !again.disabled) again.focus();
  });

  // Arrastrar con el ratón: la fila se mueve al pasar por encima de otra.
  container.addEventListener('dragstart', (event) => {
    const item = event.target.closest?.('.cat-item');
    if (!item || !container.contains(item)) return;
    dragged = item;
    item.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', item.querySelector('input')?.value || '');
  });

  container.addEventListener('dragover', (event) => {
    if (!dragged) return;
    const list = event.target.closest?.('.cat-list');
    dragPoint = list && container.contains(list) ? { list, y: event.clientY } : null;
    if (dragPoint) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      if (!scrollFrame) scrollFrame = requestAnimationFrame(autoScrollTick);
    }

    const over = event.target.closest?.('.cat-item');
    if (!over || over === dragged || over.parentElement !== dragged.parentElement) return;
    const rect = over.getBoundingClientRect();
    const after = event.clientY > rect.top + rect.height / 2;
    over.parentElement.insertBefore(dragged, after ? over.nextSibling : over);
    updateMoveButtons(container);
  });

  container.addEventListener('drop', (event) => {
    if (dragged) event.preventDefault();
  });

  container.addEventListener('dragend', () => {
    stopAutoScroll();
    if (!dragged) return;
    dragged.classList.remove('dragging');
    dragged = null;
    updateMoveButtons(container);
  });
}

function buildPicker(container, categories, preselect) {
  container.innerHTML = '';
  for (const kind of KIND_ORDER) {
    const group = categories?.[kind];
    if (!group) continue;

    if (group.ok === false) {
      container.insertAdjacentHTML(
        'beforeend',
        `<p class="hint err">${esc(kindLabel(kind))}: ${esc(group.error)}</p>`
      );
      continue;
    }

    const selected = Array.isArray(preselect?.[kind]) ? preselect[kind] : null;
    const items = orderedCategories(group.items || [], selected);
    const wrap = document.createElement('div');
    wrap.className = 'cat-group';
    wrap.dataset.kind = kind;
    wrap.innerHTML = `
      <div class="cat-group-head">
        <strong>${esc(kindLabel(kind))}</strong>
        <span class="muted" data-total="1">${items.length}</span>
        <button type="button" class="linklike" data-all="1">${esc(t('cats.all'))}</button>
        <button type="button" class="linklike" data-none="1">${esc(t('cats.none'))}</button>
      </div>
      <div class="cat-list">
        ${items
          .map(
            (category) => `
          <div class="cat-item" draggable="true">
            <label>
              <input type="checkbox" value="${esc(category.categoryId)}"
                ${selected ? (selected.includes(category.categoryId) ? 'checked' : '') : 'checked'} />
              <span>${esc(category.categoryName || t('cats.unnamed'))}</span>
            </label>
            <span class="cat-move">
              <button type="button" class="icon-btn" data-move="-1" title="Subir"
                      aria-label="Subir categoría">▲</button>
              <button type="button" class="icon-btn" data-move="1" title="Bajar"
                      aria-label="Bajar categoría">▼</button>
            </span>
          </div>`
          )
          .join('')}
      </div>`;

    wrap.querySelector('.cat-group-head').addEventListener('click', (event) => {
      const action = event.target.dataset;
      if (action.all) wrap.querySelectorAll('.cat-item input').forEach((input) => (input.checked = true));
      if (action.none) wrap.querySelectorAll('.cat-item input').forEach((input) => (input.checked = false));
    });

    container.appendChild(wrap);
  }

  if (!container.children.length) {
    container.innerHTML = `<p class="hint">${esc(t('cats.empty'))}</p>`;
  }
  updateMoveButtons(container);
}

function collectPicker(container) {
  const selection = {};
  for (const wrap of container.querySelectorAll('.cat-group')) {
    selection[wrap.dataset.kind] = [...wrap.querySelectorAll('.cat-item input:checked')].map(
      (input) => input.value
    );
  }
  return selection;
}

function pickerTotals(container) {
  const totals = {};
  for (const wrap of container.querySelectorAll('.cat-group')) {
    totals[wrap.dataset.kind] = {
      total: wrap.querySelectorAll('.cat-item input').length,
      checked: wrap.querySelectorAll('.cat-item input:checked').length,
    };
  }
  return totals;
}

function updateCatSummary() {
  if (el.formCats.hidden) {
    el.catSummary.textContent = t('form.catsAll');
    return;
  }
  const totals = pickerTotals(el.formCats);
  const parts = Object.entries(totals).map(([kind, item]) =>
    t('cats.part', { kind: kindLabel(kind), checked: item.checked, total: item.total })
  );
  el.catSummary.textContent = parts.length
    ? t('cats.summary', { parts: parts.join(' · ') })
    : t('form.catsAll');
}

function firstEmptyKind(selection) {
  for (const kind of Object.keys(selection)) {
    if (!selection[kind].length) return kindLabel(kind);
  }
  return null;
}

async function loadFormCategories() {
  const baseUrl = el.url.value.trim();
  const username = el.user.value.trim();
  const password = el.pass.value;
  const kinds = selectedKinds();

  if (!baseUrl || !username || !password) {
    toast(t('toast.creds'));
    return;
  }
  if (!kinds.length) {
    toast(t('toast.pickKind'));
    return;
  }

  const label = el.loadCats.textContent;
  el.loadCats.textContent = t('loading');
  el.loadCats.disabled = true;
  try {
    const data = await api('/api/categories', {
      method: 'POST',
      body: JSON.stringify({ baseUrl, username, password, kinds }),
    });
    el.formCats.hidden = false;
    el.formOrderHint.hidden = false;
    buildPicker(el.formCats, data.categories, null);
    updateCatSummary();
  } catch (error) {
    toast(error.message);
  } finally {
    el.loadCats.textContent = label;
    el.loadCats.disabled = false;
  }
}

async function openCategoryModal() {
  const source = activeSource();
  if (!source) return;

  el.modal.hidden = false;
  el.modalCats.innerHTML = `<p class="hint">${esc(t('cats.loading'))}</p>`;
  el.modalApply.disabled = true;
  try {
    const data = await api('/api/categories', {
      method: 'POST',
      body: JSON.stringify({ sourceId: source.id }),
    });
    buildPicker(el.modalCats, data.categories, source.selection);
    el.modalApply.disabled = false;
  } catch (error) {
    el.modalCats.innerHTML = `<p class="hint err">${esc(error.message)}</p>`;
    toast(error.message);
  }
}

function closeCategoryModal() {
  el.modal.hidden = true;
  el.modalCats.innerHTML = '';
  el.modalApply.disabled = false;
}

async function applyCategorySelection() {
  const source = activeSource();
  if (!source) return;
  if (!el.modalCats.querySelector('.cat-group')) {
    toast(t('cats.wait'));
    return;
  }

  const selection = collectPicker(el.modalCats);
  const kinds = Object.keys(selection);
  if (!kinds.length) {
    toast(t('cats.noSelection'));
    return;
  }
  const empty = firstEmptyKind(selection);
  if (empty) {
    toast(t('cats.needOne', { kind: empty }));
    return;
  }

  setBusy(el.modalApply, true, t('updating'));
  try {
    const result = await api(`/api/sources/${source.id}/sync`, {
      method: 'POST',
      body: JSON.stringify({ kinds, selection }),
    });
    toast(t('toast.updated', { summary: resultsSummary(result.results) }));
    closeCategoryModal();
    await loadSources(source.id);
  } catch (error) {
    toast(error.message);
  } finally {
    setBusy(el.modalApply, false);
  }
}

function resultsSummary(results) {
  const parts = [];
  for (const kind of KIND_ORDER) {
    const result = results?.[kind];
    if (!result) continue;
    if (result.ok) parts.push(`${result.items} ${kindLabel(kind).toLowerCase()}`);
    else parts.push(`${kindLabel(kind)}: ${result.error}`);
  }
  return parts.join(' · ');
}

/* ---------- conexión ---------- */

function accountHtml(data) {
  const rows = [
    [t('account.status'), data.user.status || '—'],
    [t('account.expires'), dateLabel(data.user.expDate)],
    [t('account.connections'), `${data.user.activeConnections} / ${data.user.maxConnections}`],
    [t('account.formats'), (data.user.formats || []).join(', ') || '—'],
    [t('account.timezone'), data.server.timezone || '—'],
  ];
  return rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
}

async function testConnection() {
  const baseUrl = el.url.value.trim();
  const username = el.user.value.trim();
  const password = el.pass.value;
  el.testResult.hidden = false;

  if (!baseUrl || !username || !password) {
    el.testResult.className = 'test-result err';
    el.testResult.textContent = t('test.need');
    return;
  }

  setBusy(el.test, true, t('testing'));
  try {
    const data = await api('/api/account', {
      method: 'POST',
      body: JSON.stringify({ baseUrl, username, password }),
    });
    const expired = data.user.expired;
    el.testResult.className = expired ? 'test-result err' : 'test-result ok';
    el.testResult.innerHTML = `
      <strong>${esc(expired ? t('test.inactive') : t('test.ok'))}</strong>
      <dl>${accountHtml(data)}</dl>`;
  } catch (error) {
    el.testResult.className = 'test-result err';
    el.testResult.textContent = error.message;
  } finally {
    setBusy(el.test, false);
  }
}

async function saveList(event) {
  event.preventDefault();
  const baseUrl = el.url.value.trim();
  const username = el.user.value.trim();
  const password = el.pass.value;
  const name = el.name.value.trim();
  const kinds = selectedKinds();

  if (!baseUrl || !username || !password) {
    toast(t('toast.creds'));
    return;
  }
  if (!kinds.length) {
    toast(t('toast.pickKindFull'));
    return;
  }

  let selection = null;
  if (!el.formCats.hidden) {
    const picked = collectPicker(el.formCats);
    const empty = firstEmptyKind(picked);
    if (empty) {
      toast(t('cats.needOne', { kind: empty }));
      return;
    }
    selection = {};
    for (const kind of kinds) {
      if (picked[kind]) selection[kind] = picked[kind];
    }
  }

  setBusy(el.save, true, t('downloading'));
  try {
    const created = await api('/api/sources', {
      method: 'POST',
      body: JSON.stringify({ name, baseUrl, username, password, kinds, selection }),
    });
    toast(t('toast.saved', { summary: resultsSummary(created.results) }));
    el.pass.value = '';
    resetFormPicker();
    await loadSources(created.id);
  } catch (error) {
    toast(error.message);
  } finally {
    setBusy(el.save, false);
  }
}

/* ---------- listas ---------- */

function renderSources() {
  el.sourceList.innerHTML = '';
  el.listsEmpty.hidden = state.sources.length > 0;

  for (const source of state.sources) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'source-item' + (source.id === state.activeId ? ' active' : '');
    const expired = String(source.status || '').toLowerCase() !== 'active';
    const counts = source.counts || { live: 0, movie: 0, series: 0 };
    button.innerHTML = `
      <span class="dot ${expired ? 'off' : ''}"></span>
      <span class="meta">
        <strong>${esc(source.name)}</strong>
        <small>${esc(t('source.counts', { live: counts.live, movie: counts.movie, series: counts.series }))}</small>
      </span>`;
    button.addEventListener('click', () => selectSource(source.id));
    el.sourceList.appendChild(button);
  }
}

function activeSource() {
  return state.sources.find((s) => s.id === state.activeId) || null;
}

function savedKindsOf(source) {
  if (!source?.counts) return [];
  return KIND_ORDER.filter((kind) => (source.counts[kind] || 0) > 0);
}

async function loadSources(selectId) {
  const data = await api('/api/sources');
  state.sources = data.items;
  if (selectId) state.activeId = selectId;
  if (!state.activeId && state.sources.length) state.activeId = state.sources[0].id;
  renderSources();

  if (state.activeId) {
    await selectSource(state.activeId, { keepView: true });
  } else {
    el.panel.hidden = true;
    el.emptyState.hidden = false;
  }
}

function renderSourceChips(source) {
  const expired = String(source.status || '').toLowerCase() !== 'active';
  const counts = source.counts || { live: 0, movie: 0, series: 0 };
  el.sChips.innerHTML = [
    expired
      ? `<span class="chip err">${esc(t('chip.inactive'))}</span>`
      : `<span class="chip ok">${esc(t('chip.active'))}</span>`,
    `<span class="chip">${esc(
      t('chip.expires', {
        date: dateLabel(source.expDate ? new Date(source.expDate * 1000).toISOString() : null),
      })
    )}</span>`,
    `<span class="chip">${esc(t('chip.connections', { n: source.maxConnections || 0 }))}</span>`,
    counts.live ? `<span class="chip">${esc(t('chip.tv', { n: counts.live }))}</span>` : '',
    counts.movie ? `<span class="chip">${esc(t('chip.movies', { n: counts.movie }))}</span>` : '',
    counts.series ? `<span class="chip">${esc(t('chip.series', { n: counts.series }))}</span>` : '',
  ].join('');
}

function renderTabs(source) {
  const kinds = savedKindsOf(source);
  if (!kinds.includes(state.kind)) state.kind = kinds[0] || 'live';

  el.tabs.innerHTML = '';
  for (const kind of kinds) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.role = 'tab';
    tab.className = 'tab' + (kind === state.kind ? ' active' : '');
    tab.setAttribute('aria-selected', String(kind === state.kind));
    tab.innerHTML = `${esc(kindLabel(kind))} <span class="tab-count">${source.counts[kind]}</span>`;
    tab.addEventListener('click', () => {
      if (state.kind === kind) return;
      state.kind = kind;
      state.page = 0;
      state.q = '';
      state.category = '';
      el.search.value = '';
      renderTabs(source);
      renderTableHead();
      Promise.all([loadCategories(), loadChannels()]).catch((error) => toast(error.message));
    });
    el.tabs.appendChild(tab);
  }
}

function renderKindToggles(source) {
  el.sKinds.innerHTML = '';
  for (const kind of KIND_ORDER) {
    const count = source.counts?.[kind] || 0;
    const label = document.createElement('label');
    label.className = 'kind-chip';
    label.innerHTML = `
      <input type="checkbox" value="${kind}" ${count > 0 ? 'checked' : ''} />
      <span>${esc(kindLabel(kind))}</span>
      ${count > 0 ? `<small>${count}</small>` : `<small class="add">${esc(t('kind.add'))}</small>`}`;
    el.sKinds.appendChild(label);
  }
}

function checkedSourceKinds() {
  return [...el.sKinds.querySelectorAll('input:checked')].map((input) => input.value);
}

function renderTableHead() {
  const meta = KIND_META[state.kind];
  el.tableHead.innerHTML = `
    <tr>
      <th class="col-num">${esc(t('table.num'))}</th>
      <th>${esc(t(meta.headKey))}</th>
      <th>${esc(t('table.category'))}</th>
      <th class="col-detail">${esc(t(meta.detailKey))}</th>
      ${meta.action ? `<th class="col-url">${esc(t('table.stream'))}</th>` : ''}
    </tr>`;
}

async function selectSource(id, { keepView = false } = {}) {
  state.activeId = id;
  if (!keepView) {
    state.page = 0;
    state.q = '';
    state.category = '';
    el.search.value = '';
  }
  renderSources();

  const source = activeSource();
  if (!source) return;

  el.emptyState.hidden = true;
  el.panel.hidden = false;
  el.sName.textContent = source.name;
  el.sHost.textContent = source.baseUrl;

  renderSourceChips(source);

  el.m3u.href = `/api/sources/${id}/export.m3u`;
  el.json.href = `/api/sources/${id}/export.json`;

  renderTabs(source);
  renderKindToggles(source);
  renderTableHead();
  await Promise.all([loadCategories(), loadChannels()]);
}

async function loadCategories() {
  const data = await api(`/api/sources/${state.activeId}/categories?kind=${state.kind}`);
  state.categories = data.items;
  el.category.innerHTML =
    `<option value="">${esc(t('filter.all'))}</option>` +
    data.items
      .map(
        (c) =>
          `<option value="${esc(c.categoryId)}">${esc(c.categoryName || t('cats.unnamed'))} (${c.count})</option>`
      )
      .join('');
  el.category.value = state.category;
}

function detailCell(item) {
  if (state.kind === 'live') return item.epgId || '—';
  if (state.kind === 'movie') return item.container || '—';
  return item.rating ? `${item.rating} ★` : '—';
}

function rowHtml(item) {
  const icon = item.icon
    ? `<img src="${esc(item.icon)}" alt="" loading="lazy" onerror="this.style.display='none'" />`
    : `<span class="ph">${esc((item.name || '?').slice(0, 2).toUpperCase())}</span>`;

  const action = KIND_META[state.kind].action
    ? `<td class="col-url"><button class="copy" data-url="${esc(item.url)}" type="button">${esc(t('table.copy'))}</button></td>`
    : '';

  const tooltip = esc(item.plot || item.name || '').slice(0, 240);
  const title = item.customName
    ? t('row.original', { name: esc(item.originalName || '') }).slice(0, 240)
    : tooltip;

  return `
    <tr>
      <td class="col-num">${esc(item.num)}</td>
      <td>
        <div class="channel-name">
          ${icon}
          <strong class="${item.customName ? 'renamed' : ''}" title="${title}">${esc(item.name)}</strong>
          <button type="button" class="icon-btn rename" title="Editar nombre"
                  data-stream="${esc(item.streamId)}" data-name="${esc(item.name)}"
                  data-original="${esc(item.originalName || item.name)}">✎</button>
        </div>
      </td>
      <td class="muted">${esc(item.categoryName || '—')}</td>
      <td class="col-detail detail">${esc(detailCell(item))}</td>
      ${action}
    </tr>`;
}

async function loadChannels() {
  if (!state.activeId) return;
  const params = new URLSearchParams({
    kind: state.kind,
    limit: String(state.limit),
    offset: String(state.page * state.limit),
  });
  if (state.q) params.set('q', state.q);
  if (state.category) params.set('category', state.category);

  const columns = KIND_META[state.kind].action ? 5 : 4;
  el.rows.innerHTML = `<tr><td colspan="${columns}" class="hint" style="padding:18px">${esc(t('loading'))}</td></tr>`;

  try {
    const data = await api(`/api/sources/${state.activeId}/channels?${params}`);
    state.total = data.total;
    el.rows.innerHTML = data.items.map(rowHtml).join('');
    el.rowsEmpty.hidden = data.items.length > 0;

    const pages = Math.max(1, Math.ceil(data.total / state.limit));
    el.pageInfo.textContent = t('pager.page', { page: state.page + 1, pages });
    el.sCount.textContent = t('count.items', {
      n: data.total.toLocaleString(locale()),
      kind: kindLabel(state.kind).toLowerCase(),
    });
    el.prev.disabled = state.page === 0;
    el.next.disabled = state.page + 1 >= pages;
  } catch (error) {
    el.rows.innerHTML = '';
    toast(error.message);
  }
}

/* ---------- acciones ---------- */

let searchTimer;
el.search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.q = el.search.value.trim();
    state.page = 0;
    loadChannels();
  }, 250);
});

el.category.addEventListener('change', () => {
  state.category = el.category.value;
  state.page = 0;
  loadChannels();
});

el.prev.addEventListener('click', () => {
  if (state.page > 0) {
    state.page -= 1;
    loadChannels();
  }
});

el.next.addEventListener('click', () => {
  if ((state.page + 1) * state.limit < state.total) {
    state.page += 1;
    loadChannels();
  }
});

el.sync.addEventListener('click', async () => {
  const kinds = checkedSourceKinds();
  if (!kinds.length) {
    toast(t('toast.pickKindFull'));
    return;
  }
  setBusy(el.sync, true, t('loading'));
  try {
    const result = await api(`/api/sources/${state.activeId}/sync`, {
      method: 'POST',
      body: JSON.stringify({ kinds }),
    });
    toast(t('toast.updated', { summary: resultsSummary(result.results) }));
    await loadSources(state.activeId);
  } catch (error) {
    toast(error.message);
  } finally {
    setBusy(el.sync, false);
  }
});

el.del.addEventListener('click', async () => {
  const source = activeSource();
  if (!source) return;
  if (!confirm(t('confirm.delete', { name: source.name }))) return;
  try {
    await api(`/api/sources/${source.id}`, { method: 'DELETE' });
    state.activeId = null;
    await loadSources();
    if (!state.sources.length) {
      el.panel.hidden = true;
      el.emptyState.hidden = false;
    }
    toast(t('toast.deleted'));
  } catch (error) {
    toast(error.message);
  }
});

async function startChannelRename(button) {
  const cell = button.parentElement;
  const strong = cell?.querySelector('strong');
  if (!strong || cell.querySelector('input')) return;

  const previous = strong.textContent;
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'rename-input';
  input.maxLength = 120;
  input.value = previous;
  let finished = false;

  strong.hidden = true;
  button.hidden = true;
  cell.appendChild(input);
  input.focus();
  input.select();

  const finish = async (save) => {
    if (finished) return;
    finished = true;
    const value = input.value.trim();
    input.remove();
    strong.hidden = false;
    button.hidden = false;
    if (!save || !value || value === previous) return;

    const customName = value === button.dataset.original ? '' : value;
    try {
      const data = await api(
        `/api/sources/${state.activeId}/channels/${state.kind}/${encodeURIComponent(button.dataset.stream)}`,
        { method: 'PATCH', body: JSON.stringify({ customName }) }
      );
      strong.textContent = data.name;
      strong.classList.toggle('renamed', Boolean(data.customName));
      strong.title = data.customName
        ? t('row.original', { name: data.originalName || '' })
        : '';
      button.dataset.name = data.name;
      toast(t(data.customName ? 'toast.nameSaved' : 'toast.nameRestored'));
    } catch (error) {
      strong.textContent = previous;
      toast(error.message);
    }
  };

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      finish(true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      finish(false);
    }
  });
  input.addEventListener('blur', () => finish(true));
}

/* ---------- nombres de categorías ---------- */

async function openCategoryNames() {
  const source = activeSource();
  if (!source) return;

  const kind = state.kind;
  el.catNamesModal.hidden = false;
  el.catNamesHint.textContent = t('modal.names.hint', { kind: kindLabel(kind) });
  el.catNamesList.innerHTML = `<p class="hint">${esc(t('loading'))}</p>`;
  el.catNamesSave.disabled = true;

  try {
    const data = await api(`/api/sources/${source.id}/categories?kind=${kind}`);
    if (!data.items.length) {
      el.catNamesList.innerHTML = `<p class="hint">${esc(t('names.none'))}</p>`;
      return;
    }
    el.catNamesList.innerHTML = data.items
      .map(
        (category) => `
        <label class="name-row" data-id="${esc(category.categoryId)}"
               data-original="${esc(category.originalName || '')}">
          <input type="text" maxlength="120" value="${esc(category.categoryName || '')}" />
          <span class="muted">${esc(
            category.customName
              ? t('names.edited', { original: category.originalName || '' })
              : t('names.count', { n: category.count })
          )}</span>
        </label>`
      )
      .join('');
    el.catNamesSave.disabled = false;
  } catch (error) {
    el.catNamesList.innerHTML = `<p class="hint err">${esc(error.message)}</p>`;
  }
}

function closeCategoryNames() {
  el.catNamesModal.hidden = true;
  el.catNamesList.innerHTML = '';
  el.catNamesSave.disabled = false;
}

async function saveCategoryNames() {
  const source = activeSource();
  if (!source) return;

  const changes = [...el.catNamesList.querySelectorAll('.name-row')]
    .map((row) => {
      const input = row.querySelector('input');
      return {
        id: row.dataset.id,
        original: row.dataset.original,
        value: input.value.trim(),
        previous: input.defaultValue,
      };
    })
    .filter((change) => change.value !== change.previous);

  if (!changes.length) {
    closeCategoryNames();
    toast(t('names.noChanges'));
    return;
  }

  setBusy(el.catNamesSave, true, t('saving'));
  try {
    for (const change of changes) {
      await api(
        `/api/sources/${source.id}/categories/${state.kind}/${encodeURIComponent(change.id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            customName: change.value === change.original ? '' : change.value,
          }),
        }
      );
    }
    closeCategoryNames();
    await Promise.all([loadCategories(), loadChannels()]);
    toast(
      changes.length === 1
        ? t('names.renamedOne')
        : t('names.renamedMany', { n: changes.length })
    );
  } catch (error) {
    toast(error.message);
  } finally {
    setBusy(el.catNamesSave, false);
  }
}

el.rows.addEventListener('click', async (event) => {
  const renameButton = event.target.closest('.rename');
  if (renameButton) {
    startChannelRename(renameButton);
    return;
  }

  const button = event.target.closest('.copy');
  if (!button) return;
  try {
    await navigator.clipboard.writeText(button.dataset.url);
    toast(t('toast.urlCopied'));
  } catch {
    toast(t('toast.urlFail'));
  }
});

function resetFormPicker() {
  el.formCats.hidden = true;
  el.formCats.innerHTML = '';
  el.formOrderHint.hidden = true;
  updateCatSummary();
}

el.test.addEventListener('click', testConnection);
el.form.addEventListener('submit', saveList);
el.loadCats.addEventListener('click', loadFormCategories);
el.formCats.addEventListener('change', updateCatSummary);
wirePickerOrder(el.formCats);
wirePickerOrder(el.modalCats);
el.catsBtn.addEventListener('click', openCategoryModal);
el.modalCancel.addEventListener('click', closeCategoryModal);
el.modalApply.addEventListener('click', applyCategorySelection);
el.catNamesBtn.addEventListener('click', openCategoryNames);
el.catNamesCancel.addEventListener('click', closeCategoryNames);
el.catNamesSave.addEventListener('click', saveCategoryNames);
el.catNamesModal.addEventListener('click', (event) => {
  if (event.target === el.catNamesModal) closeCategoryNames();
});
el.modal.addEventListener('click', (event) => {
  if (event.target === el.modal) closeCategoryModal();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!el.catNamesModal.hidden) closeCategoryNames();
  else if (!el.modal.hidden) closeCategoryModal();
});
for (const kind of KIND_ORDER) {
  el.kinds[kind].addEventListener('change', resetFormPicker);
}
for (const button of el.langButtons) {
  button.addEventListener('click', () => setLanguage(button.dataset.lang));
}

el.themeBtn.addEventListener('click', () => {
  themeMode = THEME_ORDER[(THEME_ORDER.indexOf(themeMode) + 1) % THEME_ORDER.length];
  try {
    if (themeMode === 'auto') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, themeMode);
  } catch {}
  applyTheme();
});

matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (themeMode === 'auto') applyTheme();
});

async function loadVersion() {
  try {
    const data = await api('/api/version');
    if (!data.version) return;
    el.version.textContent = `v${data.version}`;
    el.version.hidden = false;
    el.version.title = `v${data.version}`;
  } catch {}
}

applyLanguage();
loadVersion();
loadSources().catch((error) => toast(error.message));
