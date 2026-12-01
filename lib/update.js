// Actualizaciones desde GitHub sin dependencias: consulta la última release
// publicada con la API pública y descarga el instalador de la arquitectura que
// toca. El proceso principal (electron/main.mjs) se encarga de preguntar,
// mostrar el progreso y lanzar el instalador.
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

export const REPO = 'jimelyo/iptv-XTREME-CODES-EXTRACT';
const USER_AGENT = 'IPTV-XTREME-CODES-EXTRACT';

export function parseVersion(value) {
  const match = String(value || '')
    .trim()
    .match(/^v?(\d+)\.(\d+)\.(\d+)/i);
  if (!match) return null;
  return match.slice(1).map(Number);
}

// 1 si `a` es más nueva que `b`, -1 si es más vieja, 0 si son iguales.
export function compareVersions(a, b) {
  const left = parseVersion(a) || [0, 0, 0];
  const right = parseVersion(b) || [0, 0, 0];
  for (let i = 0; i < 3; i += 1) {
    if (left[i] !== right[i]) return left[i] > right[i] ? 1 : -1;
  }
  return 0;
}

// Los instaladores NSIS se llaman «…-1.0.x-x64-setup.exe» y «…-arm64-setup.exe».
export function installerFor(assets, arch = process.arch) {
  const wanted = arch === 'arm64' ? '-arm64-setup.exe' : '-x64-setup.exe';
  const match = (assets || []).find(
    (asset) => typeof asset?.name === 'string' && asset.name.toLowerCase().endsWith(wanted)
  );
  if (!match) return null;
  return {
    name: match.name,
    url: match.browser_download_url,
    size: Number(match.size) || 0,
  };
}

// Devuelve la actualización disponible o null si ya se tiene la última.
export async function checkForUpdate({
  currentVersion,
  repo = REPO,
  arch = process.arch,
  timeout = 8000,
} = {}) {
  const response = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok) throw new Error(`GitHub respondió ${response.status}.`);
  const release = await response.json();
  if (!release || release.draft || release.prerelease) return null;

  const parsed = parseVersion(release.tag_name);
  if (!parsed) return null;
  const version = parsed.join('.');
  if (compareVersions(version, currentVersion) <= 0) return null;

  const asset = installerFor(release.assets, arch);
  if (!asset?.url) return null;

  return {
    version,
    tag: release.tag_name,
    pageUrl: release.html_url,
    asset,
  };
}

// Descarga el instalador en `directory` e informa del avance (0–1).
export async function downloadUpdate(update, directory, onProgress) {
  fs.mkdirSync(directory, { recursive: true });
  const target = path.join(directory, update.asset.name);

  const response = await fetch(update.asset.url, {
    headers: { 'User-Agent': USER_AGENT },
    redirect: 'follow',
  });
  if (!response.ok || !response.body) {
    throw new Error(`No se pudo descargar el instalador (${response.status}).`);
  }

  const expected = Number(response.headers.get('content-length')) || update.asset.size || 0;
  const body = Readable.fromWeb(response.body);
  let received = 0;
  body.on('data', (chunk) => {
    received += chunk.length;
    if (expected > 0) onProgress?.(Math.min(1, received / expected));
  });

  await pipeline(body, fs.createWriteStream(target));

  if (expected > 0 && received !== expected) {
    throw new Error('La descarga se interrumpió antes de terminar.');
  }
  return target;
}
