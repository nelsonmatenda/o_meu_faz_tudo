import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { Resvg } = require('@resvg/resvg-js');
import { mkdir, writeFile } from 'node:fs/promises';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

// Logotipo real (vetor) usado como fonte para todos os tamanhos de marca.
const LOGO_SVG = fs.readFileSync(path.join(PUBLIC, 'logo.svg'), 'utf8');

const renderPng = (svg, w, h) => {
  // Força o tamanho no SVG; o viewBox mantém a proporção e o conteúdo escala.
  const modified = svg.replace(/width="794" height="463"/g, `width="${w}" height="${h}"`);
  return Buffer.from(new Resvg(modified).render().asPng());
};

const sizes = [
  { file: path.join(PUBLIC, 'favicon-32.png'), w: 32, h: 32 },
  { file: path.join(PUBLIC, 'apple-touch-icon.png'), w: 180, h: 180 },
  { file: path.join(PUBLIC, 'brand', 'logo-192.png'), w: 192, h: 192 },
  { file: path.join(PUBLIC, 'brand', 'logo-512.png'), w: 512, h: 512 },
];

await mkdir(path.join(PUBLIC, 'brand'), { recursive: true });

// favicon SVG vetorial (logo real, 64x64)
const favSvg = LOGO_SVG.replace(/width="794" height="463"/g, 'width="64" height="64"');
await writeFile(path.join(PUBLIC, 'favicon.svg'), `${favSvg.trim()}\n`);

// PNGs da marca a partir do logotipo real
for (const { file, w, h } of sizes) {
  const buf = renderPng(LOGO_SVG, w, h);
  await writeFile(file, buf);
  console.log(`OK ${path.relative(ROOT, file)} ${w}x${h} ${buf.length} bytes`);
}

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

console.log('Marca gerada a partir do logotipo real.');
