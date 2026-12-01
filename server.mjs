#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  KINDS,
  KIND_LABELS,
  normalizeBaseUrl,
  getAccount,
  getLiveCategories,
  getVodCategories,
  getSeriesCategories,
  getLiveStreams,
  getVodStreams,
  getSeries,
  liveStreamUrl,
  vodStreamUrl,
  unixToIso,
} from './lib/xtream.js';
import * as store from './lib/store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');

// La interfaz muestra la versión empaquetada en la esquina superior izquierda.
const APP_VERSION = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8')).version || '';
  } catch {
    return '';
  }
})();

function resolvePort() {
  const fromArg = process.argv.find((arg) => arg.startsWith('--port='));
  const raw = fromArg ? fromArg.split('=')[1] : process.env.IPTV_PORT;
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : 7788;
}

const PORT = resolvePort();
const HOST = process.env.IPTV_HOST || '127.0.0.1';
const OPEN = process.argv.includes('--open') || process.env.IPTV_OPEN === '1';

// En el instalador de Windows, el acceso directo arranca con --open.
function openBrowser(url) {
  const [command, args] =
    process.platform === 'win32'
      ? ['cmd', ['/c', 'start', '', url]]
      : process.platform === 'darwin'
        ? ['open', [url]]
        : ['xdg-open', [url]];
  try {
    spawn(command, args, { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  } catch {
    console.log(`Abre ${url} en el navegador.`);
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error('Cuerpo de petición demasiado grande.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('JSON inválido en la petición.'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(res, pathname) {
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const target = path.join(PUBLIC_DIR, relative);
  if (!target.startsWith(PUBLIC_DIR)) {
    return sendJson(res, 403, { error: 'Ruta no permitida.' });
  }
  fs.readFile(target, (error, content) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('No encontrado');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(content);
  });
}

function slug(text) {
  return (
    String(text || 'lista')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase() || 'lista'
  );
}

function safeName(value) {
  return String(value || '').replace(/"/g, "'");
}

function kindLabel(kind) {
  return KIND_LABELS[kind] || kind;
}

function parseKinds(raw) {
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  const clean = [...new Set(list.map((k) => String(k)).filter((k) => KINDS.includes(k)))];
  return clean;
}

// Selección de categorías: { live: ['1','2'], movie: [...] }. Ausente = todas.
function parseSelection(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out = {};
  for (const kind of KINDS) {
    if (Array.isArray(raw[kind])) {
      out[kind] = [...new Set(raw[kind].map((id) => String(id)).filter(Boolean))];
    }
  }
  return Object.keys(out).length ? out : null;
}

/* ---------- descarga por tipo ---------- */

function selectedIds(selection, kind) {
  const value = selection?.[kind];
  return Array.isArray(value) ? value.map(String) : null;
}

async function fetchKind(kind, { baseUrl, username, password, formats, selection }) {
  const ids = selectedIds(selection, kind);
  const perCategory = Array.isArray(ids);

  if (kind === 'live') {
    const allCategories = await getLiveCategories(baseUrl, username, password);
    const categories = perCategory
      ? allCategories.filter((category) => ids.includes(category.category_id))
      : allCategories;
    const items = await getLiveStreams(baseUrl, username, password, categories, { perCategory });
    return {
      categories,
      items: items.map((item) => ({
        ...item,
        stream_url: liveStreamUrl(baseUrl, username, password, item.stream_id, formats),
      })),
    };
  }

  if (kind === 'movie') {
    const allCategories = await getVodCategories(baseUrl, username, password);
    const categories = perCategory
      ? allCategories.filter((category) => ids.includes(category.category_id))
      : allCategories;
    const items = await getVodStreams(baseUrl, username, password, categories, { perCategory });
    return {
      categories,
      items: items.map((item) => ({
        ...item,
        stream_url: vodStreamUrl(
          baseUrl,
          username,
          password,
          item.stream_id,
          item.container_ext
        ),
      })),
    };
  }

  const allCategories = await getSeriesCategories(baseUrl, username, password);
  const categories = perCategory
    ? allCategories.filter((category) => ids.includes(category.category_id))
    : allCategories;
  const items = await getSeries(baseUrl, username, password, categories, { perCategory });
  return { categories, items: items.map((item) => ({ ...item, stream_url: '' })) };
}

// Descarga cada tipo por separado: si el portal no ofrece uno, los demás se guardan igual.
async function syncKinds(source, kinds, selection) {
  const results = {};
  for (const kind of kinds) {
    try {
      const data = await fetchKind(kind, {
        baseUrl: source.baseUrl,
        username: source.username,
        password: source.password,
        formats: source.allowedFormats,
        selection,
      });
      store.replaceKind(source.id, kind, data);
      results[kind] = {
        ok: true,
        label: kindLabel(kind),
        categories: data.categories.length,
        items: data.items.length,
      };
    } catch (error) {
      results[kind] = { ok: false, label: kindLabel(kind), error: error.message };
    }
  }
  return results;
}

function hasAnySuccess(results) {
  return Object.values(results).some((result) => result.ok && result.items > 0);
}

/* ---------- API ---------- */

async function handleApi(req, res, url) {
  const { pathname } = url;
  const method = req.method || 'GET';

  if (pathname === '/api/version' && method === 'GET') {
    return sendJson(res, 200, { version: APP_VERSION });
  }

  if (pathname === '/api/account' && method === 'POST') {
    const body = await readBody(req);
    const baseUrl = normalizeBaseUrl(body.baseUrl);
    if (!body.username || !body.password) {
      return sendJson(res, 400, { error: 'Usuario y contraseña son obligatorios.' });
    }
    const { user, server } = await getAccount(baseUrl, body.username, body.password);
    return sendJson(res, 200, {
      baseUrl,
      user: {
        username: user.username,
        status: user.status || '',
        expired: String(user.status || '').toLowerCase() !== 'active',
        expDate: unixToIso(user.exp_date),
        isTrial: String(user.is_trial) === '1',
        activeConnections: user.active_cons || '0',
        maxConnections: user.max_connections || '0',
        formats: user.allowed_output_formats || [],
        createdAt: unixToIso(user.created_at),
      },
      server: {
        url: server.url || '',
        protocol: server.server_protocol || '',
        timezone: server.timezone || '',
        timeNow: server.time_now || '',
      },
    });
  }

  // POST /api/categories — categorías del portal, con credenciales o de una lista guardada
  if (pathname === '/api/categories' && method === 'POST') {
    const body = await readBody(req);
    let baseUrl;
    let username;
    let password;
    let kinds = parseKinds(body.kinds);

    if (body.sourceId) {
      const source = store.getSource(body.sourceId);
      if (!source) return sendJson(res, 404, { error: 'Lista no encontrada.' });
      baseUrl = source.baseUrl;
      username = source.username;
      password = source.password;
      if (!kinds.length) kinds = store.savedKinds(source.id);
    } else {
      baseUrl = normalizeBaseUrl(body.baseUrl);
      username = String(body.username || '').trim();
      password = String(body.password || '');
      if (!username || !password) {
        return sendJson(res, 400, { error: 'Usuario y contraseña son obligatorios.' });
      }
    }
    if (!kinds.length) kinds = KINDS;

    const categories = {};
    for (const kind of kinds) {
      try {
        const list =
          kind === 'live'
            ? await getLiveCategories(baseUrl, username, password)
            : kind === 'movie'
              ? await getVodCategories(baseUrl, username, password)
              : await getSeriesCategories(baseUrl, username, password);
        categories[kind] = {
          ok: true,
          items: list.map((category) => ({
            categoryId: category.category_id,
            categoryName: category.category_name,
          })),
        };
      } catch (error) {
        categories[kind] = { ok: false, error: error.message };
      }
    }
    return sendJson(res, 200, { categories });
  }

  if (pathname === '/api/sources' && method === 'GET') {
    return sendJson(res, 200, { items: store.listSources().map(stripSecrets) });
  }

  if (pathname === '/api/sources' && method === 'POST') {
    const body = await readBody(req);
    const baseUrl = normalizeBaseUrl(body.baseUrl);
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    if (!username || !password) {
      return sendJson(res, 400, { error: 'Usuario y contraseña son obligatorios.' });
    }
    const kinds = parseKinds(body.kinds);
    if (!kinds.length) {
      return sendJson(res, 400, { error: 'Elige al menos un tipo de contenido.' });
    }
    const name = String(body.name || '').trim() || `${username} · ${new URL(baseUrl).host}`;
    const selection = parseSelection(body.selection);

    const id = store.createSource({ name, baseUrl, username, password });
    try {
      if (selection) store.setSelection(id, selection);
      const { user, server } = await getAccount(baseUrl, username, password);
      const formats = Array.isArray(user.allowed_output_formats) ? user.allowed_output_formats : [];
      store.updateSourceAccount(id, {
        formats,
        account: {
          status: user.status || '',
          expDate: user.exp_date || 0,
          maxConnections: user.max_connections || 0,
          timezone: server.timezone || '',
          serverUrl: server.url || '',
        },
      });

      const results = await syncKinds(store.getSource(id), kinds, selection);
      if (!hasAnySuccess(results)) {
        const firstError = Object.values(results).find((r) => r.error)?.error;
        throw new Error(firstError || 'El portal no devolvió contenido.');
      }
      return sendJson(res, 201, { id, results, kinds: store.savedKinds(id) });
    } catch (error) {
      store.deleteSource(id);
      throw error;
    }
  }

  const single = pathname.match(/^\/api\/sources\/(\d+)$/);
  if (single && method === 'DELETE') {
    if (!store.getSource(single[1])) return sendJson(res, 404, { error: 'Lista no encontrada.' });
    store.deleteSource(single[1]);
    return sendJson(res, 200, { ok: true });
  }

  const sync = pathname.match(/^\/api\/sources\/(\d+)\/sync$/);
  if (sync && method === 'POST') {
    const source = store.getSource(sync[1]);
    if (!source) return sendJson(res, 404, { error: 'Lista no encontrada.' });

    const body = await readBody(req).catch(() => ({}));
    let kinds = parseKinds(body.kinds);
    if (!kinds.length) kinds = store.savedKinds(source.id);
    if (!kinds.length) kinds = ['live'];

    const selection = parseSelection(body.selection) ?? source.selection ?? null;
    if (parseSelection(body.selection)) store.setSelection(source.id, selection);

    const results = await syncKinds(source, kinds, selection);
    if (!hasAnySuccess(results)) {
      const firstError = Object.values(results).find((r) => r.error)?.error;
      throw new Error(firstError || 'El portal no devolvió contenido.');
    }
    return sendJson(res, 200, { id: source.id, results, kinds: store.savedKinds(source.id) });
  }

  const channels = pathname.match(/^\/api\/sources\/(\d+)\/channels$/);
  if (channels && method === 'GET') {
    const source = store.getSource(channels[1]);
    if (!source) return sendJson(res, 404, { error: 'Lista no encontrada.' });
    const kind = parseKinds(url.searchParams.get('kind'))[0] || 'live';
    const limit = Math.min(Number(url.searchParams.get('limit')) || 100, 500);
    const offset = Math.max(Number(url.searchParams.get('offset')) || 0, 0);
    const result = store.queryChannels(source.id, kind, {
      q: url.searchParams.get('q') || '',
      category: url.searchParams.get('category') || '',
      limit,
      offset,
    });
    return sendJson(res, 200, { ...result, limit, offset, kind });
  }

  const categories = pathname.match(/^\/api\/sources\/(\d+)\/categories$/);
  if (categories && method === 'GET') {
    const source = store.getSource(categories[1]);
    if (!source) return sendJson(res, 404, { error: 'Lista no encontrada.' });
    const kind = parseKinds(url.searchParams.get('kind'))[0] || 'live';
    return sendJson(res, 200, { kind, items: store.listCategories(source.id, kind) });
  }

  // PATCH /api/sources/:id/categories/:kind/:categoryId — renombrar categoría
  const categoryName = pathname.match(/^\/api\/sources\/(\d+)\/categories\/(live|movie|series)\/([^/]+)$/);
  if (categoryName && method === 'PATCH') {
    const source = store.getSource(categoryName[1]);
    if (!source) return sendJson(res, 404, { error: 'Lista no encontrada.' });
    const body = await readBody(req);
    const updated = store.setCategoryName(
      source.id,
      categoryName[2],
      decodeURIComponent(categoryName[3]),
      body.customName
    );
    if (!updated) return sendJson(res, 404, { error: 'Categoría no encontrada.' });
    return sendJson(res, 200, updated);
  }

  // PATCH /api/sources/:id/channels/:kind/:streamId — renombrar canal
  const channelName = pathname.match(/^\/api\/sources\/(\d+)\/channels\/(live|movie|series)\/([^/]+)$/);
  if (channelName && method === 'PATCH') {
    const source = store.getSource(channelName[1]);
    if (!source) return sendJson(res, 404, { error: 'Lista no encontrada.' });
    const body = await readBody(req);
    const updated = store.setChannelName(
      source.id,
      channelName[2],
      decodeURIComponent(channelName[3]),
      body.customName
    );
    if (!updated) return sendJson(res, 404, { error: 'Canal no encontrado.' });
    return sendJson(res, 200, updated);
  }

  const m3u = pathname.match(/^\/api\/sources\/(\d+)\/export\.m3u$/);
  if (m3u && method === 'GET') {
    const source = store.getSource(m3u[1]);
    if (!source) return sendJson(res, 404, { error: 'Lista no encontrada.' });
    const kinds = store.savedKinds(source.id);
    const rows = store.allChannels(source.id, kinds);

    // El orden elegido en la lista de categorías manda en el M3U: primero los
    // grupos de cada tipo en ese orden y, dentro de cada grupo, como vienen.
    const selection = source.selection || {};
    const rankByKind = {};
    for (const kind of kinds) {
      const ids = Array.isArray(selection[kind]) ? selection[kind].map(String) : [];
      rankByKind[kind] = new Map(ids.map((id, index) => [id, index]));
    }
    const kindOrder = { live: 0, movie: 1, series: 2 };
    const groupRank = (row) => {
      const rank = rankByKind[row.kind]?.get(String(row.categoryId || ''));
      return rank === undefined ? Number.MAX_SAFE_INTEGER : rank;
    };
    const ordered = kinds.some((kind) => rankByKind[kind].size > 0);
    if (ordered) {
      rows.sort(
        (a, b) =>
          (kindOrder[a.kind] ?? 9) - (kindOrder[b.kind] ?? 9) ||
          groupRank(a) - groupRank(b) ||
          String(a.categoryName || '').localeCompare(String(b.categoryName || ''), 'es')
      );
    }

    const lines = ['#EXTM3U'];
    for (const row of rows) {
      if (!row.url) continue; // las series se guardan como catálogo, sin episodios
      const group = row.categoryName
        ? row.kind === 'live'
          ? row.categoryName
          : `${row.categoryName}`
        : row.kind === 'live'
          ? 'General'
          : kindLabel(row.kind);
      const attrs = [
        `tvg-id="${safeName(row.epgId)}"`,
        `tvg-name="${safeName(row.name)}"`,
        row.icon ? `tvg-logo="${safeName(row.icon)}"` : '',
        `group-title="${safeName(group)}"`,
      ].filter(Boolean);
      lines.push(`#EXTINF:-1 ${attrs.join(' ')},${row.name}`);
      lines.push(row.url);
    }
    const body = lines.join('\n') + '\n';
    res.writeHead(200, {
      'Content-Type': 'audio/x-mpegurl; charset=utf-8',
      'Content-Disposition': `attachment; filename="${slug(source.name)}.m3u"`,
      'Content-Length': Buffer.byteLength(body),
    });
    return res.end(body);
  }

  const jsonExport = pathname.match(/^\/api\/sources\/(\d+)\/export\.json$/);
  if (jsonExport && method === 'GET') {
    const source = store.getSource(jsonExport[1]);
    if (!source) return sendJson(res, 404, { error: 'Lista no encontrada.' });
    const kinds = store.savedKinds(source.id);
    const payload = {
      exportedAt: new Date().toISOString(),
      source: {
        name: source.name,
        baseUrl: source.baseUrl,
        username: source.username,
        status: source.status,
        expDate: unixToIso(source.expDate),
        maxConnections: source.maxConnections,
        timezone: source.timezone,
        lastSyncAt: source.lastSyncAt,
      },
      kinds,
      content: Object.fromEntries(
        kinds.map((kind) => [
          kind,
          {
            categories: store.listCategories(source.id, kind),
            items: store.allChannels(source.id, [kind]),
          },
        ])
      ),
    };
    const body = JSON.stringify(payload, null, 2);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="${slug(source.name)}.json"`,
      'Content-Length': Buffer.byteLength(body),
    });
    return res.end(body);
  }

  return sendJson(res, 404, { error: 'Ruta de API desconocida.' });
}

function stripSecrets(source) {
  const { password, ...rest } = source;
  return rest;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else {
      serveStatic(res, url.pathname);
    }
  } catch (error) {
    console.error('Error en', req.method, url.pathname, '→', error.message);
    if (!res.headersSent) {
      sendJson(res, 400, { error: error.message || 'Error inesperado.' });
    } else {
      res.end();
    }
  }
});

const MAX_PORT_TRIES = 10;
const urlFor = (port, host = HOST) => `http://${host}:${port}/`;

function listenOnce(port, host = HOST) {
  return new Promise((resolve, reject) => {
    const onError = (error) => reject(error);
    server.once('error', onError);
    server.listen(port, host, () => {
      server.off('error', onError);
      resolve();
    });
  });
}

// ¿El puerto lo ocupa ya esta misma app (una ventana abierta antes)?
async function isOurApp(port) {
  try {
    const response = await fetch(`${urlFor(port)}api/sources`, { signal: AbortSignal.timeout(1500) });
    const data = await response.json();
    return Array.isArray(data?.items);
  } catch {
    return false;
  }
}

function announce(port) {
  console.log(`Lista Xtreme Codes escuchando en ${urlFor(port)}`);
  console.log(`Datos guardados en ${store.DB_PATH}`);
  console.log('Cierra esta ventana (o pulsa Ctrl+C) para detener la aplicación.');
}

// Sin esto, un fallo al arrancar cierra la ventana antes de poder leer el error.
function fail(error) {
  console.error(`\nNo se pudo iniciar IPTV XTREME CODES EXTRACT: ${error.message}`);
  try {
    fs.appendFileSync(
      path.join(path.dirname(store.DB_PATH), 'app-error.log'),
      `[${new Date().toISOString()}] ${error.stack || error.message}\n`
    );
  } catch {}
  if (process.stdin.isTTY) {
    console.error('Pulsa Enter para cerrar esta ventana.');
    process.stdin.resume();
    process.stdin.once('data', () => process.exit(1));
    return;
  }
  process.exit(1);
}

// Arranca el servidor y devuelve dónde quedó escuchando. También la usa la
// versión de escritorio (Electron), que carga esa URL en su propia ventana.
// `adopt: false` evita reutilizar una ventana abierta en modo navegador.
export async function startServer({
  port = PORT,
  host = HOST,
  open = OPEN,
  quiet = false,
  adopt = true,
} = {}) {
  for (let attempt = 0; attempt < MAX_PORT_TRIES; attempt += 1) {
    const candidate = port + attempt;
    const url = urlFor(candidate, host);
    try {
      await listenOnce(candidate, host);
      if (!quiet) {
        announce(candidate);
        if (open) openBrowser(url);
      }
      return {
        port: candidate,
        url,
        adopted: false,
        close: () =>
          new Promise((resolve) => {
            server.closeAllConnections?.();
            server.close(() => resolve());
          }),
      };
    } catch (error) {
      if (error.code !== 'EADDRINUSE') throw error;
      if (adopt && attempt === 0 && (await isOurApp(candidate))) {
        if (!quiet) {
          console.log(`Ya hay una ventana abierta de IPTV XTREME CODES EXTRACT en ${url}`);
          console.log('Usa esa ventana o ciérrala antes de abrir otra.');
          if (open) openBrowser(url);
        }
        return { port: candidate, url, adopted: true, close: async () => {} };
      }
      if (!quiet) console.log(`El puerto ${candidate} está ocupado por otro programa; probando ${candidate + 1}…`);
    }
  }
  throw new Error(`No hay ningún puerto libre entre ${port} y ${port + MAX_PORT_TRIES - 1}.`);
}

// Solo se arranca sola cuando se ejecuta `node server.mjs`, no al importarla
// desde Electron.
const runsAsCli =
  !process.versions.electron &&
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (runsAsCli) startServer().catch(fail);
