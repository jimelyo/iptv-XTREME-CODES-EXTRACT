// Genera build/work/icon.ico sin dependencias: cuadrado redondeado azul con un
// triángulo de reproducción blanco, en los tamaños que esperan Inno Setup y WiX
// (16, 24, 32, 48, 64, 128 y 256 px, como mapas de bits DIB).
// Uso: node build/make-icon.mjs [ruta-de-salida]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SIZES = [16, 24, 32, 48, 64, 128, 256];
const TARGET = process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), 'work', 'icon.ico');

const BASE = 256; // espacio de diseño
const RADIUS = 56;
const A = [96, 70];
const B = [96, 186];
const C = [192, 128];

const sign = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
const inTriangle = (p, a, b, c) => {
  const d1 = sign(p, a, b);
  const d2 = sign(p, b, c);
  const d3 = sign(p, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

function render(size) {
  const scale = size / BASE;
  const radius = RADIUS * scale;
  const a = A.map((v) => v * scale);
  const b = B.map((v) => v * scale);
  const c = C.map((v) => v * scale);
  const pixels = Buffer.alloc(size * size * 4);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      const cx = Math.min(Math.max(px, radius), size - radius);
      const cy = Math.min(Math.max(py, radius), size - radius);
      const dx = px - cx;
      const dy = py - cy;
      if (dx * dx + dy * dy > radius * radius) continue; // fuera del cuadrado

      const t = (px + py) / (2 * size);
      let r = Math.round(79 + (15 - 79) * t);
      let g = Math.round(178 + (95 - 178) * t);
      let bl = Math.round(255 + (196 - 255) * t);

      if (inTriangle([px, py], a, b, c)) {
        r = 255;
        g = 255;
        bl = 255;
      }

      const offset = (y * size + x) * 4;
      pixels[offset] = r;
      pixels[offset + 1] = g;
      pixels[offset + 2] = bl;
      pixels[offset + 3] = 255;
    }
  }
  return pixels;
}

// Imagen ICO en formato DIB: cabecera BITMAPINFOHEADER, píxeles BGRA de abajo
// arriba y máscara AND (todo 0 = opaco; la transparencia va en el canal alfa).
function dibImage(size, rgba) {
  const header = Buffer.alloc(40);
  header.writeUInt32LE(40, 0);
  header.writeInt32LE(size, 4);
  header.writeInt32LE(size * 2, 8);
  header.writeUInt16LE(1, 12);
  header.writeUInt16LE(32, 14);
  header.writeUInt32LE(size * size * 4, 20);

  const pixels = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    const src = (size - 1 - y) * size * 4;
    for (let x = 0; x < size; x += 1) {
      const s = src + x * 4;
      const d = (y * size + x) * 4;
      pixels[d] = rgba[s + 2]; // B
      pixels[d + 1] = rgba[s + 1]; // G
      pixels[d + 2] = rgba[s]; // R
      pixels[d + 3] = rgba[s + 3]; // A
    }
  }

  const maskRow = Math.ceil(size / 32) * 4;
  const mask = Buffer.alloc(maskRow * size, 0);

  return Buffer.concat([header, pixels, mask]);
}

const images = SIZES.map((size) => ({ size, data: dibImage(size, render(size)) }));

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2); // tipo ICO
header.writeUInt16LE(images.length, 4);

const directory = Buffer.alloc(16 * images.length);
let offset = header.length + directory.length;

images.forEach(({ size, data }, index) => {
  const entry = directory.subarray(index * 16, (index + 1) * 16);
  entry[0] = size === 256 ? 0 : size;
  entry[1] = size === 256 ? 0 : size;
  entry.writeUInt16LE(1, 4); // planos
  entry.writeUInt16LE(32, 6); // bits por píxel
  entry.writeUInt32LE(data.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += data.length;
});

fs.mkdirSync(path.dirname(TARGET), { recursive: true });
fs.writeFileSync(TARGET, Buffer.concat([header, directory, ...images.map((image) => image.data)]));
console.log(`Icono generado: ${TARGET} (${images.length} tamaños, ${offset} bytes)`);
