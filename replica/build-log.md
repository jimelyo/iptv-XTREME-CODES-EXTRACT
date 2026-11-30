# Build log

| fecha | pieza | estado | notas |
| --- | --- | --- | --- |
| 2026-11-29 | `lib/xtream.js` | hecho | login, categorías, canales, fallback por categoría, URLs de stream |
| 2026-11-29 | `lib/store.js` | hecho | SQLite, reemplazo transaccional por fuente |
| 2026-11-29 | `server.mjs` | hecho | API, M3U/JSON, estáticos; puerto 7788 (`--port`, `IPTV_PORT`) |
| 2026-11-29 | interfaz | hecho | formulario, perfiles, tabla paginada, búsqueda, filtro |
| 2026-11-29 | verificación | hecho | contra `test/mock-portal.mjs`: 201 + 3 categorías + 5 canales, búsqueda, filtro, M3U, JSON, sync, credenciales inválidas |
| 2026-11-29 | grupos TV / Películas / Series | hecho | columnas `kind`, pestañas, checkboxes al guardar, selectores por lista y exportación por tipo |
| 2026-11-29 | verificación grupos | hecho | 5 TV + 3 películas + 2 series guardadas; M3U con TV y películas; JSON agrupado; guardado sin grupos rechazado |
| 2026-11-29 | selección de categorías | hecho | descarga por categoría, selección memorizada en `sources.selection`, modal por lista |
| 2026-11-29 | verificación categorías | hecho | 2 categorías → 4 canales de 2 categorías; cambio a 1 categoría → 1 canal y selección persistida; categorías por credenciales y por lista |
| 2026-11-29 | orden de categorías en el M3U | hecho | flechas ▲ ▼ en el selector (formulario y modal); el orden viaja en `sources.selection` y el M3U agrupa en ese orden |
| 2026-11-29 | verificación orden | hecho | `test/order-check.mjs`: 10 comprobaciones (orden guardado, Cine antes que Deportes, Comedia antes que Acción, reordenar + Actualizar) |
| 2026-11-29 | desplazamiento al arrastrar | hecho | cerca de los bordes de la lista (~40 px) se desplaza hasta 18 px por fotograma y la fila arrastrada sigue al puntero |
| 2026-11-30 | instaladores Windows | hecho | `build/`: payload con Node 24.22.3 (x64 y ARM64), Inno Setup 6 → `.exe`, WiX v5 → `.msi`; instalación por usuario en `%LOCALAPPDATA%\Programs`, accesos directos y `--open` |
| 2026-11-29 | tema oscuro / claro | hecho | bloque `[data-theme='light']` con los mismos tokens, botón en la cabecera y preferencia en localStorage; `color-scheme` para controles nativos |
| 2026-11-29 | idiomas ES / EN / FR / AR | hecho | `public/i18n.js` con 4 diccionarios; `data-i18n` en el HTML; preferencia en localStorage; `dir=rtl` en árabe |

## Instaladores de Windows

- `build/payload.sh` descarga Node 24.22.3 oficial para `x64` y `arm64`, verifica el zip con el
  SHA-256 publicado por nodejs.org y monta `build/out/payload-<arch>/` (`node.exe` + `app/` con
  `server.mjs`, `lib`, `public`, `package.json` y el README).
- `build/app.iss` (Inno Setup 6) genera el `.exe`; `build/app.wxs` (WiX v5) genera el `.msi`. Los dos
  instalan **por usuario** en `%LOCALAPPDATA%\Programs\IPTV XTREME CODES EXTRACT`
  (`PrivilegesRequired=lowest` / `Scope="perUser"`), sin administrador, con accesos en el menú
  Inicio y en el escritorio que arrancan `node.exe app\server.mjs --open`.
- `server.mjs --open` (o `IPTV_OPEN=1`) abre el navegador al arrancar; el aviso de consola usa
  `store.DB_PATH` para mostrar la base real.
- Los datos quedan en `app\data\iptv.db`; al desinstalar se conserva esa carpeta porque la crea la
  app en tiempo de ejecución.
- `build/make-icon.mjs` dibuja el `.ico` (16-256 px, DIB) sin dependencias: Inno rechaza los ICO que
  solo llevan un PNG de 256 px.
- Compilación: `bash build/build.sh` (variables `ISCC` y `WIX`). WiX v7 no se usa porque exige
  aceptar el acuerdo OSMF; se compila con WiX v5.
- Verificado en Windows x64: instalación y desinstalación silenciosas del `.msi` y del `.exe`, app
  sirviendo HTML/JS/CSS/API en 7796 y base creada en `app\data`; los instaladores ARM64 se rechazan
  en x64 (MSI 1633, setup 1). Los binarios no están firmados: Smart App Control puede bloquearlos.

## Arranque de la app instalada (1.0.1)

- Síntoma: al abrir el acceso directo aparecía una ventana y se cerraba al instante. Causa: si el
  puerto 7788 estaba ocupado, `server.listen` emitía `EADDRINUSE` sin manejador y Node terminaba.
- Ahora el arranque prueba el puerto pedido y los 9 siguientes (`MAX_PORT_TRIES`); si el que
  responde en `/api/sources` es esta misma app, avisa y reutiliza esa ventana (abre el navegador con
  `--open`) en vez de fallar.
- Cualquier error fatal se muestra, se anota en `app-error.log` junto a la base y la ventana espera a
  que pulses Enter, en lugar de desaparecer.
- Verificado: app ya abierta → mensaje y salida 0; puerto ocupado por otro programa → pasa a 7801 y
  responde 200; puerto libre → 200; puerto 65535 ocupado → mensaje de error, registro y salida 1.

