// Cliente del API Xtreme Codes (player_api.php), tal como lo usa la sección
// XTREME CODES de IPTV Smarters Pro: portal + usuario + contraseña.

const TIMEOUT_MS = 30000;

export const KINDS = ['live', 'movie', 'series'];

export const KIND_LABELS = {
  live: 'TV en directo',
  movie: 'Películas',
  series: 'Series',
};

export function normalizeBaseUrl(raw) {
  let value = String(raw || '').trim();
  if (!value) throw new Error('Falta la URL del portal.');
  if (!/^https?:\/\//i.test(value)) value = 'http://' + value;

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error('La URL del portal no es válida.');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('El portal debe usar http o https.');
  }

  let base = url.origin + url.pathname.replace(/\/+$/, '');
  base = base.replace(/\/(player_api|panel_api|get)\.php$/i, '');
  return base.replace(/\/+$/, '');
}

function parsePayload(text, url) {
  const clean = text.replace(/^\uFEFF/, '').trim();
  if (!clean) throw new Error('El portal respondió vacío.');

  try {
    return JSON.parse(clean);
  } catch {
    // Algunos paneles imprimen avisos de PHP antes del JSON.
    const start = clean.search(/[[{]/);
    if (start >= 0) {
      for (const end of [clean.lastIndexOf('}'), clean.lastIndexOf(']')]) {
        if (end > start) {
          try {
            return JSON.parse(clean.slice(start, end + 1));
          } catch {
            /* sigue abajo */
          }
        }
      }
    }
    throw new Error(
      `El portal no devolvió JSON (${url}). Puede que la URL no sea un portal Xtreme Codes.`
    );
  }
}

async function request(baseUrl, params) {
  const url = new URL(baseUrl + '/player_api.php');
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  let response;
  try {
    response = await fetch(url, {
      headers: { 'User-Agent': 'IPTVSmarters/1.0 (XtremeCodes)', Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const reason =
      error?.name === 'TimeoutError' ? 'el portal no respondió a tiempo' : error.message;
    throw new Error(`No se pudo conectar con el portal: ${reason}`);
  }

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`El portal respondió ${response.status} ${response.statusText}.`);
  }
  return parsePayload(text, url.toString());
}

export async function getAccount(baseUrl, username, password) {
  const data = await request(baseUrl, { username, password });
  if (!data || typeof data !== 'object' || !data.user_info) {
    throw new Error('El portal no devolvió datos de la cuenta Xtreme Codes.');
  }
  const user = data.user_info;
  if (Number(user.auth) === 0) {
    const detail = user.message || user.status || 'usuario o contraseña incorrectos';
    throw new Error(`El portal rechazó las credenciales: ${detail}`);
  }
  return { user, server: data.server_info || {} };
}

/* ---------- categorías ---------- */

function normalizeCategory(item) {
  return {
    category_id: String(item.category_id ?? ''),
    category_name: String(item.category_name ?? 'Sin nombre'),
  };
}

async function fetchCategories(baseUrl, username, password, action) {
  const data = await request(baseUrl, { username, password, action });
  return Array.isArray(data) ? data.map(normalizeCategory) : [];
}

export function getLiveCategories(baseUrl, username, password) {
  return fetchCategories(baseUrl, username, password, 'get_live_categories');
}

export function getVodCategories(baseUrl, username, password) {
  return fetchCategories(baseUrl, username, password, 'get_vod_categories');
}

export function getSeriesCategories(baseUrl, username, password) {
  return fetchCategories(baseUrl, username, password, 'get_series_categories');
}

/* ---------- elementos ---------- */

function text(value) {
  return value != null ? String(value) : '';
}

function normalizeLive(item) {
  return {
    num: text(item.num),
    name: text(item.name) || 'Canal sin nombre',
    stream_id: text(item.stream_id),
    category_id: text(item.category_id),
    stream_icon: text(item.stream_icon),
    epg_channel_id: text(item.epg_channel_id),
    added: text(item.added),
    tv_archive: text(item.tv_archive),
    tv_archive_duration: text(item.tv_archive_duration),
  };
}

function normalizeMovie(item) {
  return {
    num: text(item.num),
    name: text(item.name) || 'Película sin título',
    stream_id: text(item.stream_id),
    category_id: text(item.category_id),
    stream_icon: text(item.stream_icon || item.cover),
    container_ext: text(item.container_extension) || 'mp4',
    added: text(item.added),
    rating: text(item.rating),
    plot: text(item.plot),
    genre: text(item.genre),
    release_date: text(item.releasedate || item.release_date),
  };
}

function normalizeSeries(item) {
  return {
    num: text(item.num),
    name: text(item.name) || 'Serie sin título',
    stream_id: text(item.series_id ?? item.stream_id),
    category_id: text(item.category_id),
    stream_icon: text(item.cover || item.stream_icon),
    rating: text(item.rating),
    plot: text(item.plot),
    genre: text(item.genre),
    release_date: text(item.releaseDate || item.release_date || item.releasedate),
    cast_list: text(item.cast),
    director: text(item.director),
    backdrop: text(item.backdrop_path || item.backdrop),
    youtube_trailer: text(item.youtube_trailer),
    last_modified: text(item.last_modified),
  };
}

async function fetchItems(baseUrl, username, password, action, categoryId) {
  const data = await request(baseUrl, {
    username,
    password,
    action,
    category_id: categoryId,
  });
  return Array.isArray(data) ? data : [];
}

// La mayoría de paneles devuelven la lista completa sin category_id; los que no,
// se recorren categoría por categoría. Con `perCategory` se consulta cada categoría
// elegida por separado, para no descargar lo que el usuario no quiere guardar.
async function fetchAll(baseUrl, username, password, action, normalize, categories, options = {}) {
  if (!options.perCategory) {
    const all = await fetchItems(baseUrl, username, password, action, '');
    if (all.length > 0) return all.map(normalize);
  }

  const collected = [];
  for (const category of categories) {
    const rows = await fetchItems(baseUrl, username, password, action, category.category_id);
    collected.push(...rows.map(normalize));
  }
  return collected;
}

export function getLiveStreams(baseUrl, username, password, categories, options) {
  return fetchAll(baseUrl, username, password, 'get_live_streams', normalizeLive, categories, options);
}

export function getVodStreams(baseUrl, username, password, categories, options) {
  return fetchAll(baseUrl, username, password, 'get_vod_streams', normalizeMovie, categories, options);
}

export function getSeries(baseUrl, username, password, categories, options) {
  return fetchAll(baseUrl, username, password, 'get_series', normalizeSeries, categories, options);
}

/* ---------- URLs de reproducción ---------- */

export function liveStreamUrl(baseUrl, username, password, streamId, formats) {
  const list = Array.isArray(formats) ? formats.map((f) => String(f).toLowerCase()) : [];
  const ext = list.includes('m3u8') ? 'm3u8' : 'ts';
  return `${baseUrl}/live/${encodeURIComponent(username)}/${encodeURIComponent(password)}/${streamId}.${ext}`;
}

export function vodStreamUrl(baseUrl, username, password, streamId, container) {
  const ext = String(container || 'mp4').replace(/^\./, '');
  return `${baseUrl}/movie/${encodeURIComponent(username)}/${encodeURIComponent(password)}/${streamId}.${ext}`;
}

export function unixToIso(seconds) {
  const value = Number(seconds);
  if (!Number.isFinite(value) || value <= 0) return null;
  return new Date(value * 1000).toISOString();
}
