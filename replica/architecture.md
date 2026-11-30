# Arquitectura — Lista Xtreme Codes

## 1. Stack

| capa | elección | por qué |
| --- | --- | --- |
| runtime | Node.js ≥ 22.5 | ya está en la máquina; `fetch` y `node:sqlite` vienen incluidos |
| servidor | `node:http` puro | cero dependencias, cero `npm install`, arranca con doble clic |
| base de datos | SQLite (`data/iptv.db`) | un solo archivo, consultas rápidas sobre decenas de miles de filas |
| interfaz | HTML + CSS + JS sin frameworks | misma razón; no hay build que romper |
| HTTP al portal | `player_api.php` (API pública del protocolo) | no se toca ningún endpoint privado de Smarters |

Sin microservicios, sin ORM, sin npm. El servidor escucha solo en `127.0.0.1`.

## 2. Esquema

El eje del modelo es el **tipo de contenido** (`kind`): `live`, `movie`, `series`. Una fuente
puede tener los tres, los que su portal ofrezca.

```sql
CREATE TABLE sources (              -- una conexión al portal
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL, base_url TEXT NOT NULL,
  username TEXT NOT NULL, password TEXT NOT NULL,
  status TEXT, exp_date INTEGER, max_connections INTEGER,
  allowed_formats TEXT,             -- JSON ["m3u8","ts"]
  timezone TEXT, server_url TEXT,
  created_at TEXT NOT NULL, last_sync_at TEXT,
  selection TEXT                    -- JSON: { live:['1','2'], movie:[...] }; NULL = todas
);

CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('live','movie','series')),
  category_id TEXT NOT NULL, category_name TEXT NOT NULL
);

CREATE TABLE channels (             -- canales, películas y series en la misma tabla
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('live','movie','series')),
  category_id TEXT, category_name TEXT,
  num TEXT, name TEXT NOT NULL, stream_id TEXT NOT NULL,
  stream_icon TEXT, epg_channel_id TEXT, added TEXT,
  tv_archive TEXT, tv_archive_duration TEXT,
  container_ext TEXT,               -- películas
  rating TEXT, plot TEXT, genre TEXT, release_date TEXT,
  cast_list TEXT, director TEXT, backdrop TEXT, youtube_trailer TEXT,
  stream_url TEXT                   -- vacío en series (no hay episodios)
);
```

Índices en `(source_id, kind)`, `(source_id, kind, category_id)` y `(source_id, name)`.
Las cuentas de cada grupo se calculan con subconsultas por `kind`, no se almacenan.

Regla de acceso: app local mono-usuario; toda consulta filtra por `source_id` y las fuentes se
borran en cascada. No hay multiusuario que aislar.

## 3. API

| método y ruta | qué hace | entrada | salida |
| --- | --- | --- | --- |
| `POST /api/account` | valida credenciales sin guardar | baseUrl, username, password | estado, caducidad, conexiones, formatos |
| `GET /api/sources` | lista conexiones | — | fuentes + `counts{live,movie,series}` |
| `POST /api/categories` | categorías del portal para elegir qué guardar | baseUrl+credenciales o `sourceId`, `kinds[]` | `categories{kind:{ok,items}}` |
| `POST /api/sources` | crea conexión y descarga los grupos pedidos | nombre?, baseUrl, username, password, `kinds[]`, `selection{}` | `results` por grupo |
| `POST /api/sources/:id/sync` | re-descarga los grupos y categorías indicados | `kinds[]` y `selection{}` opcionales | `results` por grupo |
| `DELETE /api/sources/:id` | borra conexión y todo su contenido | id | ok |
| `GET /api/sources/:id/categories?kind=` | categorías con recuento | kind | lista |
| `GET /api/sources/:id/channels?kind=&q=&category=&limit=&offset=` | contenido paginado | kind + filtros | total + página |
| `GET /api/sources/:id/export.m3u` | M3U de TV y películas | — | `audio/x-mpegurl` |
| `GET /api/sources/:id/export.json` | volcado agrupado por tipo | — | `application/json` |

Trabajos en segundo plano: ninguno. La sincronización es explícita del usuario.

## 4. Partes que muerden

- **Grupos que el portal no tiene:** cada `kind` se descarga por separado; si uno falla, los
  demás se guardan y se devuelve el error concreto de ese grupo.
- **Selección de categorías:** con `selection[kind]` se consulta el portal categoría por
  categoría (no se baja lo descartado) y solo esas categorías quedan guardadas; sin
  selección se guardan todas. Al re-sincronizar, lo no incluido se borra del `kind`.
- **Paneles que exigen `category_id`:** `get_live_streams` / `get_vod_streams` / `get_series`
  devuelven vacío; se recorre categoría por categoría.
- **Series sin episodios:** el catálogo se guarda, pero cada serie necesitaría
  `get_series_info&series_id=` (una petición por serie). Queda fuera: el M3U omite las series.
- **Portales lentos o caídos:** timeout de 30 s por petición y mensaje claro en la interfaz.
- **JSON sucio:** se recorta hasta el primer `{`/`[` antes de fallar.
- **Listas gigantes:** paginado en servidor (100 por página) y búsqueda con índices.
- **Credenciales:** se guardan en local en claro; documentado en el README.
- **Formato:** TV `.m3u8` si la cuenta lo permite, si no `.ts`; películas con su
  `container_extension` real.
- **Idempotencia:** cada sincronización reemplaza solo su `kind` dentro de una transacción.

## 5. Orden de construcción y estado

1. Rebanada vertical de TV: acceso → descarga → guardado → listado → M3U. **Hecho.**
2. Búsqueda, filtro por categoría, paginado. **Hecho.**
3. Grupos Películas y Series con selección al guardar y por lista. **Hecho.**
4. Export JSON agrupado y copiar URL. **Hecho.**
5. Selección de categorías al guardar y al actualizar una lista (modal). **Hecho.**

Próximo paso natural (no incluido): episodios de series, EPG o reproductor.
