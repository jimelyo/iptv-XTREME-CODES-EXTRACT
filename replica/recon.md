# Recon — IPTV Smarters Pro · sección XTREME CODES

## 1. Objetivo y alcance

- **App analizada:** `IPTV Smarters Pro.apk` (48,7 MB, build firmado 2024-09-07).
- **Paquete Android:** `com.nst.iptvsmarterstvbox`.
- **Corte elegido:** la pantalla de acceso `XTREME CODES` y lo que hace después: pedir al
  portal sus catálogos (TV en directo, películas y series) y guardarlos por grupos.
- **Fuera de alcance:** reproductor, episodios de series, EPG, VPN, Stalker/MAG, cuenta y
  compras de Smarters.

## 2. Fuentes y método

| fuente | qué aportó |
| --- | --- |
| `classes.dex` … `classes4.dex` (25 MB) | nombres de acciones y campos del protocolo |
| cadenas de texto del APK (136.941 líneas) | sentencias `CREATE TABLE` con el modelo de datos real |
| `AndroidManifest.xml` | paquete y componentes |

Método: lectura estática de cadenas del bytecode (sin descompilar a Java, sin ejecutar la app,
sin llamar a servidores de terceros). Nada del APK se copió al proyecto.

## 3. Qué es XTREME CODES

Una pantalla de login con tres campos — **servidor (URL), usuario, contraseña** — que habla el
protocolo `player_api.php`. No usa MAC ni portal MAG (eso es la vía Stalker, aparte).

Evidencia en el APK:

- `com/nst/iptvsmarterstvbox/model/callback/XtreamPanelAPICallback;` (callback del panel Xtream)
- identificadores de vista `tv_login_with_xtream_codes_api`, `iv_login_with_xtream_codes_api`,
  `rl_login_with_xtream_codes_api`
- cadenas de ruta: `/player_api.php`, `player_api.php`

## 4. Protocolo observado

| cadena en el APK | uso |
| --- | --- |
| `player_api.php` | endpoint base del portal |
| `get_live_categories` | categorías de canales en vivo |
| `get_live_streams` | lista de canales en vivo |
| `get_vod_categories`, `get_vod_streams`, `get_vod_info` | películas |
| `get_series_categories`, `get_series`, `get_series_info` | series |
| `get_short_epg`, `get_simple_data_table` | guía EPG |
| `user_info`, `server_info` | respuesta del login |
| `allowed_output_formats` | formatos que permite la cuenta |
| `stream_icon`, `epg_channel_id`, `category_id`, `tv_archive` | campos de cada canal |
| `/live/`, `/movie/`, `/series/` | rutas de reproducción |

Contrato que se implementó:

```
GET {portal}/player_api.php?username=U&password=P
  → { user_info: { auth, status, exp_date, max_connections, allowed_output_formats[] },
      server_info: { url, timezone, time_now } }

GET …&action=get_live_categories
  → [{ category_id, category_name, parent_id }]

GET …&action=get_live_streams[&category_id=N]
  → [{ num, name, stream_id, stream_icon, epg_channel_id, category_id, tv_archive, tv_archive_duration }]
```

URL de reproducción: `{portal}/live/{usuario}/{contraseña}/{stream_id}.{m3u8|ts}`.

Si un panel exige `category_id`, la app recorre las categorías una por una (fallback probado en
`getAllLiveStreams`).

## 5. Inventario de pantallas (recortado al corte)

| ID | pantalla | cómo se llega | propósito | componentes | estados |
| --- | --- | --- | --- | --- | --- |
| S01 | Acceso XTREME CODES | menú «Login with Xtream Codes API» | capturar servidor, usuario, contraseña | 3 inputs, botón, barra de progreso | vacío, cargando, error de red, credenciales inválidas |
| S02 | Carga de lista | tras login válido | descargar categorías y canales | progreso | cargando, error, vacío |
| S03 | Canales en vivo | tras la carga | navegar por categorías y canales | lista + selector de categoría | lleno, sin resultados |

## 6. Flujos

**F01 Acceso y descarga (camino feliz, 3 pasos)**
`S01` servidor + usuario + contraseña → `S02` descarga → `S03` canales disponibles.
Bordes: URL sin esquema, portal caído, credenciales rechazadas, cuenta caducada,
`get_live_streams` vacío sin `category_id`, listas de más de 30.000 canales.

**F02 Re-sincronizar** — repetir la descarga sin volver a escribir credenciales.

**F03 Exportar** — sacar la lista a un archivo que otro reproductor pueda leer.

## 7. Modelo de datos (inferido de las tablas del propio APK)

```
fuente (portal)     id, nombre, base_url, usuario, contraseña, estado,
                    exp_date, max_connections, formatos, timezone
categoría           id, fuente_id, category_id, category_name
canal               id, fuente_id, category_id, category_name, num, name, stream_id,
                    stream_icon, epg_channel_id, added, tv_archive, tv_archive_duration,
                    container_ext, stream_url
```

Confianza: **alta**. El APK crea literalmente `iptv_live_category(categoryID_live,
categoryname_live, paent_id)` e `iptv_live_streams(num, name, stream_type, stream_id,
stream_icon, epg_channel_id, added, categoryID, custom_sid, tv_archive, direct_source,
tv_archive_duration, …)` y guarda varios perfiles en `multi_user(name, username, password,
magportal, …)`.

## 8. Funciones: qué se clona y qué no

- Se clona: acceso, descarga de categorías y contenido de los tres grupos (TV, películas,
  series), selección de qué grupos guardar, varios perfiles, búsqueda/filtro,
  re-sincronización por grupo, exportación a M3U/JSON.
- No se clona: reproducción de vídeo, episodios de series, EPG, VPN, Stremio, Stalker/MAG,
  compras de la app. El reproductor y los episodios son semanas de trabajo cada uno.

## 9. Tamaño

**S/M.** Tres pantallas, tres entidades, una integración (HTTP + JSON). Lo difícil no es el
código: es aguantar portales lentos, JSON sucio y listas enormes, y no perder credenciales.

## 10. Siguiente paso

`replica/architecture.md` (ya escrito) → app construida en la raíz del proyecto.
