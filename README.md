# IPTV XTREME CODES EXTRACT

Aplicación de escritorio para Windows que guarda en tu equipo los grupos, categorías y canales de un
portal **Xtreme Codes** (el mismo `player_api.php` que usan apps como IPTV Smarters) y exporta la
lista en **M3U** o **JSON**. Todo se queda en tu PC: la app escucha solo en `127.0.0.1` y no envía
nada a terceros.

**Idiomas / Languages / Langues / اللغات:**
[Español](#español) · [English](#english) · [Français](#français) · [العربية](#العربية)

**Última versión: 1.0.6** ·
[Descargas](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest) ·
[Cambios](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases)

---

## Español

### Qué es

Una app de escritorio (Electron) con base de datos **SQLite** local. Te conectas con los mismos datos
que usas en la sección **XTREME CODES** (servidor, usuario y contraseña), eliges qué grupos y
categorías quieres guardar y la app descarga el catálogo a tu equipo para consultarlo y exportarlo
cuando quieras, sin depender del portal en ese momento.

### Todo lo que hace

**Conexión y cuenta**

- Comprueba las credenciales contra `player_api.php` sin guardar nada.
- Muestra estado de la cuenta, fecha de caducidad, conexiones activas y máximas, formatos permitidos,
  zona horaria del servidor y si la cuenta está activa o caducada.

**Descarga y almacenamiento**

- Guarda **TV en directo**, **Películas** y **Series** en SQLite, por grupos y categorías.
- Puedes guardar uno, dos o los tres grupos a la vez; cada lista recuerda qué tiene guardado.
- Los datos van a una base local por usuario de Windows y sobreviven a actualizaciones y
  desinstalaciones.

**Categorías**

- Selector por grupo con **Todas** y **Ninguna**.
- Orden con ▲ ▼ o arrastrando con el ratón; al arrastrar cerca del borde la lista se desplaza sola.
- El orden elegido se guarda y es el que se usa al exportar el M3U.
- El botón **Categorías** permite reabrir el selector con lo que ya tienes guardado y descargar o
  quitar categorías sin crear otra lista.

**Listas**

- Varias listas/portales guardados, cada uno con su nombre, recuentos por grupo, estado y caducidad.
- Cambio entre listas con un clic y borrado con confirmación (elimina también su contenido).

**Explorar**

- Pestañas por grupo con el número de elementos.
- Búsqueda por nombre, y también por EPG/ID en TV en directo.
- Filtro por categoría y paginado de 100 en 100 con contador de resultados.

**Renombrar**

- ✎ en cada canal o película: guarda el nombre editado y conserva el original para poder restaurarlo.
- ✎ **Nombres** para renombrar categorías por grupo.
- Los nombres editados se mantienen al pulsar **Actualizar**.

**Exportar**

- **M3U** con `tvg-id`, `tvg-logo`, `group-title` y los nombres editados, en el orden de categorías
  elegido.
- **JSON** agrupado por tipo (TV, películas, series) con la fecha de exportación.
- Botón **Copiar** en cada fila para llevar la URL del stream al portapapeles.

**Interfaz**

- Cuatro idiomas: **español, inglés, francés y árabe** (con diseño de derecha a izquierda para árabe).
  El idioma elegido se recuerda.
- **Botón de tema** en la cabecera: automático (el de Windows), claro u oscuro. La elección se guarda,
  y el modo automático sigue al sistema si cambia.
- **Versión instalada visible** arriba a la izquierda, junto al título.
- Ventana propia de escritorio, sin navegador ni consola; un segundo doble clic solo enfoca la ventana
  que ya está abierta.
- Menú contextual con **Cortar / Copiar / Pegar / Seleccionar todo** en los campos del portal, y
  **Copiar** cuando hay texto seleccionado.
- Los enlaces externos se abren en tu navegador, nunca dentro de la app.

**Actualizaciones**

- La app busca versiones nuevas en GitHub al arrancar y cada 6 horas (ver más abajo).

### Capturas

<img src="docs/conexion.png" alt="Conexión con el portal" width="760">

*Conexión: URL, usuario y contraseña, los grupos que quieres guardar y, al pulsar **Probar**, el
estado de la cuenta, su caducidad y las conexiones en uso.*

<img src="docs/categorias.png" alt="Selector de categorías" width="760">

*Selector de categorías: marca solo lo que quieres descargar, ordena con ▲ ▼ o arrastrando y el M3U
se exporta en ese orden.*

<img src="docs/exportacion.png" alt="Exportación M3U y JSON" width="760">

*Exportación: con la lista guardada, **M3U** y **JSON** descargan el catálogo completo.*

### Descargar e instalar (Windows 10/11)

| Instalador | Arquitectura | Cuándo usarlo |
| --- | --- | --- |
| [`…-1.0.6-x64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-x64-setup.exe) | x64 | PC normal con Windows de 64 bits |
| [`…-1.0.6-arm64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-arm64-setup.exe) | ARM64 | Surface / equipos Snapdragon (Windows on ARM) |
| [`…-1.0.6-x64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-x64.msi) | x64 | Instalación por directiva o con `msiexec /i` |
| [`…-1.0.6-arm64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-arm64.msi) | ARM64 | Igual, en equipos ARM |

- Se instala **solo para tu usuario** en `%LOCALAPPDATA%\Programs\IPTV XTREME CODES EXTRACT`, sin
  pedir administrador, con accesos en el menú Inicio y en el escritorio. Incluye Node.js 24.22.3:
  **no hace falta tener Node instalado**.
- Al abrirlo se abre **su propia ventana** (Electron): no hace falta navegador ni consola. La
  interfaz sigue escuchando solo en <http://127.0.0.1:7788>, por si quieres abrirla también en el
  navegador.
- Los datos quedan en `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db` y se conservan al
  actualizar o desinstalar.
- Comprueba la descarga con [`SHA256SUMS.txt`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/SHA256SUMS.txt).

### Cómo se usa

1. **Probar** — rellena URL del portal, usuario y contraseña, y pulsa **Probar** para ver estado,
   caducidad y conexiones de la cuenta.
2. **Elegir grupos** — en «Qué quieres guardar» marca TV en directo, Películas, Series o varias.
3. **Elegir categorías** — pulsa **Elegir** y deja solo las que quieras (**Todas** / **Ninguna**).
   Reordénalas con ▲ ▼ o arrastrando; si arrastras cerca del borde, la lista se desplaza sola.
4. **Guardar** — descarga solo lo marcado y lo guarda en la base local.
5. **Explorar** — pestañas TV / Películas / Series, buscador, filtro por categoría y paginado.
6. **Cambiar categorías** — el botón **Categorías** de la cabecera reabre el selector con lo que ya
   tienes guardado.
7. **Renombrar** — ✎ en cada canal o **✎ Nombres** para las categorías; se conserva al **Actualizar**.
8. **Copiar un stream** — el botón **Copiar** de cada fila lleva la URL al portapapeles.
9. **Actualizar** — vuelve a descargar los grupos marcados sin perder los nombres editados.
10. **Exportar** — **M3U** o **JSON** con la lista completa.
11. **Cambiar de lista** — pulsa otra lista en la barra lateral; **Eliminar** borra la lista activa.
12. **Idioma, tema y versión** — botones ES / EN / FR / AR; el botón ◐ / ☀ / 🌙 elige tema automático,
    claro u oscuro, y la versión instalada se ve arriba a la izquierda.

### Actualizaciones automáticas

- Al abrir la app, unos segundos después, se consulta la última release publicada en GitHub.
- Si hay una versión más nueva para tu arquitectura (x64 o ARM64), aparece un aviso con la versión
  nueva y la que tienes. Al aceptar, se descarga el instalador mostrando el avance en la barra de
  tareas, se abre el instalador y la app se cierra para dejarle paso.
- Si no hay novedades, no hay conexión o GitHub no responde, **no molesta**: la comprobación es
  silenciosa y el error solo queda en el registro. Se repite cada 6 horas mientras la app siga
  abierta.
- Se puede desactivar con la variable `IPTV_NO_UPDATE_CHECK=1`.
- La actualización automática usa el instalador **EXE (NSIS)**, que es el recomendado para uso
  normal. Si instalaste desde el **MSI**, actualiza con el MSI nuevo de la release.

### Datos y privacidad

- Todo se queda en tu equipo. La app escucha **solo en 127.0.0.1** y no envía nada a terceros; la
  única conexión externa es la consulta de actualizaciones a la API pública de GitHub, que se puede
  desactivar.
- La contraseña del portal se guarda en la base local **en texto claro**, porque hace falta para
  volver a sincronizar y para construir las URLs de reproducción. No compartas `data\iptv.db`.
- El registro de errores está en `%APPDATA%\IPTV XTREME CODES EXTRACT\data\app-error.log`.

### Solución de problemas

- **No se abre o se cierra**: el motivo queda escrito en
  `%APPDATA%\IPTV XTREME CODES EXTRACT\data\app-error.log`. Si ya hay una ventana abierta, el segundo
  doble clic solo la enfoca.
- **Windows lo bloquea o SmartScreen avisa**: los instaladores no están firmados. En equipos con
  **Smart App Control** activado puede bloquear el `.exe`; instala entonces desde el `.msi`.
- **Mi lista no aparece**: la base está en `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db` y cada
  usuario de Windows tiene la suya. Si venías de la versión de consola, copia ahí el `iptv.db`
  antiguo.
- **No aparece el aviso de versión nueva**: puede que ya tengas la última, que no haya red, o que la
  comprobación esté desactivada (`IPTV_NO_UPDATE_CHECK=1`). También puedes descargar la release a mano.
- **El puerto está ocupado**: si el 7788 está en uso, la app prueba el 7789, 7790… hasta encontrar uno
  libre.

### Desde el código

Requiere **Node.js 24 o superior** (usa `node:sqlite`, sin dependencias externas).

```bash
npm install
npm start                 # app de escritorio (Electron)
npm run start:web         # modo navegador
node server.mjs           # http://127.0.0.1:7788
node server.mjs --open    # además abre el navegador
node server.mjs --port=8080
```

| Variable | Para qué |
| --- | --- |
| `IPTV_PORT` | Puerto del servidor local (7788 por defecto). |
| `IPTV_HOST` | Interfaz de escucha (`127.0.0.1` por defecto). |
| `IPTV_DATA_DIR` | Carpeta de la base de datos (en Electron, `%APPDATA%\IPTV XTREME CODES EXTRACT\data`). |
| `IPTV_OPEN=1` | Abre el navegador al arrancar en modo web. |
| `IPTV_DEBUG=1` | Registra en consola la carga, los menús y las comprobaciones de actualización. |
| `IPTV_NO_UPDATE_CHECK=1` | Desactiva la búsqueda de actualizaciones. |

Las URLs que genera son `{portal}/live/{usuario}/{contraseña}/{id}.m3u8` y
`{portal}/movie/{usuario}/{contraseña}/{id}.{ext}`; las series se guardan como catálogo, sin
episodios.

### Probar sin un portal real

```bash
npm run mock                 # portal falso en http://127.0.0.1:7799 (usuario demo / demo)
node test/order-check.mjs    # orden de categorías y M3U
node test/rename-check.mjs   # nombres editados
```

### Compilar los instaladores

```bash
npm install
npm run dist      # EXE (NSIS) y MSI para x64 y ARM64 en build/out/electron
```

Usa **electron-builder** con el icono de `electron/icon.ico` (regenerable con `npm run icon`).

### Límites conocidos

- Solo **Windows 10/11**. No hay APK: Electron no existe en Android y la app necesita `node:sqlite`,
  que Android no incluye.
- Las series se guardan como catálogo (título, carátula, valoración), **sin episodios**.
- La app **no reproduce** los streams ni gestiona EPG: guarda, organiza y exporta la lista.
- Los instaladores no están firmados digitalmente.

---

## English

### What it is

A desktop app (Electron) with a local **SQLite** database. Sign in with the same details you use in
the **XTREME CODES** section (server, username and password), pick the groups and categories you want
to keep, and the app downloads the catalogue to your computer so you can browse and export it
whenever you like, even without the portal being reachable.

### Everything it does

**Connection and account**

- Checks the credentials against `player_api.php` without saving anything.
- Shows account status, expiry date, active and maximum connections, allowed formats, server time
  zone and whether the account is active or expired.

**Downloading and storage**

- Stores **Live TV**, **Movies** and **Series** in SQLite, by group and category.
- You can save one, two or all three groups at once; each list remembers what it holds.
- Data lives in one local database per Windows user and survives updates and uninstalls.

**Categories**

- Per-group picker with **All** and **None**.
- Order with ▲ ▼ or by dragging with the mouse; near the edge the list scrolls by itself.
- The chosen order is saved and is the order used when exporting the M3U.
- The **Categories** button reopens the picker with what you already have, so you can add or remove
  categories without creating another list.

**Lists**

- Several saved lists/portals, each with its name, per-group counts, status and expiry.
- Switch lists with one click and delete one with confirmation (its content goes too).

**Browsing**

- Tabs per group with item counts.
- Search by name, and by EPG/ID for live TV.
- Category filter and 100-per-page paging with a result counter.

**Renaming**

- ✎ on each channel or movie: saves the edited name and keeps the original so it can be restored.
- ✎ **Names** to rename categories per group.
- Edited names survive **Refresh**.

**Exporting**

- **M3U** with `tvg-id`, `tvg-logo`, `group-title` and the edited names, in the chosen category order.
- **JSON** grouped by type (TV, movies, series) with the export date.
- **Copy** button on each row to put the stream URL on the clipboard.

**Interface**

- Four languages: **Spanish, English, French and Arabic** (right-to-left layout for Arabic). The
  chosen language is remembered.
- **Theme button** in the header: automatic (Windows), light or dark. The choice is saved, and
  automatic follows the system if it changes.
- **Installed version visible** at the top left, next to the title.
- Its own desktop window, no browser and no console; a second double click just focuses the window
  that is already open.
- Context menu with **Cut / Copy / Paste / Select all** in the portal fields, and **Copy** when text
  is selected.
- External links open in your browser, never inside the app.

**Updates**

- The app checks GitHub for new versions on start-up and every 6 hours (see below).

### Screenshots

<img src="docs/conexion.png" alt="Connecting to the portal" width="760">

*Connection: portal URL, username and password, the groups to save and, after pressing **Test**, the
account status, its expiry date and the connections in use.*

<img src="docs/categorias.png" alt="Category picker" width="760">

*Category picker: tick only what you want to download, reorder with ▲ ▼ or by dragging, and the M3U
is exported in that order.*

<img src="docs/exportacion.png" alt="M3U and JSON export" width="760">

*Export: once the list is saved, **M3U** and **JSON** download the whole catalogue.*

### Download and install (Windows 10/11)

| Installer | Architecture | When to use it |
| --- | --- | --- |
| [`…-1.0.6-x64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-x64-setup.exe) | x64 | Regular 64-bit Windows PC |
| [`…-1.0.6-arm64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-arm64-setup.exe) | ARM64 | Surface / Snapdragon devices (Windows on ARM) |
| [`…-1.0.6-x64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-x64.msi) | x64 | Managed installs or `msiexec /i` |
| [`…-1.0.6-arm64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-arm64.msi) | ARM64 | Same, on ARM devices |

- Installs **for the current user only** in `%LOCALAPPDATA%\Programs\IPTV XTREME CODES EXTRACT`, with
  no admin prompt, plus Start Menu and desktop shortcuts. It bundles Node.js 24.22.3, so **Node is
  not required**.
- Launching it opens **its own window** (Electron): no browser and no console needed. The UI still
  listens on <http://127.0.0.1:7788> only, in case you want it in a browser too.
- Your data lives in `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db` and survives updates and
  uninstalls.
- Check your download against [`SHA256SUMS.txt`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/SHA256SUMS.txt).

### How to use it

1. **Test** — fill in portal URL, username and password, press **Test** to see status, expiry and
   connections.
2. **Pick groups** — under “What to save” tick Live TV, Movies, Series or several.
3. **Pick categories** — press **Choose** and keep only what you want (**All** / **None**). Reorder
   with ▲ ▼ or by dragging; near the edge the list scrolls by itself.
4. **Save** — it downloads only what is ticked and stores it locally.
5. **Browse** — TV / Movies / Series tabs, search box, category filter and paging.
6. **Change categories** — the **Categories** button reopens the picker with what you already have.
7. **Rename** — ✎ on each channel, or **✎ Names** for categories; names survive **Refresh**.
8. **Copy a stream** — the **Copy** button on each row puts the URL on the clipboard.
9. **Refresh** — re-downloads the ticked groups without losing edited names.
10. **Export** — **M3U** or **JSON** with the whole list.
11. **Switch lists** — click another list in the sidebar; **Delete** removes the active one.
12. **Language, theme and version** — ES / EN / FR / AR buttons; the ◐ / ☀ / 🌙 button picks
    automatic, light or dark, and the installed version is shown at the top left.

### Automatic updates

- A few seconds after opening, the app asks GitHub for the latest published release.
- If there is a newer version for your architecture (x64 or ARM64), a dialog shows the new version
  and yours. If you accept, the installer is downloaded with progress on the taskbar, the installer
  opens and the app closes to let it work.
- If there is nothing new, no network, or GitHub does not answer, it **stays quiet**: the check is
  silent and the error only goes to the log. It repeats every 6 hours while the app stays open.
- Disable it with `IPTV_NO_UPDATE_CHECK=1`.
- The automatic update uses the **EXE (NSIS)** installer, which is the recommended one for normal
  use. If you installed from the **MSI**, update with the new MSI from the release.

### Data and privacy

- Everything stays on your machine. The app listens on **127.0.0.1 only** and sends nothing to third
  parties; the only external connection is the update check against GitHub's public API, which can be
  turned off.
- The portal password is stored in the local database **in plain text**, because it is needed to
  re-sync and to build playback URLs. Do not share `data\iptv.db`.
- The error log is at `%APPDATA%\IPTV XTREME CODES EXTRACT\data\app-error.log`.

### Troubleshooting

- **It does not open, or closes**: the reason is written to
  `%APPDATA%\IPTV XTREME CODES EXTRACT\data\app-error.log`. If a window is already open, a second
  double click just focuses it.
- **Windows blocks it or SmartScreen warns**: the installers are not code-signed. On machines with
  **Smart App Control** the `.exe` may be blocked — use the `.msi` instead.
- **My list is missing**: the database is at `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db`, and
  each Windows user has their own. Coming from the console version? Copy your old `iptv.db` there.
- **No update notice appears**: you may already be on the latest version, there may be no network, or
  the check may be disabled (`IPTV_NO_UPDATE_CHECK=1`). You can always download the release by hand.
- **The port is taken**: if 7788 is busy, the app tries 7789, 7790… until it finds a free one.

### From source

Requires **Node.js 24 or newer** (it uses `node:sqlite`; no external dependencies).

```bash
npm install
npm start                 # desktop app (Electron)
npm run start:web         # browser mode
node server.mjs           # http://127.0.0.1:7788
node server.mjs --open    # also opens the browser
node server.mjs --port=8080
```

| Variable | What it is for |
| --- | --- |
| `IPTV_PORT` | Local server port (7788 by default). |
| `IPTV_HOST` | Listen interface (`127.0.0.1` by default). |
| `IPTV_DATA_DIR` | Database folder (in Electron, `%APPDATA%\IPTV XTREME CODES EXTRACT\data`). |
| `IPTV_OPEN=1` | Opens the browser on start in web mode. |
| `IPTV_DEBUG=1` | Logs loading, menus and update checks to the console. |
| `IPTV_NO_UPDATE_CHECK=1` | Turns off the update check. |

Stream URLs are `{portal}/live/{user}/{password}/{id}.m3u8` and
`{portal}/movie/{user}/{password}/{id}.{ext}`; series are stored as a catalogue, without episodes.

### Test without a real portal

```bash
npm run mock                 # fake portal at http://127.0.0.1:7799 (user demo / demo)
node test/order-check.mjs    # category order and M3U
node test/rename-check.mjs   # edited names
```

### Build the installers

```bash
npm install
npm run dist      # NSIS EXE and MSI for x64 and ARM64 in build/out/electron
```

Uses **electron-builder** with the icon in `electron/icon.ico` (regenerate with `npm run icon`).

### Known limits

- **Windows 10/11** only. There is no APK: Electron does not exist on Android and the app needs
  `node:sqlite`, which Android does not ship.
- Series are stored as a catalogue (title, artwork, rating), **without episodes**.
- The app does **not play** the streams or handle EPG: it saves, organises and exports the list.
- The installers are not digitally signed.

---

## Français

### Ce que c'est

Une application de bureau (Electron) avec une base **SQLite** locale. Connectez-vous avec les mêmes
identifiants que dans la section **XTREME CODES** (serveur, utilisateur et mot de passe), choisissez
les groupes et catégories à conserver, et l'application télécharge le catalogue sur votre PC pour le
consulter et l'exporter quand vous voulez, même sans le portail.

### Tout ce qu'elle fait

**Connexion et compte**

- Vérifie les identifiants auprès de `player_api.php` sans rien enregistrer.
- Affiche l'état du compte, la date d'expiration, les connexions actives et maximales, les formats
  autorisés, le fuseau horaire du serveur et si le compte est actif ou expiré.

**Téléchargement et stockage**

- Enregistre **TV en direct**, **Films** et **Séries** dans SQLite, par groupes et catégories.
- Vous pouvez enregistrer un, deux ou les trois groupes à la fois ; chaque liste retient son contenu.
- Les données vivent dans une base locale par utilisateur Windows et survivent aux mises à jour et
  aux désinstallations.

**Catégories**

- Sélecteur par groupe avec **Toutes** et **Aucune**.
- Ordre avec ▲ ▼ ou par glisser-déposer ; près du bord la liste défile seule.
- L'ordre choisi est enregistré et c'est celui utilisé pour exporter le M3U.
- Le bouton **Catégories** rouvre le sélecteur avec l'existant, pour ajouter ou retirer des
  catégories sans créer une autre liste.

**Listes**

- Plusieurs listes/portails enregistrés, chacun avec son nom, ses compteurs par groupe, son état et
  son expiration.
- Changement de liste en un clic et suppression avec confirmation (son contenu part aussi).

**Parcourir**

- Onglets par groupe avec le nombre d'éléments.
- Recherche par nom, et par EPG/ID pour la TV en direct.
- Filtre par catégorie et pagination de 100 en 100 avec compteur de résultats.

**Renommer**

- ✎ sur chaque chaîne ou film : enregistre le nom modifié et garde l'original pour le restaurer.
- ✎ **Noms** pour renommer les catégories par groupe.
- Les noms modifiés survivent à **Actualiser**.

**Exporter**

- **M3U** avec `tvg-id`, `tvg-logo`, `group-title` et les noms modifiés, dans l'ordre des catégories
  choisi.
- **JSON** groupé par type (TV, films, séries) avec la date d'export.
- Bouton **Copier** sur chaque ligne pour mettre l'URL du flux dans le presse-papiers.

**Interface**

- Quatre langues : **espagnol, anglais, français et arabe** (mise en page de droite à gauche pour
  l'arabe). La langue choisie est mémorisée.
- **Bouton de thème** dans l'en-tête : automatique (celui de Windows), clair ou sombre. Le choix est
  enregistré, et le mode automatique suit le système s'il change.
- **Version installée visible** en haut à gauche, à côté du titre.
- Sa propre fenêtre de bureau, sans navigateur ni console ; un second double-clic active simplement
  la fenêtre déjà ouverte.
- Menu contextuel avec **Couper / Copier / Coller / Tout sélectionner** dans les champs du portail, et
  **Copier** quand du texte est sélectionné.
- Les liens externes s'ouvrent dans votre navigateur, jamais dans l'application.

**Mises à jour**

- L'application cherche de nouvelles versions sur GitHub au démarrage et toutes les 6 heures (voir
  plus bas).

### Captures

<img src="docs/conexion.png" alt="Connexion au portail" width="760">

*Connexion : URL du portail, utilisateur et mot de passe, les groupes à enregistrer et, après
**Tester**, l'état du compte, son expiration et les connexions utilisées.*

<img src="docs/categorias.png" alt="Sélecteur de catégories" width="760">

*Sélecteur de catégories : cochez seulement ce que vous voulez télécharger, réordonnez avec ▲ ▼ ou
par glisser-déposer ; le M3U est exporté dans cet ordre.*

<img src="docs/exportacion.png" alt="Export M3U et JSON" width="760">

*Export : une fois la liste enregistrée, **M3U** et **JSON** téléchargent tout le catalogue.*

### Télécharger et installer (Windows 10/11)

| Programme d'installation | Architecture | Quand l'utiliser |
| --- | --- | --- |
| [`…-1.0.6-x64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-x64-setup.exe) | x64 | PC Windows 64 bits classique |
| [`…-1.0.6-arm64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-arm64-setup.exe) | ARM64 | Surface / appareils Snapdragon (Windows on ARM) |
| [`…-1.0.6-x64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-x64.msi) | x64 | Déploiement géré ou `msiexec /i` |
| [`…-1.0.6-arm64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-arm64.msi) | ARM64 | Idem, sur appareils ARM |

- Installation **pour l'utilisateur courant** dans `%LOCALAPPDATA%\Programs\IPTV XTREME CODES
  EXTRACT`, sans droits d'administrateur, avec raccourcis dans le menu Démarrer et sur le bureau.
  Node.js 24.22.3 est inclus : **Node n'est pas nécessaire**.
- Au lancement s'ouvre **sa propre fenêtre** (Electron) : aucun navigateur ni console. L'interface
  n'écoute toujours que sur <http://127.0.0.1:7788>, si vous voulez aussi l'ouvrir dans un navigateur.
- Les données restent dans `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db` et survivent aux mises
  à jour et à la désinstallation.
- Vérifiez le téléchargement avec [`SHA256SUMS.txt`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/SHA256SUMS.txt).

### Comment l'utiliser

1. **Tester** — saisissez l'URL du portail, l'utilisateur et le mot de passe, puis **Tester** pour
   voir l'état, l'expiration et les connexions.
2. **Choisir les groupes** — cochez TV en direct, Films, Séries ou plusieurs.
3. **Choisir les catégories** — **Choisir**, puis gardez seulement celles voulues (**Toutes** /
   **Aucune**). Réordonnez avec ▲ ▼ ou par glisser-déposer ; près du bord la liste défile seule.
4. **Enregistrer** — télécharge uniquement ce qui est coché et le stocke en local.
5. **Explorer** — onglets TV / Films / Séries, recherche, filtre par catégorie et pagination.
6. **Changer les catégories** — le bouton **Catégories** rouvre le sélecteur avec l'existant.
7. **Renommer** — ✎ sur chaque chaîne ou **✎ Noms** pour les catégories ; conservés après
   **Actualiser**.
8. **Copier un flux** — le bouton **Copier** de chaque ligne met l'URL dans le presse-papiers.
9. **Actualiser** — retélécharge les groupes cochés sans perdre les noms modifiés.
10. **Exporter** — **M3U** ou **JSON** avec la liste complète.
11. **Changer de liste** — cliquez une autre liste dans la barre latérale ; **Supprimer** efface la
    liste active.
12. **Langue, thème et version** — boutons ES / EN / FR / AR ; le bouton ◐ / ☀ / 🌙 choisit
    automatique, clair ou sombre, et la version installée s'affiche en haut à gauche.

### Mises à jour automatiques

- Quelques secondes après l'ouverture, l'application demande à GitHub la dernière version publiée.
- S'il existe une version plus récente pour votre architecture (x64 ou ARM64), une fenêtre affiche la
  nouvelle version et la vôtre. Si vous acceptez, l'installateur est téléchargé avec la progression
  dans la barre des tâches, l'installateur s'ouvre et l'application se ferme pour lui laisser la
  place.
- Sans nouveauté, sans réseau ou sans réponse de GitHub, elle **reste discrète** : la vérification est
  silencieuse et l'erreur va seulement au journal. Elle se répète toutes les 6 heures tant que
  l'application reste ouverte.
- Désactivable avec `IPTV_NO_UPDATE_CHECK=1`.
- La mise à jour automatique utilise l'installateur **EXE (NSIS)**, recommandé pour un usage normal.
  Si vous avez installé depuis le **MSI**, mettez à jour avec le nouveau MSI de la release.

### Données et confidentialité

- Tout reste sur votre machine. L'application n'écoute que sur **127.0.0.1** et n'envoie rien à des
  tiers ; la seule connexion externe est la vérification de mise à jour auprès de l'API publique de
  GitHub, désactivable.
- Le mot de passe du portail est stocké **en clair** dans la base locale, car il est nécessaire pour
  resynchroniser et construire les URL de lecture — ne partagez pas `data\iptv.db`.
- Le journal d'erreurs est dans `%APPDATA%\IPTV XTREME CODES EXTRACT\data\app-error.log`.

### Dépannage

- **Elle ne s'ouvre pas, ou se ferme** : la raison est écrite dans
  `%APPDATA%\IPTV XTREME CODES EXTRACT\data\app-error.log`. Si une fenêtre est déjà ouverte, un
  second double-clic l'active.
- **Windows le bloque ou SmartScreen avertit** : les installateurs ne sont pas signés. Avec **Smart
  App Control**, le `.exe` peut être bloqué — utilisez alors le `.msi`.
- **Ma liste n'apparaît pas** : la base est dans `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db`,
  et chaque utilisateur Windows a la sienne. Vous veniez de la version console ? Copiez-y votre
  ancien `iptv.db`.
- **Aucun avis de nouvelle version** : vous avez peut-être déjà la dernière, il n'y a peut-être pas de
  réseau, ou la vérification est désactivée (`IPTV_NO_UPDATE_CHECK=1`). Vous pouvez toujours
  télécharger la release à la main.
- **Le port est occupé** : si 7788 est pris, l'application essaie 7789, 7790… jusqu'à en trouver un
  libre.

### Depuis les sources

Nécessite **Node.js 24 ou plus** (module `node:sqlite`, aucune dépendance externe).

```bash
npm install
npm start                 # application de bureau (Electron)
npm run start:web         # mode navigateur
node server.mjs           # http://127.0.0.1:7788
node server.mjs --open    # ouvre aussi le navigateur
node server.mjs --port=8080
```

| Variable | À quoi elle sert |
| --- | --- |
| `IPTV_PORT` | Port du serveur local (7788 par défaut). |
| `IPTV_HOST` | Interface d'écoute (`127.0.0.1` par défaut). |
| `IPTV_DATA_DIR` | Dossier de la base (dans Electron, `%APPDATA%\IPTV XTREME CODES EXTRACT\data`). |
| `IPTV_OPEN=1` | Ouvre le navigateur au démarrage en mode web. |
| `IPTV_DEBUG=1` | Journalise le chargement, les menus et les vérifications de mise à jour. |
| `IPTV_NO_UPDATE_CHECK=1` | Désactive la recherche de mises à jour. |

Les URL générées sont `{portail}/live/{utilisateur}/{motdepasse}/{id}.m3u8` et
`{portail}/movie/{utilisateur}/{motdepasse}/{id}.{ext}` ; les séries sont stockées comme catalogue,
sans épisodes.

### Tester sans portail réel

```bash
npm run mock                 # portail fictif sur http://127.0.0.1:7799 (demo / demo)
node test/order-check.mjs    # ordre des catégories et M3U
node test/rename-check.mjs   # noms modifiés
```

### Compiler les installateurs

```bash
npm install
npm run dist      # EXE (NSIS) et MSI pour x64 et ARM64 dans build/out/electron
```

Utilise **electron-builder** avec l'icône `electron/icon.ico` (regénérable via `npm run icon`).

### Limites connues

- **Windows 10/11** uniquement. Pas d'APK : Electron n'existe pas sur Android et l'application a
  besoin de `node:sqlite`, absent d'Android.
- Les séries sont stockées comme catalogue (titre, visuel, note), **sans épisodes**.
- L'application **ne lit pas** les flux et ne gère pas l'EPG : elle enregistre, organise et exporte la
  liste.
- Les installateurs ne sont pas signés numériquement.

---

<div dir="rtl" lang="ar">

## العربية

### ما هي

تطبيقة سطح مكتب (Electron) مع قاعدة بيانات **SQLite** محلية. سجّل الدخول بنفس بيانات قسم
**XTREME CODES** (الخادم واسم المستخدم وكلمة المرور)، واختر المجموعات والفئات التي تريد حفظها،
فتنزّل التطبيقة الفهرس إلى جهازك لتصفحه وتصديره وقتما تشاء حتى دون الاتصال بالبوابة.

### كل ما تفعله

**الاتصال والحساب**

- تتحقق من بيانات الدخول عبر `player_api.php` دون حفظ أي شيء.
- تعرض حالة الحساب وتاريخ الانتهاء وعدد الاتصالات النشطة والحد الأقصى والصيغ المسموحة والمنطقة
  الزمنية للخادم، وما إذا كان الحساب نشطًا أو منتهيًا.

**التنزيل والتخزين**

- تحفظ **البث المباشر** و**الأفلام** و**المسلسلات** في SQLite حسب المجموعات والفئات.
- يمكن حفظ مجموعة واحدة أو اثنتين أو الثلاث معًا، وكل قائمة تتذكر ما حفظته.
- تُحفظ البيانات في قاعدة محلية لكل مستخدم Windows وتبقى بعد التحديث وإزالة التثبيت.

**الفئات**

- منتقي لكل مجموعة مع **الكل** و**لا شيء**.
- الترتيب بالأسهم ▲ ▼ أو بالسحب بالماوس؛ وعند الاقتراب من الحافة تتحرك القائمة تلقائيًا.
- يُحفظ الترتيب المختار وهو المستخدم عند تصدير M3U.
- زر **الفئات** يعيد فتح المنتقي بما لديك، لإضافة فئات أو إزالتها دون إنشاء قائمة أخرى.

**القوائم**

- عدة قوائم/بوابات محفوظة، لكل واحدة اسمها وعدد عناصر كل مجموعة وحالتها وتاريخ انتهائها.
- التنقل بين القوائم بنقرة واحدة والحذف بعد تأكيد (يمسح محتواها أيضًا).

**التصفح**

- تبويبات لكل مجموعة مع عدد العناصر.
- بحث بالاسم، وبالمعرّف/EPG في البث المباشر.
- تصفية حسب الفئة وتقسيم الصفحات 100 لكل صفحة مع عدّاد للنتائج.

**إعادة التسمية**

- ✎ بجانب كل قناة أو فيلم: يحفظ الاسم المعدّل ويحتفظ بالأصل لاستعادته.
- ✎ **الأسماء** لإعادة تسمية الفئات لكل مجموعة.
- تبقى الأسماء المعدّلة بعد **تحديث**.

**التصدير**

- **M3U** مع `tvg-id` و`tvg-logo` و`group-title` والأسماء المعدّلة، بالترتيب المختار للفئات.
- **JSON** مجمّعًا حسب النوع (بث، أفلام، مسلسلات) مع تاريخ التصدير.
- زر **نسخ** في كل صف لوضع رابط البث في الحافظة.

**الواجهة**

- أربع لغات: **الإسبانية والإنجليزية والفرنسية والعربية** (تنسيق من اليمين إلى اليسار للعربية).
  تُحفظ اللغة المختارة.
- **زر المظهر** في الشريط العلوي: تلقائي (مظهر Windows) أو فاتح أو داكن. يُحفظ الاختيار، ويتبع
  الوضع التلقائي إعداد النظام إذا تغيّر.
- **الإصدار المثبّت ظاهر** في أعلى اليسار بجانب العنوان.
- نافذة سطح مكتب خاصة، بلا متصفح ولا طرفية؛ والنقر المزدوج الثاني يكتفي بإحضار النافذة المفتوحة.
- قائمة سياقية مع **قص / نسخ / لصق / تحديد الكل** في حقول البوابة، و**نسخ** عند تحديد نص.
- تُفتح الروابط الخارجية في المتصفح، وليس داخل التطبيقة.

**التحديثات**

- تبحث التطبيقة عن إصدارات جديدة على GitHub عند التشغيل وكل 6 ساعات (انظر أدناه).

### لقطات الشاشة

<img src="docs/conexion.png" alt="الاتصال بالبوابة" width="760">

*الاتصال: عنوان البوابة واسم المستخدم وكلمة المرور، والمجموعات التي تريد حفظها، وعند الضغط على
**اختبار** تظهر حالة الحساب وتاريخ انتهائه والاتصالات المستخدمة.*

<img src="docs/categorias.png" alt="منتقي الفئات" width="760">

*منتقي الفئات: علّم ما تريد تنزيله فقط، وأعد الترتيب بالأسهم ▲ ▼ أو بالسحب، ويُصدَّر M3U بذلك
الترتيب.*

<img src="docs/exportacion.png" alt="تصدير M3U وJSON" width="760">

*التصدير: بعد حفظ القائمة ينزّل **M3U** و**JSON** الفهرس كاملًا.*

### التنزيل والتثبيت (Windows 10/11)

| المثبِّت | المعمارية | متى تستخدمه |
| --- | --- | --- |
| [`…-1.0.6-x64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-x64-setup.exe) | x64 | حاسوب Windows عادي 64 بت |
| [`…-1.0.6-arm64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-arm64-setup.exe) | ARM64 | أجهزة Surface / Snapdragon (Windows on ARM) |
| [`…-1.0.6-x64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-x64.msi) | x64 | تثبيت مُدار أو عبر `msiexec /i` |
| [`…-1.0.6-arm64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.6-arm64.msi) | ARM64 | المثل على أجهزة ARM |

- التثبيت **للمستخدم الحالي فقط** في `%LOCALAPPDATA%\Programs\IPTV XTREME CODES EXTRACT` دون
  صلاحيات المدير، مع اختصارات في قائمة ابدأ وعلى سطح المكتب. يتضمن Node.js 24.22.3، فلا حاجة إلى
  تثبيت Node.
- عند التشغيل تُفتح **نافذة التطبيقة نفسها** (Electron) دون متصفح أو طرفية. وتبقى الواجهة تستمع
  على <http://127.0.0.1:7788> فقط، إن أردت فتحها في متصفح أيضًا.
- تُحفظ البيانات في `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db` وتبقى بعد التحديث أو إزالة
  التثبيت.
- تحقّق من التنزيل عبر [`SHA256SUMS.txt`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/SHA256SUMS.txt).

### كيف تستخدمها

1. **اختبار** — أدخل عنوان البوابة واسم المستخدم وكلمة المرور ثم اضغط **اختبار** لعرض الحالة
   وتاريخ الانتهاء والاتصالات.
2. **اختيار المجموعات** — في «ما تريد حفظه» علّم البث المباشر أو الأفلام أو المسلسلات.
3. **اختيار الفئات** — اضغط **اختيار** وأبقِ ما تريد فقط (**الكل** / **لا شيء**). أعد الترتيب
   بالأسهم ▲ ▼ أو بالسحب؛ وعند الاقتراب من الحافة تتحرك القائمة تلقائيًا.
4. **حفظ** — ينزّل ما تم تعليمه فقط ويحفظه محليًا.
5. **استعراض** — تبويبات البث المباشر / الأفلام / المسلسلات، وبحث، وتصفية حسب الفئة، وتقسيم
   الصفحات.
6. **تغيير الفئات** — زر **الفئات** يعيد فتح المنتقي بما لديك.
7. **إعادة التسمية** — ✎ بجانب كل قناة أو **✎ الأسماء** للفئات، وتبقى بعد **تحديث**.
8. **نسخ رابط البث** — زر **نسخ** في كل صف يضع الرابط في الحافظة.
9. **تحديث** — يعيد تنزيل المجموعات المعلَّمة دون فقدان الأسماء المعدّلة.
10. **تصدير** — **M3U** أو **JSON** بالقائمة كاملة.
11. **تغيير القائمة** — اضغط قائمة أخرى في الشريط الجانبي؛ و**حذف** يمسح القائمة النشطة.
12. **اللغة والمظهر والإصدار** — أزرار ES / EN / FR / AR؛ وزر ◐ / ☀ / 🌙 يختار تلقائي أو فاتح أو
    داكن، ويظهر الإصدار المثبّت في أعلى اليسار.

### التحديثات التلقائية

- بعد ثوانٍ من الفتح تسأل التطبيقة GitHub عن أحدث إصدار منشور.
- إذا وُجد إصدار أحدث لمعماريتك (x64 أو ARM64) تظهر نافذة بالإصدار الجديد وإصدارك الحالي. وعند
  الموافقة يُنزَّل المثبِّت مع إظهار التقدّم في شريط المهام، ويُفتح المثبِّت وتُغلق التطبيقة
  لإفساح المجال.
- إن لم توجد تحديثات أو لا يوجد اتصال أو لم يستجب GitHub فإنها **لا تزعجك**: الفحص صامت ويُسجَّل
  الخطأ فقط في السجل. ويتكرر كل 6 ساعات ما دامت التطبيقة مفتوحة.
- يمكن تعطيله بالمتغير `IPTV_NO_UPDATE_CHECK=1`.
- يستخدم التحديث التلقائي مثبِّت **EXE (NSIS)** الموصى به للاستخدام العادي. وإن كنت ثبّت من
  **MSI** فحدّث بالملف MSI الجديد من الإصدار.

### البيانات والخصوصية

- كل شيء يبقى على جهازك. تستمع التطبيقة على **127.0.0.1 فقط** ولا ترسل شيئًا إلى أي طرف ثالث؛
  والاتصال الخارجي الوحيد هو فحص التحديث عبر واجهة GitHub العامة، ويمكن تعطيله.
- تُحفظ كلمة مرور البوابة في قاعدة البيانات المحلية **بنص صريح** لأنها لازمة لإعادة المزامنة وبناء
  روابط التشغيل — لا تشارك `data\iptv.db`.
- سجل الأخطاء في `%APPDATA%\IPTV XTREME CODES EXTRACT\data\app-error.log`.

### حل المشكلات

- **لا تُفتح أو تُغلق**: يُكتب السبب في `%APPDATA%\IPTV XTREME CODES EXTRACT\data\app-error.log`.
  وإذا كانت هناك نافذة مفتوحة فإن النقر المزدوج الثاني يكتفي بإحضارها.
- **يمنعه Windows أو يحذّر SmartScreen**: المثبِّتات غير موقّعة. مع **Smart App Control** قد يُحظر
  ملف `.exe`؛ استخدم `.msi` في هذه الحالة.
- **قائمتي لا تظهر**: القاعدة في `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db` ولكل مستخدم
  Windows قاعدته. إن كنت قادمًا من نسخة الطرفية فانسخ ملف `iptv.db` القديم إلى هناك.
- **لا يظهر إشعار إصدار جديد**: ربما لديك الأحدث، أو لا يوجد اتصال، أو الفحص معطّل
  (`IPTV_NO_UPDATE_CHECK=1`). يمكنك دائمًا تنزيل الإصدار يدويًا.
- **المنفذ مشغول**: إذا كان 7788 مستخدمًا تجرّب التطبيقة 7789 و7790… حتى تجد منفذًا حرًا.

### التشغيل من المصدر

يتطلب **Node.js 24 أو أحدث** (يستخدم `node:sqlite`، دون أي اعتماديات خارجية).

```bash
npm install
npm start                 # تطبيقة سطح المكتب (Electron)
npm run start:web         # وضع المتصفح
node server.mjs           # http://127.0.0.1:7788
node server.mjs --open    # يفتح المتصفح أيضًا
node server.mjs --port=8080
```

| المتغير | الغرض |
| --- | --- |
| `IPTV_PORT` | منفذ الخادم المحلي (7788 افتراضيًا). |
| `IPTV_HOST` | واجهة الاستماع (`127.0.0.1` افتراضيًا). |
| `IPTV_DATA_DIR` | مجلد قاعدة البيانات (في Electron داخل `%APPDATA%\IPTV XTREME CODES EXTRACT\data`). |
| `IPTV_OPEN=1` | يفتح المتصفح عند التشغيل في وضع الويب. |
| `IPTV_DEBUG=1` | يسجّل التحميل والقوائم وفحوصات التحديث في الطرفية. |
| `IPTV_NO_UPDATE_CHECK=1` | يعطّل البحث عن تحديثات. |

صيغة روابط البث `{portal}/live/{user}/{password}/{id}.m3u8` و
`{portal}/movie/{user}/{password}/{id}.{ext}`، وتُحفظ المسلسلات كفهرس دون حلقات.

### التجربة دون بوابة حقيقية

```bash
npm run mock                 # بوابة وهمية على http://127.0.0.1:7799 (المستخدم demo / demo)
node test/order-check.mjs    # ترتيب الفئات وملف M3U
node test/rename-check.mjs   # الأسماء المعدّلة
```

### بناء المثبِّتات

```bash
npm install
npm run dist      # EXE (NSIS) وMSI لـ x64 وARM64 في build/out/electron
```

يستخدم **electron-builder** وأيقونة `electron/icon.ico` (يمكن إعادة توليدها بـ `npm run icon`).

### حدود معروفة

- **Windows 10/11** فقط. لا يوجد APK لأن Electron غير موجود على Android والتطبيقة تحتاج
  `node:sqlite` غير المتوفر في Android.
- تُحفظ المسلسلات كفهرس (العنوان والصورة والتقييم) **دون حلقات**.
- التطبيقة **لا تشغّل** البث ولا تدير EPG: تحفظ القائمة وتنظّمها وتصدّرها.
- المثبِّتات غير موقّعة رقميًا.

</div>