## Tema oscuro / claro

- Todos los colores salen de variables en `:root`; `[data-theme='light']` redefine los mismos
  tokens (fondo, paneles, líneas, texto, acentos, estados y sombras), así que no hay reglas
  duplicadas por tema.
- `color-scheme: dark` / `light` hace que los controles nativos (checkboxes, scrollbars) sigan
  el tema.
- Un script pequeñito en `<head>` fija `data-theme` antes del primer pintado leyendo
  `localStorage` (`iptv-theme`) o, si no hay nada guardado, `prefers-color-scheme`; así no
  parpadea al cargar. El botón `#btn-theme` de la cabecera alterna y guarda la elección.
- El icono del botón (sol en oscuro, luna en claro) y su `aria-label` traducido salen de CSS y de
  `t('theme.toggle')`.

## Nombres editados (canales y categorías)

- Columnas `custom_name` en `channels` y `categories` (migración `ALTER TABLE` al arrancar).
- `replaceKind` lee los nombres editados antes de borrar el tipo y los vuelve a aplicar, así
  que sobreviven a **Actualizar**.
- API: `PATCH /api/sources/:id/channels/:kind/:streamId` y
  `PATCH /api/sources/:id/categories/:kind/:categoryId` con `{customName}`; vacío = original.
- El nombre mostrado es `COALESCE(custom_name, name)` en canales, listado de categorías,
  búsqueda, `group-title` del M3U y export JSON (que incluye además `originalName`).
- UI: ✎ en la fila del canal (Enter guarda, Escape cancela) y modal «Nombres de categorías»
  por grupo.
- Prueba: `test/rename-check.mjs` (20 comprobaciones contra el portal simulado).

## Idiomas

- `public/i18n.js` exporta `LANGS`, `LOCALES` y `STRINGS` (es, en, fr, ar). `app.js` usa `t(clave,
  {vars})` y aplica los textos con `data-i18n`, `data-i18n-html` y `data-i18n-ph`.
- El idioma se guarda en `localStorage` (`iptv-lang`). Al cambiarlo se vuelven a pintar listas,
  pestañas, cabecera de tabla, filtro y canales, y se cierran los modales abiertos.
- El árabe pone `dir="rtl"` en `<html>`; los estilos de tabla, selector y acciones se ajustan
  con reglas `[dir='rtl']`.
- Fechas y números usan el locale del idioma (`es-ES`, `en-GB`, `fr-FR`, `ar-MA`).
- Los mensajes de error del servidor y del portal no se traducen (siguen en español).

## Orden de categorías (M3U)

- Además de ▲ ▼, cada fila es `draggable`: `dragstart` guarda la fila, `dragover` la inserta
  antes o después según la mitad de la fila de destino y `dragend` limpia el estado.
- **Desplazamiento al arrastrar:** el último `dragover` deja la lista y la `clientY` del puntero;
  un bucle `requestAnimationFrame` desplaza la lista cuando el puntero está a menos de 40 px de
  un borde (hasta 18 px por fotograma) y recoloca la fila arrastrada con una búsqueda binaria por
  la mitad de cada fila, así que funciona con cientos de categorías y sigue el ritmo del ratón.
  `dragend` cancela el bucle. Si el puntero sale de la lista, el `dragover` deja de apuntarla y el
  desplazamiento se detiene.

- El selector de categorías pinta ▲ ▼ en cada fila. El orden del DOM es el que se envía en
  `selection[kind]`, así que no hace falta tabla nueva: `sources.selection` ya guarda el array.
- Al abrir el selector de una lista existente, las categorías se ordenan según la selección
  guardada (`orderedCategories`); las que no estaban se quedan al final.
- `export.m3u` ordena por tipo (TV, películas, series), luego por la posición de la categoría
  en la selección y, dentro de cada grupo, por número de canal / nombre. Sin selección guardada
  se mantiene el orden anterior (número de canal).
- Prueba: `test/order-check.mjs` contra el portal simulado.
- Incidencia de la prueba: el puerto 7790 seguía ocupado por un servidor de una prueba
  anterior (EADDRINUSE) y el M3U salía con datos viejos; se cerró ese proceso y se repitió.

## Incidencias

- **Modal de categorías siempre visible y vacío:** `.modal { display: flex }` gana al
  `display: none` que el navegador aplica a `[hidden]`, así que la ventana se pintaba desde el
  principio sin contenido y sus botones no hacían nada. Corregido con
  `.modal[hidden] { display: none }`; además «Aplicar y actualizar» queda deshabilitado
  mientras cargan las categorías y el selector se limpia al cerrar.

- La consulta de recuentos necesitaba paréntesis en cada subconsulta (`SELECT s.*, (SELECT …)`).
- El endpoint de categorías devuelve `{ok:false,error}` por grupo para que un grupo caído no tumbe
  el selector entero.

- `PORT=0` viene definido en el entorno de esta máquina y anulaba el puerto por defecto; la app
  usa `IPTV_PORT` / `--port` y cae en 7788 si el valor no es válido.
- `fetchAndSave` leía `source.base_url` mientras `store.getSource` devuelve `baseUrl`; corregido
  (provocaba «Invalid URL» al guardar).

## Pendiente / no pedido

- Episodios de series (`get_series_info`), EPG, reproductor.
- El esquema cambió al añadir tipos: al arrancar se descartan las listas cacheadas del esquema
  anterior (solo el catálogo, no las conexiones) y hay que pulsar «Actualizar».
- Probado solo contra portal simulado: falta una prueba con un portal real del usuario.
