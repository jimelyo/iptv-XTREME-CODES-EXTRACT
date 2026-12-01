// Versión de escritorio (Electron) de IPTV XTREME CODES EXTRACT.
//
// El servidor de server.mjs se arranca en este mismo proceso y escucha en
// 127.0.0.1; la ventana carga esa URL, así que no hace falta abrir el navegador
// ni dejar una ventana de consola detrás.
import { app, BrowserWindow, Menu, dialog, shell } from 'electron';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkForUpdate, downloadUpdate } from '../lib/update.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.join(__dirname, '..');
const TITLE = 'IPTV XTREME CODES EXTRACT';

// La base de datos va a %APPDATA%\<app>\data: la carpeta del programa puede ser
// de solo lectura y no debe contener datos del usuario.
const DATA_DIR = process.env.IPTV_DATA_DIR || path.join(app.getPath('userData'), 'data');
process.env.IPTV_DATA_DIR = DATA_DIR;

let mainWindow = null;
let backend = null;

function logError(error) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.appendFileSync(
      path.join(DATA_DIR, 'app-error.log'),
      `[${new Date().toISOString()}] ${error?.stack || error?.message || error}\n`
    );
  } catch {
    // Si ni siquiera se puede escribir el registro, queda el diálogo de error.
  }
}

// Icono generado por build/make-icon.mjs (el mismo que usan los instaladores).
function iconPath() {
  const candidates = [
    path.join(APP_ROOT, 'electron', 'icon.ico'),
    path.join(APP_ROOT, 'build', 'work', 'icon.ico'),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate));
}

function showError(message) {
  const log = path.join(DATA_DIR, 'app-error.log');
  dialog.showErrorBox(`${TITLE} no pudo iniciarse`, `${message}\n\nDetalles en:\n${log}`);
}

/* ---------- actualización automática desde GitHub ---------- */

const UPDATE_FIRST_CHECK = 6000; // deja cargar la interfaz antes de consultar
const UPDATE_INTERVAL = 6 * 60 * 60 * 1000;
let updateRunning = false;

function logUpdate(...args) {
  if (process.env.IPTV_DEBUG) console.log('[electron] actualización', ...args);
}

const ask = (options) =>
  mainWindow ? dialog.showMessageBox(mainWindow, options) : dialog.showMessageBox(options);

async function installUpdate() {
  if (updateRunning) return;
  updateRunning = true;
  try {
    const update = await checkForUpdate({ currentVersion: app.getVersion() });
    if (!update) {
      logUpdate('sin novedades, versión', app.getVersion());
      return;
    }
    logUpdate('disponible', update.version);

    const { response } = await ask({
      type: 'info',
      title: 'Actualización disponible',
      message: `Hay una versión nueva: ${update.version}`,
      detail:
        `Tienes la ${app.getVersion()}. ¿Quieres descargarla e instalarla ahora? ` +
        'La aplicación se cerrará y se volverá a abrir al terminar.',
      buttons: ['Instalar ahora', 'Más tarde'],
      defaultId: 0,
      cancelId: 1,
      noLink: true,
    });
    if (response !== 0) {
      logUpdate('aplazada por el usuario');
      return;
    }

    mainWindow?.setProgressBar(2, { mode: 'indeterminate' });
    const file = await downloadUpdate(update, path.join(app.getPath('temp'), 'iptv-update'), (fraction) => {
      mainWindow?.setProgressBar(fraction);
    });
    mainWindow?.setProgressBar(-1);
    logUpdate('descargada', file);

    await ask({
      type: 'info',
      title: 'Instalando la actualización',
      message: `Se va a instalar la versión ${update.version}.`,
      detail: 'La aplicación se cerrará ahora. Sigue el instalador para terminar.',
      buttons: ['Continuar'],
      defaultId: 0,
      noLink: true,
    });

    const child = spawn(file, [], { detached: true, stdio: 'ignore' });
    child.unref();
    app.quit();
  } catch (error) {
    // La comprobación automática nunca interrumpe al usuario: solo se registra.
    mainWindow?.setProgressBar(-1);
    logUpdate('error', error.message);
    logError(`Actualización: ${error.message}`);
  } finally {
    updateRunning = false;
  }
}

function scheduleUpdateChecks() {
  if (!app.isPackaged || process.env.IPTV_NO_UPDATE_CHECK === '1') return;
  setTimeout(installUpdate, UPDATE_FIRST_CHECK);
  const timer = setInterval(installUpdate, UPDATE_INTERVAL);
  timer.unref?.();
}

async function createWindow(url) {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: TITLE,
    backgroundColor: '#0d1117',
    show: false,
    autoHideMenuBar: true,
    icon: iconPath(),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  // Electron no muestra menú contextual por su cuenta: sin esto, el botón
  // derecho en los campos del portal (por ejemplo los de «Conectar portal»)
  // no ofrece «Pegar». Se compone según lo que haya bajo el cursor.
  mainWindow.webContents.on('context-menu', (_event, params) => {
    const items = [];
    if (params.isEditable) {
      items.push(
        { role: 'cut', label: 'Cortar', enabled: params.editFlags.canCut },
        { role: 'copy', label: 'Copiar', enabled: params.editFlags.canCopy },
        { role: 'paste', label: 'Pegar', enabled: params.editFlags.canPaste },
        { type: 'separator' },
        { role: 'selectAll', label: 'Seleccionar todo', enabled: params.editFlags.canSelectAll }
      );
    } else if (params.selectionText.trim()) {
      items.push({ role: 'copy', label: 'Copiar' });
    }
    if (!items.length) return;
    if (process.env.IPTV_DEBUG) console.log('[electron] menú', items.map((item) => item.label || item.type).join(', '));
    Menu.buildFromTemplate(items).popup({ window: mainWindow });
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Un enlace externo (portal, web del proyecto…) se abre en el navegador y no
  // dentro de la ventana de la app.
  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    if (/^https?:/i.test(target) && !target.startsWith(url)) shell.openExternal(target);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, target) => {
    if (target.startsWith(url)) return;
    event.preventDefault();
    if (/^https?:/i.test(target)) shell.openExternal(target);
  });

  if (process.env.IPTV_DEBUG) {
    mainWindow.webContents.on('did-finish-load', async () => {
      const info = await mainWindow.webContents
        .executeJavaScript('({ title: document.title, nodes: document.body.children.length })')
        .catch((error) => ({ error: error.message }));
      console.log('[electron] cargada', JSON.stringify(info), mainWindow.webContents.getURL());
    });
    mainWindow.webContents.on('did-fail-load', (_event, code, description) => {
      console.log('[electron] fallo de carga', code, description);
    });
  }

  await mainWindow.loadURL(url);
}

// Un solo proceso: el segundo doble clic enfoca la ventana que ya está abierta.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.setAppUserModelId('com.jimelyo.iptv-xtreme-codes-extract');

  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null);
    try {
      const { startServer } = await import('../server.mjs');
      backend = await startServer({ quiet: true, adopt: false });
      await createWindow(backend.url);
      if (process.env.IPTV_DEBUG) console.log('[electron] escuchando en', backend.url);
      scheduleUpdateChecks();
    } catch (error) {
      logError(error);
      showError(error.message || 'Error inesperado.');
      app.quit();
    }
  });

  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', () => {
    backend?.close?.();
    backend = null;
  });
}
