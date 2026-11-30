import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.IPTV_DATA_DIR || path.join(__dirname, '..', 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

export const DB_PATH = path.join(DATA_DIR, 'iptv.db');

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  base_url TEXT NOT NULL,
  username TEXT NOT NULL,
  password TEXT NOT NULL,
  status TEXT,
  exp_date INTEGER,
  max_connections INTEGER,
  allowed_formats TEXT,
  timezone TEXT,
  server_url TEXT,
  created_at TEXT NOT NULL,
  last_sync_at TEXT,
  channel_count INTEGER NOT NULL DEFAULT 0,
  category_count INTEGER NOT NULL DEFAULT 0
);
`);

const sourceColumns = db.prepare('PRAGMA table_info(sources)').all();
if (!sourceColumns.some((column) => column.name === 'selection')) {
  db.exec('ALTER TABLE sources ADD COLUMN selection TEXT');
}

// Esquema anterior (solo canales en vivo): las listas son caché del portal,
// se pueden descartar sin perder las conexiones guardadas.
const channelColumns = db.prepare('PRAGMA table_info(channels)').all();
if (channelColumns.length > 0 && !channelColumns.some((column) => column.name === 'kind')) {
  db.exec('DROP TABLE IF EXISTS channels; DROP TABLE IF EXISTS categories;');
}

db.exec(`
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('live','movie','series')),
  category_id TEXT NOT NULL,
  category_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS channels (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('live','movie','series')),
  category_id TEXT,
  category_name TEXT,
  num TEXT,
  name TEXT NOT NULL,
  stream_id TEXT NOT NULL,
  stream_icon TEXT,
  epg_channel_id TEXT,
  added TEXT,
  tv_archive TEXT,
  tv_archive_duration TEXT,
  container_ext TEXT,
  rating TEXT,
  plot TEXT,
  genre TEXT,
  release_date TEXT,
  cast_list TEXT,
  director TEXT,
  backdrop TEXT,
  youtube_trailer TEXT,
  stream_url TEXT
);

CREATE INDEX IF NOT EXISTS idx_channels_source ON channels(source_id, kind);
CREATE INDEX IF NOT EXISTS idx_channels_source_cat ON channels(source_id, kind, category_id);
CREATE INDEX IF NOT EXISTS idx_channels_name ON channels(source_id, name);
CREATE INDEX IF NOT EXISTS idx_categories_source ON categories(source_id, kind);
`);

// Nombre editado a mano: se guarda aparte del nombre que trae el portal.
for (const table of ['categories', 'channels']) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some((column) => column.name === 'custom_name')) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN custom_name TEXT`);
  }
}

function nowIso() {
  return new Date().toISOString();
}

const KIND_COUNT_SQL = `
  (SELECT COUNT(*) FROM channels c WHERE c.source_id = s.id AND c.kind = 'live')   AS live_count,
  (SELECT COUNT(*) FROM channels c WHERE c.source_id = s.id AND c.kind = 'movie')  AS movie_count,
  (SELECT COUNT(*) FROM channels c WHERE c.source_id = s.id AND c.kind = 'series') AS series_count
`;

function mapSource(row) {
  return {
    id: row.id,
    name: row.name,
    baseUrl: row.base_url,
    username: row.username,
    password: row.password,
    status: row.status,
    expDate: row.exp_date,
    maxConnections: row.max_connections,
    allowedFormats: row.allowed_formats ? JSON.parse(row.allowed_formats) : [],
    timezone: row.timezone,
    serverUrl: row.server_url,
    createdAt: row.created_at,
    lastSyncAt: row.last_sync_at,
    selection: row.selection ? JSON.parse(row.selection) : null,
    counts: {
      live: row.live_count || 0,
      movie: row.movie_count || 0,
      series: row.series_count || 0,
    },
  };
}

export function listSources() {
  return db
    .prepare(`SELECT s.*, ${KIND_COUNT_SQL} FROM sources s ORDER BY s.id DESC`)
    .all()
    .map(mapSource);
}

export function getSource(id) {
  const row = db.prepare(`SELECT s.*, ${KIND_COUNT_SQL} FROM sources s WHERE s.id = ?`).get(Number(id));
  return row ? mapSource(row) : null;
}

