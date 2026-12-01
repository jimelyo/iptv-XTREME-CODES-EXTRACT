# IPTV XTREME CODES EXTRACT

Guarda en tu equipo los grupos, categorías y canales de un portal **Xtreme Codes** (el mismo
`player_api.php` que usan apps como IPTV Smarters) y exporta la lista en **M3U** o **JSON**.

**Idiomas / Languages / Langues / اللغات:**
[Español](#español) · [English](#english) · [Français](#français) · [العربية](#العربية)

**Última versión: 1.0.5** ·
[Descargas](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest) ·
[Cambios](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases)

---

## Español

Guarda catálogos de un portal Xtreme Codes en tu PC, con selección y orden de categorías,
nombres editados y exportación a M3U/JSON. Todo local: nada sale de tu equipo.

### Qué hace

- Conecta con `player_api.php` y comprueba la cuenta: estado, caducidad, conexiones y formatos.
- Guarda TV en directo, películas y series en **SQLite** (`data/iptv.db`), por grupos y categorías.
- Selector de categorías con **Todas / Ninguna**, orden con ▲ ▼ o arrastrando con el ratón; el M3U
  se exporta en ese orden.
- Renombra canales y categorías sin perder los nombres al pulsar **Actualizar**.
- Búsqueda por nombre / EPG / ID, filtro por categoría y paginado de 100 en 100.
- Exporta **M3U** (con `tvg-id`, `tvg-logo` y `group-title`) y **JSON** agrupado por tipo.
- Interfaz en **español, inglés, francés y árabe** (RTL) y **tema automático** que sigue el modo claro u oscuro de Windows, con **botón en la cabecera** para cambiar entre automático, claro y oscuro.
- **Actualización automática desde GitHub**: al abrir, la app consulta la última versión publicada y, si hay una nueva, ofrece descargarla e instalarla.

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
| [`…-1.0.5-x64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-x64-setup.exe) | x64 | PC normal con Windows de 64 bits |
| [`…-1.0.5-arm64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-arm64-setup.exe) | ARM64 | Surface / equipos Snapdragon (Windows on ARM) |
| [`…-1.0.5-x64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-x64.msi) | x64 | Instalación por directiva o con `msiexec /i` |
| [`…-1.0.5-arm64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-arm64.msi) | ARM64 | Igual, en equipos ARM |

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
8. **Actualizar** — vuelve a descargar los grupos marcados sin perder los nombres editados.
9. **Exportar** — **M3U** o **JSON** con la lista completa.
10. **Idioma, tema y versión** — botones ES / EN / FR / AR; el botón ◐ / ☀ / 🌙 elige tema automático, claro u oscuro, y la versión instalada se ve arriba a la izquierda.

### Solución de problemas

- **No se abre o se cierra**: el motivo queda escrito en `%APPDATA%\IPTV XTREME CODES
  EXTRACT\data\app-error.log`. Si ya hay una ventana abierta, el segundo doble clic solo la enfoca.
- **Windows lo bloquea o SmartScreen avisa**: los instaladores no están firmados. En equipos con
  **Smart App Control** activado puede bloquear el `.exe`; instala entonces desde el `.msi`.
- **Mi lista no aparece**: la base está en `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db` y cada
  usuario de Windows tiene la suya. Si venías de la versión de consola, copia ahí el `iptv.db`
  antiguo.

### Desde el código

Requiere **Node.js 24 o superior** (usa `node:sqlite`, sin dependencias externas).

**Versión de escritorio (Electron):** `npm install` y luego `npm start` abren la app en su propia
ventana, sin navegador ni consola. `npm run start:web` mantiene el modo navegador.

```bash
node server.mjs          # http://127.0.0.1:7788
node server.mjs --open   # además abre el navegador
node server.mjs --port=8080
```

Variables: `IPTV_PORT` (puerto), `IPTV_HOST`, `IPTV_DATA_DIR` (carpeta de la base de datos) y
`IPTV_OPEN=1` para abrir el navegador. Las URLs que genera son
`{portal}/live/{usuario}/{contraseña}/{id}.m3u8` y `{portal}/movie/{usuario}/{contraseña}/{id}.{ext}`;
las series se guardan como catálogo, sin episodios.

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

Usa **electron-builder** con el icono de `electron/icon.ico` (regenerable con `npm run icon`). Solo
se generan instaladores de Windows: **no hay APK** porque Electron no existe en Android y la app
necesita `node:sqlite`, que Android no incluye.

### Datos y privacidad

Todo se queda en tu equipo: la app escucha **solo en 127.0.0.1** y no envía nada a terceros. La
contraseña del portal se guarda en la base local **en texto claro** porque hace falta para volver a
sincronizar y para construir las URLs de reproducción: no compartas `data\iptv.db`.

---

## English

Stores the catalogue of an Xtreme Codes portal on your PC, with category selection and ordering,
edited names and M3U/JSON export. Everything is local: nothing leaves your computer.

### What it does

- Signs in against `player_api.php` and reports account status, expiry, connections and formats.
- Stores live TV, movies and series in **SQLite** (`data/iptv.db`), by group and category.
- Category picker with **All / None**, ordering with ▲ ▼ or by dragging with the mouse; the M3U is
  exported in that order.
- Renames channels and categories; edited names survive **Refresh**.
- Search by name / EPG / ID, category filter and 100-per-page paging.
- Exports **M3U** (`tvg-id`, `tvg-logo`, `group-title`) and **JSON** grouped by type.
- UI in **Spanish, English, French and Arabic** (RTL) and an **automatic theme** that follows the system's light/dark mode, with a **header button** to switch between automatic, light and dark.
- **Automatic updates from GitHub**: on start-up the app checks the latest published version and, if there is a new one, offers to download and install it.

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
| [`…-1.0.5-x64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-x64-setup.exe) | x64 | Regular 64-bit Windows PC |
| [`…-1.0.5-arm64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-arm64-setup.exe) | ARM64 | Surface / Snapdragon devices (Windows on ARM) |
| [`…-1.0.5-x64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-x64.msi) | x64 | Managed installs or `msiexec /i` |
| [`…-1.0.5-arm64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-arm64.msi) | ARM64 | Same, on ARM devices |

- Installs **for the current user only** in `%LOCALAPPDATA%\Programs\IPTV XTREME CODES EXTRACT`, with
  no admin prompt, plus Start Menu and desktop shortcuts. It bundles Node.js 24.22.3, so **Node is
  not required**.
- Launching it opens **its own window** (Electron): no browser and no console needed. The UI still
  listens on <http://127.0.0.1:7788> only, in case you want it in a browser too.
- Your data lives in `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db` and survives updates and
  uninstalls.
- Check your download against
  [`SHA256SUMS.txt`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/SHA256SUMS.txt).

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
8. **Refresh** — re-downloads the ticked groups without losing edited names.
9. **Export** — **M3U** or **JSON** with the whole list.
10. **Language, theme and version** — ES / EN / FR / AR buttons; the ◐ / ☀ / 🌙 button picks automatic, light or dark, and the installed version is shown at the top left.

### Troubleshooting

- **It does not open, or closes**: the reason is written to `%APPDATA%\IPTV XTREME CODES
  EXTRACT\data\app-error.log`. If a window is already open, a second double click just focuses it.
- **Windows blocks it or SmartScreen warns**: the installers are not code-signed. On machines with
  **Smart App Control** the `.exe` may be blocked — use the `.msi` instead.
- **My list is missing**: the database is at `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db`, and
  each Windows user has their own. Coming from the console version? Copy your old `iptv.db` there.

### From source

Requires **Node.js 24 or newer** (it uses `node:sqlite`; no external dependencies).

**Desktop build (Electron):** `npm install` then `npm start` opens the app in its own window, with no
browser and no console. `npm run start:web` keeps the browser mode.

```bash
node server.mjs          # http://127.0.0.1:7788
node server.mjs --open   # also opens the browser
node server.mjs --port=8080
```

Environment: `IPTV_PORT`, `IPTV_HOST`, `IPTV_DATA_DIR` and `IPTV_OPEN=1`. Stream URLs are
`{portal}/live/{user}/{password}/{id}.m3u8` and `{portal}/movie/{user}/{password}/{id}.{ext}`; series
are stored as a catalogue, without episodes.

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
Windows installers only: **there is no APK**, because Electron does not exist on Android and the app
needs `node:sqlite`, which Android does not ship.

### Data and privacy

Everything stays on your machine: the server listens on **127.0.0.1 only** and sends nothing
anywhere. The portal password is stored in the local database **in plain text** because it is needed
to re-sync and to build playback URLs — do not share `data\iptv.db`.

---

## Français

Enregistre le catalogue d'un portail Xtreme Codes sur votre PC, avec sélection et ordre des
catégories, noms modifiés et export M3U/JSON. Tout reste en local : rien ne quitte votre machine.

### Ce qu'elle fait

- Se connecte à `player_api.php` et affiche l'état du compte, l'expiration, les connexions et les
  formats.
- Enregistre TV en direct, films et séries dans **SQLite** (`data/iptv.db`), par groupe et catégorie.
- Sélecteur de catégories avec **Toutes / Aucune**, ordre avec ▲ ▼ ou par glisser-déposer ; le M3U
  est exporté dans cet ordre.
- Renomme les chaînes et les catégories ; les noms modifiés survivent à **Actualiser**.
- Recherche par nom / EPG / ID, filtre par catégorie et pagination de 100 en 100.
- Exporte **M3U** (`tvg-id`, `tvg-logo`, `group-title`) et **JSON** groupé par type.
- Interface en **espagnol, anglais, français et arabe** (RTL) avec un **thème automatique** selon le mode clair ou sombre de Windows, et un **bouton dans l'en-tête** pour choisir automatique, clair ou sombre.
- **Mise à jour automatique depuis GitHub** : au démarrage, l'application vérifie la dernière version publiée et propose de la télécharger et de l'installer.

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
| [`…-1.0.5-x64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-x64-setup.exe) | x64 | PC Windows 64 bits classique |
| [`…-1.0.5-arm64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-arm64-setup.exe) | ARM64 | Surface / appareils Snapdragon (Windows on ARM) |
| [`…-1.0.5-x64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-x64.msi) | x64 | Déploiement géré ou `msiexec /i` |
| [`…-1.0.5-arm64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-arm64.msi) | ARM64 | Idem, sur appareils ARM |

- Installation **pour l'utilisateur courant** dans `%LOCALAPPDATA%\Programs\IPTV XTREME CODES
  EXTRACT`, sans droits d'administrateur, avec raccourcis dans le menu Démarrer et sur le bureau.
  Node.js 24.22.3 est inclus : **Node n'est pas nécessaire**.
- Au lancement s'ouvre **sa propre fenêtre** (Electron) : aucun navigateur ni console. L'interface
  n'écoute toujours que sur <http://127.0.0.1:7788>, si vous voulez aussi l'ouvrir dans un navigateur.
- Les données restent dans `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db` et survivent aux mises
  à jour et à la désinstallation.
- Vérifiez le téléchargement avec
  [`SHA256SUMS.txt`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/SHA256SUMS.txt).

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
8. **Actualiser** — retélécharge les groupes cochés sans perdre les noms modifiés.
9. **Exporter** — **M3U** ou **JSON** avec la liste complète.
10. **Langue, thème et version** — boutons ES / EN / FR / AR ; le bouton ◐ / ☀ / 🌙 choisit automatique, clair ou sombre, et la version installée s'affiche en haut à gauche.

### Dépannage

- **Elle ne s'ouvre pas, ou se ferme** : la raison est écrite dans `%APPDATA%\IPTV XTREME CODES
  EXTRACT\data\app-error.log`. Si une fenêtre est déjà ouverte, un second double-clic l'active.
- **Windows le bloque ou SmartScreen avertit** : les installateurs ne sont pas signés. Avec **Smart
  App Control**, le `.exe` peut être bloqué — utilisez alors le `.msi`.
- **Ma liste n'apparaît pas** : la base est dans `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db`,
  et chaque utilisateur Windows a la sienne. Vous veniez de la version console ? Copiez-y votre
  ancien `iptv.db`.

### Depuis les sources

Nécessite **Node.js 24 ou plus** (module `node:sqlite`, aucune dépendance externe).

**Version bureau (Electron) :** `npm install` puis `npm start` ouvrent l'application dans sa propre
fenêtre, sans navigateur ni console. `npm run start:web` conserve le mode navigateur.

```bash
node server.mjs          # http://127.0.0.1:7788
node server.mjs --open   # ouvre aussi le navigateur
node server.mjs --port=8080
```

Variables : `IPTV_PORT`, `IPTV_HOST`, `IPTV_DATA_DIR` et `IPTV_OPEN=1`. Les URL générées sont
`{portail}/live/{utilisateur}/{motdepasse}/{id}.m3u8` et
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
Installateurs Windows uniquement : **il n'y a pas d'APK**, car Electron n'existe pas sur Android et
l'application a besoin de `node:sqlite`, absent d'Android.

### Données et confidentialité

Tout reste sur votre machine : le serveur n'écoute que sur **127.0.0.1** et n'envoie rien à
l'extérieur. Le mot de passe du portail est stocké **en clair** dans la base locale, car il est
nécessaire pour resynchroniser et construire les URL de lecture — ne partagez pas `data\iptv.db`.

---

<div dir="rtl" lang="ar">

## العربية

تحفظ فهرس بوابة Xtreme Codes على جهازك، مع اختيار الفئات وترتيبها، وإعادة تسمية القنوات، والتصدير
إلى M3U أو JSON. كل شيء محلي: لا يخرج أي شيء من جهازك.

### ما الذي تفعله

- تتصل بـ `player_api.php` وتعرض حالة الحساب وتاريخ الانتهاء وعدد الاتصالات والصيغ المتاحة.
- تحفظ القنوات المباشرة والأفلام والمسلسلات في قاعدة **SQLite** (`data/iptv.db`) حسب المجموعات
  والفئات.
- منتقي فئات مع **الكل / لا شيء**، وترتيب بالأسهم ▲ ▼ أو بالسحب بالماوس، ويُصدَّر ملف M3U بذلك
  الترتيب.
- إعادة تسمية القنوات والفئات، وتبقى الأسماء المعدّلة بعد **تحديث**.
- بحث بالاسم أو EPG أو المعرّف، وتصفية حسب الفئة، وتقسيم النتائج 100 لكل صفحة.
- تصدير **M3U** (مع `tvg-id` و`tvg-logo` و`group-title`) و**JSON** مجمّعًا حسب النوع.
- واجهة بـ**الإسبانية والإنجليزية والفرنسية والعربية** (من اليمين إلى اليسار) مع **وضع تلقائي
  يتبع إعداد ويندوز الداكن أو الفاتح**، و**زر في الشريط العلوي** للتبديل بين تلقائي وفاتح وداكن،
  مع عرض الإصدار المثبّت في أعلى اليسار.
- **تحديث تلقائي من GitHub**: عند بدء التشغيل تتحقق التطبيقة من أحدث إصدار منشور وتعرض تنزيله وتثبيته.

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
| [`…-1.0.5-x64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-x64-setup.exe) | x64 | حاسوب Windows عادي 64 بت |
| [`…-1.0.5-arm64-setup.exe`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-arm64-setup.exe) | ARM64 | أجهزة Surface / Snapdragon (Windows on ARM) |
| [`…-1.0.5-x64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-x64.msi) | x64 | تثبيت مُدار أو عبر `msiexec /i` |
| [`…-1.0.5-arm64.msi`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/IPTV-XTREME-CODES-EXTRACT-1.0.5-arm64.msi) | ARM64 | المثل على أجهزة ARM |

- التثبيت **للمستخدم الحالي فقط** في `%LOCALAPPDATA%\Programs\IPTV XTREME CODES EXTRACT` دون
  صلاحيات المدير، مع اختصارات في قائمة ابدأ وعلى سطح المكتب. يتضمن Node.js 24.22.3، فلا حاجة إلى
  تثبيت Node.
- عند التشغيل تُفتح **نافذة التطبيق نفسها** (Electron) دون متصفح أو طرفية. وتبقى الواجهة تستمع
  على <http://127.0.0.1:7788> فقط، إن أردت فتحها في متصفح أيضًا.
- تُحفظ البيانات في `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db` وتبقى بعد التحديث أو إزالة
  التثبيت.
- تحقّق من التنزيل عبر
  [`SHA256SUMS.txt`](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest/download/SHA256SUMS.txt).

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
8. **تحديث** — يعيد تنزيل المجموعات المعلَّمة دون فقدان الأسماء المعدّلة.
9. **تصدير** — **M3U** أو **JSON** بالقائمة كاملة.
10. **اللغة والوضع** — أزرار ES / EN / FR / AR؛ والوضع (داكن أو فاتح) يتبع إعداد ويندوز.

### حل المشكلات

- **لا تُفتح أو تُغلق**: يُكتب السبب في `%APPDATA%\IPTV XTREME CODES EXTRACT\data\app-error.log`.
  وإذا كانت هناك نافذة مفتوحة فإن النقر المزدوج الثاني يكتفي بإحضارها.
- **يمنعه Windows أو يحذّر SmartScreen**: المثبِّتات غير موقّعة. مع **Smart App Control** قد يُحظر
  ملف `.exe`؛ استخدم `.msi` في هذه الحالة.
- **قائمتي لا تظهر**: القاعدة في `%APPDATA%\IPTV XTREME CODES EXTRACT\data\iptv.db` ولكل مستخدم
  Windows قاعدته. إن كنت قادمًا من نسخة الطرفية فانسخ ملف `iptv.db` القديم إلى هناك.

### التشغيل من المصدر

يتطلب **Node.js 24 أو أحدث** (يستخدم `node:sqlite`، دون أي اعتماديات خارجية).

**نسخة سطح المكتب (Electron):** يفتح `npm install` ثم `npm start` التطبيق في نافذة خاصة، بلا متصفح
ولا طرفية. ويُبقي `npm run start:web` وضع المتصفح.

```bash
node server.mjs          # http://127.0.0.1:7788
node server.mjs --open   # يفتح المتصفح أيضًا
node server.mjs --port=8080
```

المتغيرات: `IPTV_PORT` و`IPTV_HOST` و`IPTV_DATA_DIR` و`IPTV_OPEN=1`. صيغة روابط البث
`{portal}/live/{user}/{password}/{id}.m3u8` و`{portal}/movie/{user}/{password}/{id}.{ext}`،
وتُحفظ المسلسلات كفهرس دون حلقات.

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
مثبِّتات Windows فقط: **لا يوجد APK** لأن Electron غير موجود على Android والتطبيق يحتاج
`node:sqlite` غير المتوفر في Android.

### البيانات والخصوصية

كل شيء يبقى على جهازك: الخادم يستمع على **127.0.0.1 فقط** ولا يرسل شيئًا إلى أي طرف ثالث. تُحفظ
كلمة مرور البوابة في قاعدة البيانات المحلية **بنص صريح** لأنها لازمة لإعادة المزامنة وبناء روابط
التشغيل — لا تشارك `data\iptv.db`.

</div>
