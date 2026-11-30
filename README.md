# Lista Xtreme Codes

App local que se conecta a un portal **Xtreme Codes** (el mismo acceso que la sección
`XTREME CODES` de IPTV Smarters Pro: servidor + usuario + contraseña) y guarda en tu equipo
los grupos que elijas: **TV en directo**, **Películas** y **Series**.

## Arrancar

Requiere **Node.js 22.5 o superior** (usa `node:sqlite`, sin dependencias).

```bash
node server.mjs          # o doble clic en start.cmd
```

Luego abre <http://127.0.0.1:7788>.

Para usar otro puerto: `node server.mjs --port=8080` o `IPTV_PORT=8080 node server.mjs`.

## Qué hace

1. **Probar** — consulta `player_api.php?username=…&password=…` y muestra estado de la
   cuenta, caducidad, conexiones permitidas, formatos y zona horaria del servidor.
2. **Elegir grupos** — en «Qué quieres guardar» marcas TV en directo, Películas, Series
   (o varias a la vez). Solo se descarga lo marcado.
3. **Elegir categorías** — pulsando «Elegir» en Categorías se cargan las categorías de los
   grupos marcados y puedes dejar solo las que te interesen (con «Todas» / «Ninguna» por
   grupo). Si no abres el selector, se guardan todas. Las flechas ▲ ▼ de cada categoría (o
   arrastrarla con el ratón) la mueven arriba o abajo, y el M3U se exporta en ese orden. Si
   arrastras cerca del borde superior o inferior, la lista se desplaza sola para llegar a las
   categorías que no se ven.
4. **Guardar** — pide solo las categorías elegidas y lo guarda en SQLite (`data/iptv.db`).
   La selección queda memorizada. Si tu portal no ofrece algún grupo, los demás se guardan
   igual y se avisa del fallo concreto.
5. **Explorar** — pestañas por grupo, buscador por nombre / EPG / ID, filtro por categoría y
   paginado de 100 en 100.
6. **Cambiar categorías de una lista** — el botón **Categorías** de la cabecera abre el mismo
   selector con lo que ya tienes guardado; al aplicar, descarga solo lo marcado y quita de la
   lista las categorías que desmarques. Ahí también puedes reordenarlas con ▲ ▼ o arrastrando
   con el ratón antes de guardar el M3U: primero salen los grupos de TV y después los de
   películas, cada uno en el orden que hayas dejado.
7. **Renombrar** — el icono ✎ junto a cada canal (en la tabla) permite editar su nombre; el
   botón **✎ Nombres** de la barra de búsqueda hace lo mismo con las categorías del grupo que
   estés viendo. El nombre editado se usa en la lista, en la búsqueda y en las exportaciones, y
   se conserva al pulsar **Actualizar** (se guarda aparte del nombre del portal). Para quitarlo,
   escribe el nombre original o vacía el campo.
8. **Actualizar** — vuelve a descargar los grupos y categorías seleccionados.
9. **Exportar** — M3U (TV y películas, con `tvg-id`, `tvg-logo` y `group-title`) o JSON
   completo agrupado por tipo, con los nombres editados.
10. **Idiomas** — botones **ES / EN / FR / AR** en la cabecera. Traducen toda la interfaz y el
    árabe se muestra de derecha a izquierda (`dir="rtl"`). La elección se recuerda en el
    navegador (`localStorage`). Los mensajes de error que devuelve el propio servidor siguen en
    español.
11. **Tema** — el botón ☀ / 🌙 de la cabecera alterna entre **tema oscuro** y **tema claro**. La
    elección se recuerda en el navegador (`localStorage`, clave `iptv-theme`); si no hay ninguna
    guardada se usa la del sistema.

URLs que construye la app:

- TV: `{portal}/live/{usuario}/{contraseña}/{stream_id}.m3u8` (o `.ts` según la cuenta).
- Películas: `{portal}/movie/{usuario}/{contraseña}/{stream_id}.{container_extension}`.
- Series: se guardan como **catálogo** (nombre, carátula, sinopsis, género, valoración,
  categoría). Los episodios no se descargan, así que no aparecen en el M3U: se consultarían
  uno a uno con `get_series_info` y eso son cientos de peticiones al portal.

## Dónde están los datos

- `data/iptv.db` — base SQLite con conexiones, categorías y contenido.
- La contraseña se guarda en ese archivo **en texto claro**, porque hace falta para volver a
  sincronizar y para armar las URLs de stream. Es un archivo local: no lo compartas.

## Probar sin un portal real

```bash
npm run mock     # portal falso en http://127.0.0.1:7799 (usuario demo / demo)
```

Trae 3 categorías de TV con 5 canales, 2 categorías de películas con 3 títulos y 2 series, para
probar también la selección de categorías. Después, en la app: URL `http://127.0.0.1:7799`,
usuario `demo`, contraseña `demo`.

## Alcance

Guarda catálogos; no reproduce vídeo ni gestiona EPG. El detalle del APK analizado y del
protocolo está en `replica/recon.md`.

## Estructura

```
server.mjs           servidor HTTP + API + exportaciones
lib/xtream.js        cliente de player_api.php (TV, películas, series)
lib/store.js         SQLite por tipo de contenido
public/              interfaz (HTML, CSS, JS sin frameworks)
test/mock-portal.mjs portal Xtreme Codes de prueba
test/rename-check.mjs prueba de nombres editados (canales y categorías)
replica/             recon, arquitectura, funciones y registro de construcción
```
