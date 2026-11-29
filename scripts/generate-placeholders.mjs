import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { renderScene } from './lib/scenes.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'src/assets/images/trabalhos');

const items = [
  { categoria: 'canalizacao', slug: 'autoclismo', scene: 'autoclismo' },
  { categoria: 'canalizacao', slug: 'torneira', scene: 'torneira' },
  { categoria: 'eletricidade', slug: 'tomada', scene: 'tomada' },
  { categoria: 'eletricidade', slug: 'quadro', scene: 'quadro' },
  { categoria: 'avac', slug: 'limpeza', scene: 'avac' },
  { categoria: 'avac', slug: 'avaria', scene: 'avaria' },
  { categoria: 'montagens', slug: 'roupeiro', scene: 'roupeiro' },
  { categoria: 'montagens', slug: 'tv', scene: 'tv' },
];

async function render(scene, variant, file) {
  const svg = renderScene(scene, variant);
  const png = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
    background: '#09090b',
  })
    .render()
    .asPng();

  await sharp(png)
    .jpeg({ quality: 84, mozjpeg: true, progressive: true, chromaSubsampling: '4:4:4' })
    .toFile(file);
}

for (const item of items) {
  const dir = path.join(OUT, item.categoria);
  await mkdir(dir, { recursive: true });
  await render(item.scene, 'antes', path.join(dir, `${item.slug}-antes.jpg`));
  await render(item.scene, 'depois', path.join(dir, `${item.slug}-depois.jpg`));
  console.log(`✔ ${item.categoria}/${item.slug}`);
}

console.log('Imagens antes/depois geradas.');