export function createSource({ name, baseUrl, username, password }) {
  const info = db
    .prepare(
      `INSERT INTO sources (name, base_url, username, password, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(name, baseUrl, username, password, nowIso());
  return Number(info.lastInsertRowid);
}

export function deleteSource(id) {
  db.prepare('DELETE FROM sources WHERE id = ?').run(Number(id));
}

export function savedKinds(sourceId) {
  return db
    .prepare('SELECT DISTINCT kind FROM channels WHERE source_id = ?')
    .all(Number(sourceId))
    .map((row) => row.kind);
}

export function setSelection(sourceId, selection) {
  db.prepare('UPDATE sources SET selection = ? WHERE id = ?').run(
    selection ? JSON.stringify(selection) : null,
    Number(sourceId)
  );
}

export function updateSourceAccount(sourceId, { account, formats }) {
  db.prepare(
    `UPDATE sources
        SET status = ?, exp_date = ?, max_connections = ?, allowed_formats = ?,
            timezone = ?, server_url = ?, last_sync_at = ?,
            channel_count = (SELECT COUNT(*) FROM channels WHERE source_id = ?),
            category_count = (SELECT COUNT(*) FROM categories WHERE source_id = ?)
      WHERE id = ?`
  ).run(
    account.status || '',
    Number(account.expDate) || 0,
    Number(account.maxConnections) || 0,
    JSON.stringify(formats || []),
    account.timezone || '',
    account.serverUrl || '',
    nowIso(),
    sourceId,
    sourceId,
    sourceId
  );
}

const INSERT_CATEGORY = () =>
  db.prepare(
    `INSERT INTO categories (source_id, kind, category_id, category_name, custom_name)
     VALUES (?, ?, ?, ?, ?)`
  );

const INSERT_CHANNEL = () =>
  db.prepare(
    `INSERT INTO channels (source_id, kind, category_id, category_name, num, name, stream_id,
                           stream_icon, epg_channel_id, added, tv_archive, tv_archive_duration,
                           container_ext, rating, plot, genre, release_date, cast_list,
                           director, backdrop, youtube_trailer, stream_url, custom_name)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

// Reemplaza solo el tipo indicado; los otros tipos guardados se conservan.
export function replaceKind(sourceId, kind, { categories, items }) {
  const categoryName = new Map(categories.map((c) => [c.category_id, c.category_name]));
  const insertCategory = INSERT_CATEGORY();
  const insertChannel = INSERT_CHANNEL();

  // Nombres editados a mano: se conservan al volver a descargar la lista.
  const keptCategoryNames = new Map(
    db
      .prepare(
        `SELECT category_id, custom_name FROM categories
          WHERE source_id = ? AND kind = ? AND custom_name IS NOT NULL`
      )
      .all(sourceId, kind)
      .map((row) => [String(row.category_id), row.custom_name])
  );
  const keptChannelNames = new Map(
    db
      .prepare(
        `SELECT stream_id, custom_name FROM channels
          WHERE source_id = ? AND kind = ? AND custom_name IS NOT NULL`
      )
      .all(sourceId, kind)
      .map((row) => [String(row.stream_id), row.custom_name])
  );

  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM channels WHERE source_id = ? AND kind = ?').run(sourceId, kind);
    db.prepare('DELETE FROM categories WHERE source_id = ? AND kind = ?').run(sourceId, kind);

    for (const category of categories) {
      insertCategory.run(
        sourceId,
        kind,
        category.category_id,
        category.category_name,
        keptCategoryNames.get(String(category.category_id)) || null
      );
    }

    for (const item of items) {
      insertChannel.run(
        sourceId,
        kind,
        item.category_id || '',
        categoryName.get(item.category_id) || '',
        item.num || '',
        item.name,
        item.stream_id,
        item.stream_icon || '',
        item.epg_channel_id || '',
        item.added || '',
        item.tv_archive || '',
        item.tv_archive_duration || '',
        item.container_ext || '',
        item.rating || '',
        item.plot || '',
        item.genre || '',
        item.release_date || '',
        item.cast_list || '',
        item.director || '',
        item.backdrop || '',
        item.youtube_trailer || '',
        item.stream_url || '',
        keptChannelNames.get(String(item.stream_id)) || null
      );
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function listCategories(sourceId, kind) {
  return db
    .prepare(
      `SELECT c.category_id AS categoryId,
              MAX(c.category_name) AS originalName,
              MAX(k.custom_name) AS customName,
              COALESCE(MAX(k.custom_name), MAX(c.category_name)) AS categoryName,
              COUNT(DISTINCT c.id) AS count
         FROM channels c
         LEFT JOIN categories k
                ON k.source_id = c.source_id
               AND k.kind = c.kind
               AND k.category_id = c.category_id
        WHERE c.source_id = ? AND c.kind = ?
        GROUP BY c.category_id
        ORDER BY categoryName COLLATE NOCASE`
    )
    .all(Number(sourceId), kind);
}

// name vacío = volver al nombre del portal.
export function setCategoryName(sourceId, kind, categoryId, customName) {
  const value = String(customName ?? '').trim().slice(0, 120) || null;
  const id = String(categoryId);
  const where = 'source_id = ? AND kind = ? AND category_id = ?';

  const info = db.prepare(`UPDATE categories SET custom_name = ? WHERE ${where}`).run(
    value,
    Number(sourceId),
    kind,
    id
  );

  if (!info.changes) {
    // Categoría sin fila propia (solo existe en los canales): se crea una.
    const row = db
      .prepare(
        'SELECT MAX(category_name) AS name FROM channels WHERE source_id = ? AND kind = ? AND category_id = ?'
      )
      .get(Number(sourceId), kind, id);
    if (!row || !row.name) return null;
    db.prepare(
      `INSERT INTO categories (source_id, kind, category_id, category_name, custom_name)
       VALUES (?, ?, ?, ?, ?)`
    ).run(Number(sourceId), kind, id, row.name, value);
  }

  const saved = db
    .prepare(`SELECT category_name, custom_name FROM categories WHERE ${where}`)
    .get(Number(sourceId), kind, id);
  return {
    categoryId: id,
    categoryName: saved.custom_name || saved.category_name,
    originalName: saved.category_name,
    customName: saved.custom_name,
  };
}

export function setChannelName(sourceId, kind, streamId, customName) {
  const value = String(customName ?? '').trim().slice(0, 120) || null;
  const where = 'source_id = ? AND kind = ? AND stream_id = ?';
  const info = db
    .prepare(`UPDATE channels SET custom_name = ? WHERE ${where}`)
    .run(value, Number(sourceId), kind, String(streamId));
  if (!info.changes) return null;

  const row = db
    .prepare(`SELECT name, custom_name FROM channels WHERE ${where} LIMIT 1`)
    .get(Number(sourceId), kind, String(streamId));
  return {
    streamId: String(streamId),
    name: row.custom_name || row.name,
    originalName: row.name,
    customName: row.custom_name,
  };
}

function buildFilter(sourceId, kind, { q, category }) {
  const where = ['source_id = ?', 'kind = ?'];
  const params = [Number(sourceId), kind];
  if (category) {
    where.push('category_id = ?');
    params.push(String(category));
  }
  const term = String(q || '').trim();
  if (term) {
    where.push('(COALESCE(custom_name, name) LIKE ? OR epg_channel_id LIKE ? OR stream_id LIKE ?)');
    const like = `%${term}%`;
    params.push(like, like, like);
  }
  return { sql: where.join(' AND '), params };
}

export function queryChannels(sourceId, kind, { q, category, limit = 100, offset = 0 }) {
  const filter = buildFilter(sourceId, kind, { q, category });
  const items = db
    .prepare(
      `SELECT c.id, c.num, c.name AS original_name, COALESCE(c.custom_name, c.name) AS name,
              c.custom_name, c.stream_id, c.category_id, c.stream_icon,
              COALESCE((SELECT k.custom_name FROM categories k
                         WHERE k.source_id = c.source_id AND k.kind = c.kind
                           AND k.category_id = c.category_id AND k.custom_name IS NOT NULL
                         LIMIT 1), c.category_name) AS category_display,
              c.epg_channel_id, c.container_ext, c.rating, c.genre, c.release_date,
              c.plot, c.stream_url
         FROM channels c
        WHERE ${filter.sql}
        ORDER BY CASE WHEN c.num GLOB '[0-9]*' THEN CAST(c.num AS INTEGER) ELSE 1000000 END,
                 name COLLATE NOCASE
        LIMIT ? OFFSET ?`
    )
    .all(...filter.params, Number(limit), Number(offset));

  const total = db
    .prepare(`SELECT COUNT(*) AS total FROM channels WHERE ${filter.sql}`)
    .get(...filter.params).total;

  return {
    total,
    items: items.map((row) => ({
      id: row.id,
      num: row.num,
      name: row.name,
      originalName: row.original_name,
      customName: row.custom_name,
      streamId: row.stream_id,
      categoryId: row.category_id,
      categoryName: row.category_display,
      icon: row.stream_icon,
      epgId: row.epg_channel_id,
      container: row.container_ext,
      rating: row.rating,
      genre: row.genre,
      releaseDate: row.release_date,
      plot: row.plot,
      url: row.stream_url,
    })),
  };
}

export function allChannels(sourceId, kinds) {
  const list = Array.isArray(kinds) && kinds.length ? kinds : ['live', 'movie', 'series'];
  const placeholders = list.map(() => '?').join(', ');
  return db
    .prepare(
      `SELECT c.kind, c.num, c.name AS original_name, COALESCE(c.custom_name, c.name) AS name,
              c.custom_name, c.stream_id, c.category_id, c.stream_icon,
              COALESCE((SELECT k.custom_name FROM categories k
                         WHERE k.source_id = c.source_id AND k.kind = c.kind
                           AND k.category_id = c.category_id AND k.custom_name IS NOT NULL
                         LIMIT 1), c.category_name) AS category_display,
              c.epg_channel_id, c.container_ext, c.rating, c.genre, c.release_date,
              c.tv_archive, c.tv_archive_duration, c.stream_url
         FROM channels c
        WHERE c.source_id = ? AND c.kind IN (${placeholders})
        ORDER BY CASE WHEN c.num GLOB '[0-9]*' THEN CAST(c.num AS INTEGER) ELSE 1000000 END,
                 name COLLATE NOCASE`
    )
    .all(Number(sourceId), ...list)
    .map((row) => ({
      kind: row.kind,
      num: row.num,
      name: row.name,
      originalName: row.original_name,
      customName: row.custom_name,
      streamId: row.stream_id,
      categoryId: row.category_id,
      categoryName: row.category_display,
      icon: row.stream_icon,
      epgId: row.epg_channel_id,
      container: row.container_ext,
      rating: row.rating,
      genre: row.genre,
      releaseDate: row.release_date,
      tvArchive: row.tv_archive,
      tvArchiveDuration: row.tv_archive_duration,
      url: row.stream_url,
    }));
}
