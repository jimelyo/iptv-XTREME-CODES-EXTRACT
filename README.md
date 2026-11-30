# IPTV XTREME CODES EXTRACT

Guarda en tu equipo los grupos, categorías y canales de un portal **Xtreme Codes** (el mismo
`player_api.php` que usan apps como IPTV Smarters) y exporta la lista en **M3U** o **JSON**.

**Idiomas / Languages / Langues / اللغات:**
[Español](#español) · [English](#english) · [Français](#français) · [العربية](#العربية)

Descargas: [última versión](https://github.com/jimelyo/iptv-XTREME-CODES-EXTRACT/releases/latest)
(instaladores `.exe` y `.msi` para Windows x64 y ARM64).

---

## Español

### Qué hace

- Conecta con `player_api.php` y comprueba la cuenta: estado, caducidad, conexiones y formatos.
- Guarda TV en directo, películas y series en **SQLite** (`data/iptv.db`), por grupos y categorías.
- Selector de categorías con **Todas / Ninguna**, orden con ▲ ▼ o arrastrando con el ratón; el M3U
  se exporta en ese orden.
- Renombra canales y categorías sin perder los nombres al pulsar **Actualizar**.
- Búsqueda por nombre / EPG / ID, filtro por categoría y paginado de 100 en 100.
- Exporta **M3U** (con `tvg-id`, `tvg-logo` y `group-title`) y **JSON** agrupado por tipo.
- Interfaz en **español, inglés, francés y árabe** (RTL) y **tema oscuro / claro**.

### Descargar e instalar (Windows)

| Instalador | Arquitectura | Cuándo usarlo |
| --- | --- | --- |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-x64-setup.exe` | x64 | PC normal con Windows de 64 bits |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-arm64-setup.exe` | ARM64 | Surface / equipos Snapdragon (Windows on ARM) |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-x64.msi` | x64 | Instalación por directiva o con `msiexec /i` |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-arm64.msi` | ARM64 | Igual, en equipos ARM |

- Se instala **solo para tu usuario** en `%LOCALAPPDATA%\Programs\IPTV XTREME CODES EXTRACT`, sin
  pedir administrador, con accesos en el menú Inicio y en el escritorio.
- Al abrirlo arranca el servidor local y abre <http://127.0.0.1:7788> en el navegador. Cerrar la
  ventana negra (consola) detiene la app.
- Los datos quedan en `app\data\iptv.db` dentro de esa carpeta.
- Si el **puerto 7788** está ocupado usa el siguiente libre (7789, 7790…) y, si ya hay otra ventana de
  la app abierta, la reutiliza en vez de fallar. Los errores de arranque se guardan en
  `app\data\app-error.log`.
- Los instaladores **no están firmados digitalmente**: SmartScreen puede avisar («Más información
  → Ejecutar de todas formas») y, en equipos con **Smart App Control** activado, Windows puede
  bloquearlos. En ese caso instala desde el `.msi` o ejecuta la app desde el código.
- Comprueba la descarga con `SHA256SUMS.txt`, publicado junto a cada instalador.

### Desde el código

Requiere **Node.js 24 o superior** (usa `node:sqlite`, sin dependencias externas).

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
npm run mock     # portal falso en http://127.0.0.1:7799 (usuario demo / demo)
node test/order-check.mjs    # orden de categorías y M3U
node test/rename-check.mjs   # nombres editados
```

### Compilar los instaladores

```bash
bash build/build.sh
```

Necesita **Inno Setup 6** (`ISCC.exe`) y **WiX v5** (`wix.exe`); se pueden indicar con las variables
`ISCC` y `WIX`. El script descarga Node 24.22.3 oficial para x64 y ARM64, monta el contenido en
`build/out/payload-*`, genera el icono, compila los cuatro instaladores y escribe `SHA256SUMS.txt`.

### Datos y privacidad

Todo se queda en tu equipo: la app escucha **solo en 127.0.0.1** y no envía nada a terceros. La
contraseña del portal se guarda en la base local **en texto claro** porque hace falta para volver a
sincronizar y para construir las URLs de reproducción: no compartas `data\iptv.db`.

---

## English

### What it does

- Signs in against `player_api.php` and reports account status, expiry, connections and formats.
- Stores live TV, movies and series in **SQLite** (`data/iptv.db`), by group and category.
- Category picker with **All / None**, ordering with ▲ ▼ or by dragging with the mouse; the M3U is
  exported in that order.
- Renames channels and categories; edited names survive **Refresh**.
- Search by name / EPG / ID, category filter and 100-per-page paging.
- Exports **M3U** (`tvg-id`, `tvg-logo`, `group-title`) and **JSON** grouped by type.
- UI in **Spanish, English, French and Arabic** (RTL) with a **dark / light theme**.

### Download and install (Windows)

| Installer | Architecture | When to use it |
| --- | --- | --- |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-x64-setup.exe` | x64 | Regular 64-bit Windows PC |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-arm64-setup.exe` | ARM64 | Surface / Snapdragon devices (Windows on ARM) |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-x64.msi` | x64 | Managed installs or `msiexec /i` |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-arm64.msi` | ARM64 | Same, on ARM devices |

- Installs **for the current user only** in `%LOCALAPPDATA%\Programs\IPTV XTREME CODES EXTRACT`, with
  no admin prompt, plus Start Menu and desktop shortcuts.
- Launching it starts the local server and opens <http://127.0.0.1:7788>. Closing the console window
  stops the app.
- Your data lives in `app\data\iptv.db` inside that folder.
- If **port 7788** is taken it uses the next free one (7789, 7790…) and reuses an already running
  window instead of failing. Startup errors are written to `app\data\app-error.log`.
- The installers are **not code-signed**: SmartScreen may warn you (More info → Run anyway) and
  Windows **Smart App Control** can block them. Use the `.msi`, or run from source, in that case.
- Check your download against `SHA256SUMS.txt`, published with every installer.

### From source

Requires **Node.js 24 or newer** (it uses `node:sqlite`; no external dependencies).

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
npm run mock     # fake portal at http://127.0.0.1:7799 (user demo / demo)
node test/order-check.mjs    # category order and M3U
node test/rename-check.mjs   # edited names
```

### Build the installers

```bash
bash build/build.sh
```

Needs **Inno Setup 6** (`ISCC.exe`) and **WiX v5** (`wix.exe`); override with the `ISCC` and `WIX`
variables. The script downloads official Node 24.22.3 for x64 and ARM64, assembles
`build/out/payload-*`, generates the icon, builds all four installers and writes `SHA256SUMS.txt`.

### Data and privacy

Everything stays on your machine: the server listens on **127.0.0.1 only** and sends nothing
anywhere. The portal password is stored in the local database **in plain text** because it is needed
to re-sync and to build playback URLs — do not share `data\iptv.db`.

---

## Français

### Ce qu'elle fait

- Se connecte à `player_api.php` et affiche l'état du compte, l'expiration, les connexions et les
  formats.
- Enregistre TV en direct, films et séries dans **SQLite** (`data/iptv.db`), par groupe et catégorie.
- Sélecteur de catégories avec **Toutes / Aucune**, ordre avec ▲ ▼ ou par glisser-déposer ; le M3U
  est exporté dans cet ordre.
- Renomme les chaînes et les catégories ; les noms modifiés survivent à **Actualiser**.
- Recherche par nom / EPG / ID, filtre par catégorie et pagination de 100 en 100.
- Exporte **M3U** (`tvg-id`, `tvg-logo`, `group-title`) et **JSON** groupé par type.
- Interface en **espagnol, anglais, français et arabe** (RTL) avec **thème sombre / clair**.

### Télécharger et installer (Windows)

| Programme d'installation | Architecture | Quand l'utiliser |
| --- | --- | --- |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-x64-setup.exe` | x64 | PC Windows 64 bits classique |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-arm64-setup.exe` | ARM64 | Surface / appareils Snapdragon (Windows on ARM) |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-x64.msi` | x64 | Déploiement géré ou `msiexec /i` |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-arm64.msi` | ARM64 | Idem, sur appareils ARM |

- Installation **pour l'utilisateur courant** dans `%LOCALAPPDATA%\Programs\IPTV XTREME CODES
  EXTRACT`, sans droits d'administrateur, avec raccourcis dans le menu Démarrer et sur le bureau.
- Au lancement, le serveur local démarre et ouvre <http://127.0.0.1:7788>. Fermer la fenêtre noire
  (console) arrête l'application.
- Les données restent dans `app\data\iptv.db` dans ce dossier.
- Si le **port 7788** est occupé, l'application utilise le suivant (7789, 7790…) et réutilise une
  fenêtre déjà ouverte au lieu d'échouer. Les erreurs de démarrage vont dans
  `app\data\app-error.log`.
- Les installateurs **ne sont pas signés** : SmartScreen peut avertir (Informations complémentaires
  → Exécuter quand même) et **Smart App Control** peut les bloquer. Dans ce cas, utilisez le `.msi`
  ou lancez l'application depuis les sources.
- Vérifiez le téléchargement avec `SHA256SUMS.txt`, publié avec chaque installateur.

### Depuis les sources

Nécessite **Node.js 24 ou plus** (module `node:sqlite`, aucune dépendance externe).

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
npm run mock     # portail fictif sur http://127.0.0.1:7799 (demo / demo)
node test/order-check.mjs    # ordre des catégories et M3U
node test/rename-check.mjs   # noms modifiés
```

### Compiler les installateurs

```bash
bash build/build.sh
```

Exige **Inno Setup 6** (`ISCC.exe`) et **WiX v5** (`wix.exe`) ; utilisez les variables `ISCC` et
`WIX` pour les indiquer. Le script télécharge Node 24.22.3 officiel pour x64 et ARM64, prépare
`build/out/payload-*`, génère l'icône, compile les quatre installateurs et écrit `SHA256SUMS.txt`.

### Données et confidentialité

Tout reste sur votre machine : le serveur n'écoute que sur **127.0.0.1** et n'envoie rien à
l'extérieur. Le mot de passe du portail est stocké **en clair** dans la base locale, car il est
nécessaire pour resynchroniser et construire les URL de lecture — ne partagez pas `data\iptv.db`.

---

<div dir="rtl" lang="ar">

## العربية

### ما الذي تفعله

- تتصل بـ `player_api.php` وتعرض حالة الحساب وتاريخ الانتهاء وعدد الاتصالات والصيغ المتاحة.
- تحفظ القنوات المباشرة والأفلام والمسلسلات في قاعدة **SQLite** (`data/iptv.db`) حسب المجموعات
  والفئات.
- منتقي فئات مع **الكل / لا شيء**، وترتيب بالأسهم ▲ ▼ أو بالسحب بالماوس، ويُصدَّر ملف M3U بذلك
  الترتيب.
- إعادة تسمية القنوات والفئات، وتبقى الأسماء المعدّلة بعد **تحديث**.
- بحث بالاسم أو EPG أو المعرّف، وتصفية حسب الفئة، وتقسيم النتائج 100 لكل صفحة.
- تصدير **M3U** (مع `tvg-id` و`tvg-logo` و`group-title`) و**JSON** مجمّعًا حسب النوع.
- واجهة بـ**الإسبانية والإنجليزية والفرنسية والعربية** (من اليمين إلى اليسار) مع **وضع داكن
  وفاتح**.

### التنزيل والتثبيت (Windows)

| المثبِّت | المعمارية | متى تستخدمه |
| --- | --- | --- |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-x64-setup.exe` | x64 | حاسوب Windows عادي 64 بت |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-arm64-setup.exe` | ARM64 | أجهزة Surface / Snapdragon (Windows on ARM) |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-x64.msi` | x64 | تثبيت مُدار أو عبر `msiexec /i` |
| `IPTV-XTREME-CODES-EXTRACT-1.0.1-arm64.msi` | ARM64 | المثل على أجهزة ARM |

- التثبيت **للمستخدم الحالي فقط** في `%LOCALAPPDATA%\Programs\IPTV XTREME CODES EXTRACT` دون
  صلاحيات المدير، مع اختصارات في قائمة ابدأ وعلى سطح المكتب.
- عند التشغيل يبدأ الخادم المحلي ويُفتح <http://127.0.0.1:7788> في المتصفح. إغلاق نافذة الطرفية
  (السوداء) يوقف التطبيق.
- تُحفظ البيانات في `app\data\iptv.db` داخل ذلك المجلد.
- إذا كان **المنفذ 7788** مشغولًا تستخدم التطبيق المنفذ التالي (7789، 7790…) وتعيد استخدام نافذة
  مفتوحة بدلًا من الفشل، وتُكتب أخطاء التشغيل في `app\data\app-error.log`.
- المثبِّتات **غير موقّعة رقميًا**: قد يحذّر SmartScreen (مزيد من المعلومات ← التشغيل رغم ذلك)، وقد
  يمنعها **Smart App Control**. في هذه الحالة استخدم ملف `.msi` أو شغّل التطبيق من المصدر.
- تحقّق من التنزيل عبر `SHA256SUMS.txt` المنشور مع كل مثبِّت.

### التشغيل من المصدر

يتطلب **Node.js 24 أو أحدث** (يستخدم `node:sqlite`، دون أي اعتماديات خارجية).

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
npm run mock     # بوابة وهمية على http://127.0.0.1:7799 (المستخدم demo / demo)
node test/order-check.mjs    # ترتيب الفئات وملف M3U
node test/rename-check.mjs   # الأسماء المعدّلة
```

### بناء المثبِّتات

```bash
bash build/build.sh
```

يحتاج **Inno Setup 6** (`ISCC.exe`) و**WiX v5** (`wix.exe`)، ويمكن تحديدهما بالمتغيرين `ISCC`
و`WIX`. ينزّل السكربت Node 24.22.3 الرسمي لمعماريَّتي x64 وARM64، ويجهّز
`build/out/payload-*`، وينشئ الأيقونة، ويبني المثبِّتات الأربعة، ويكتب `SHA256SUMS.txt`.

### البيانات والخصوصية

كل شيء يبقى على جهازك: الخادم يستمع على **127.0.0.1 فقط** ولا يرسل شيئًا إلى أي طرف ثالث. تُحفظ
كلمة مرور البوابة في قاعدة البيانات المحلية **بنص صريح** لأنها لازمة لإعادة المزامنة وبناء روابط
التشغيل — لا تشارك `data\iptv.db`.

</div>
