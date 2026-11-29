import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public/og');
const FONTS = path.join(ROOT, 'scripts/fonts');

const W = 1200;
const H = 630;

const entries = [
  {
    file: 'home',
    eyebrow: 'Aveiro e arredores',
    lines: ['Reparações em casa,', 'resolvidas à primeira.'],
    sub: 'Canalização · Eletricidade · AVAC · Eletrodomésticos · Montagens',
  },
  {
    file: 'servicos',
    eyebrow: 'Serviços',
    lines: ['Uma equipa para os', 'problemas do dia a dia.'],
    sub: 'Seis especialidades, um único contacto. Orçamento gratuito.',
  },
  {
    file: 'trabalhos',
    eyebrow: 'Trabalhos',
    lines: ['O resultado fala', 'por si.'],
    sub: 'Exemplos ilustrativos de intervenções em Aveiro e arredores.',
  },
  {
    file: 'sobre',
    eyebrow: 'Sobre nós',
    lines: ['Confiança em cada', 'intervenção.'],
    sub: 'Profissionalismo, rapidez e transparência de preços.',
  },
  {
    file: 'orcamento',
    eyebrow: 'Pedir orçamento',
    lines: ['Três passos.', 'Sem compromisso.'],
    sub: 'Descreva a situação, anexe fotografias e receba uma proposta clara.',
  },
  {
    file: 'contactos',
    eyebrow: 'Contactos',
    lines: ['Fale connosco.', 'Estamos por perto.'],
    sub: 'Aveiro · Assistência 24H · Resposta rápida por telefone ou WhatsApp',
  },
  {
    file: 'canalizacao',
    eyebrow: 'Canalização',
    lines: ['Fugas, autoclismos', 'e desentupimentos.'],
    sub: 'Intervenções cuidadas em Aveiro e arredores.',
  },
  {
    file: 'eletricidade',
    eyebrow: 'Eletricidade',
    lines: ['Avarias elétricas', 'resolvidas com rigor.'],
    sub: 'Tomadas, interruptores, luminárias e quadros elétricos.',
  },
  {
    file: 'avac-climatizacao',
    eyebrow: 'AVAC e Climatização',
    lines: ['Ar condicionado', 'a funcionar como deve.'],
    sub: 'Diagnóstico, limpeza, manutenção e montagem de equipamentos.',
  },
  {
    file: 'eletrodomesticos',
    eyebrow: 'Eletrodomésticos',
    lines: ['Avaliamos antes', 'de substituir.'],
    sub: 'Máquinas de lavar, secar, lavar loiça e termoacumuladores.',
  },
  {
    file: 'montagens-instalacoes',
    eyebrow: 'Montagens e Instalações',
    lines: ['Montagens com', 'acabamento cuidado.'],
    sub: 'Móveis, suportes de TV, sanitários e radiadores.',
  },
  {
    file: 'construcao-remodelacoes',
    eyebrow: 'Outros Serviços e Construção',
    lines: ['Pequenos trabalhos,', 'soluções completas.'],
    sub: 'Alvenaria, remodelações e reparações domésticas diversas.',
  },
];

const logoMark = `
  <g transform="translate(72 62)">
    <rect width="52" height="52" rx="12" fill="#141416" stroke="#F5B800" stroke-opacity="0.45"/>
    <g transform="translate(9.5 9.5) scale(0.52)">
      <path d="M32 12.5 51 28v23.5H13V28Z" fill="#F5B800"/>
      <path d="M23.5 44.5 40.5 27.5M23.5 27.5l17 17" stroke="#141416" stroke-width="4.2" stroke-linecap="round"/>
    </g>
    <text x="70" y="34" font-family="Oswald" font-weight="600" font-size="20" fill="#FFFFFF" letter-spacing="1.6">O MEU FAZ-TUDO</text>
  </g>`;

function svg({ eyebrow, lines, sub }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#101114"/>
      <stop offset="1" stop-color="#08080a"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.86" cy="0.06" r="0.7">
      <stop offset="0" stop-color="#F5B800" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#F5B800" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0" stop-color="#FFE08A"/>
      <stop offset="0.45" stop-color="#F5B800"/>
      <stop offset="1" stop-color="#B08A22"/>
    </linearGradient>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M60 0H0V60" fill="none" stroke="#FFFFFF" stroke-opacity="0.035" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>

  <g opacity="0.06" transform="translate(866 300) scale(4.6)">
    <path d="M32 12.5 51 28v23.5H13V28Z" fill="none" stroke="#F5B800" stroke-width="2"/>
    <path d="M23.5 44.5 40.5 27.5M23.5 27.5l17 17" stroke="#F5B800" stroke-width="2" stroke-linecap="round"/>
  </g>

  ${logoMark}

  <g transform="translate(72 236)">
    <rect width="34" height="3" rx="1.5" fill="#F5B800"/>
    <text x="50" y="4" font-family="Plus Jakarta Sans" font-weight="600" font-size="16" fill="#C0C0C0" letter-spacing="4.4">${eyebrow.toUpperCase()}</text>
  </g>

  ${lines
    .map(
      (line, index) => `<text x="72" y="${358 + index * 78}" font-family="Oswald" font-weight="700"
        font-size="70" fill="${index === lines.length - 1 ? 'url(#metal)' : '#FFFFFF'}"
        letter-spacing="0.5">${line}</text>`,
    )
    .join('')}

  <text x="72" y="${470 + (lines.length - 1) * 20}" font-family="Plus Jakarta Sans" font-weight="400"
    font-size="23" fill="#A1A1AA">${sub}</text>

  <rect x="72" y="546" width="1056" height="1" fill="#FFFFFF" opacity="0.12"/>

  <text x="72" y="586" font-family="Plus Jakarta Sans" font-weight="600" font-size="17" fill="#F5B800">
    914 019 917
  </text>
  <text x="230" y="586" font-family="Plus Jakarta Sans" font-weight="400" font-size="17" fill="#71717A">
    Assistência 24H · Aveiro e arredores
  </text>
  <text x="1128" y="586" text-anchor="end" font-family="Plus Jakarta Sans" font-weight="400" font-size="17" fill="#71717A">
    o.meufaztudo.pt
  </text>
</svg>`;
}

await mkdir(OUT, { recursive: true });

for (const entry of entries) {
  const png = new Resvg(svg(entry), {
    font: {
      fontFiles: [
        path.join(FONTS, 'Oswald-700.ttf'),
        path.join(FONTS, 'Oswald-600.ttf'),
        path.join(FONTS, 'Jakarta-400.ttf'),
        path.join(FONTS, 'Jakarta-600.ttf'),
        path.join(FONTS, 'Jakarta-800.ttf'),
      ],
      loadSystemFonts: false,
      defaultFontFamily: 'Plus Jakarta Sans',
    },
  })
    .render()
    .asPng();

  await sharp(png)
    .jpeg({ quality: 86, mozjpeg: true, progressive: true })
    .toFile(path.join(OUT, `${entry.file}.jpg`));

  console.log(`✔ og/${entry.file}.jpg`);
}

console.log('Imagens Open Graph geradas.');
