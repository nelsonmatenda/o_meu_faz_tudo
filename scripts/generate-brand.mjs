import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const mark = (size = 64) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">
  <rect width="64" height="64" rx="14" fill="#0B0B0D"/>
  <path d="M32 12.5 51 28v23.5H13V28Z" fill="#F5B800"/>
  <path d="M23.5 44.5 40.5 27.5M23.5 27.5l17 17" stroke="#0B0B0D" stroke-width="4.2" stroke-linecap="round"/>
</svg>`;

const iconWithPadding = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">
  <rect width="512" height="512" rx="112" fill="#0B0B0D"/>
  <g transform="translate(64 64) scale(6)">
    <path d="M32 12.5 51 28v23.5H13V28Z" fill="#F5B800"/>
    <path d="M23.5 44.5 40.5 27.5M23.5 27.5l17 17" stroke="#0B0B0D" stroke-width="4.2" stroke-linecap="round"/>
  </g>
</svg>`;

await mkdir(path.join(PUBLIC, 'brand'), { recursive: true });

await writeFile(path.join(PUBLIC, 'favicon.svg'), `${mark(64).trim()}\n`);

await sharp(Buffer.from(iconWithPadding(512)))
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUBLIC, 'brand/logo-512.png'));

await sharp(Buffer.from(iconWithPadding(512)))
  .resize(192, 192)
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUBLIC, 'brand/logo-192.png'));

await sharp(Buffer.from(iconWithPadding(512)))
  .resize(32, 32)
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUBLIC, 'favicon-32.png'));

await sharp(Buffer.from(iconWithPadding(512)))
  .resize(180, 180)
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUBLIC, 'apple-touch-icon.png'));

const manifest = {
  name: 'O Meu Faz-Tudo — Reparações em Aveiro',
  short_name: 'Faz-Tudo',
  description:
    'Manutenção residencial, reparações técnicas e assistência 24H em Aveiro e arredores.',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#09090B',
  theme_color: '#09090B',
  lang: 'pt-PT',
  icons: [
    { src: '/brand/logo-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/brand/logo-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/brand/logo-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

await writeFile(path.join(PUBLIC, 'site.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`);

console.log('Ícones e manifest gerados.');
