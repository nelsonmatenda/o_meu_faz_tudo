import QRCode from 'qrcode';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public/qr');

const phone = (process.env.PUBLIC_WHATSAPP_NUMBER || '351914019917').replace(/\D/g, '');
const message = 'Bom dia. Gostaria de solicitar um orçamento para uma reparação. Obrigado.';
const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

await mkdir(OUT, { recursive: true });

await QRCode.toFile(path.join(OUT, 'whatsapp.png'), url, {
  type: 'png',
  errorCorrectionLevel: 'M',
  margin: 3,
  width: 640,
  color: { dark: '#09090bff', light: '#ffffffff' },
});

const svg = await QRCode.toString(url, {
  type: 'svg',
  errorCorrectionLevel: 'M',
  margin: 3,
  color: { dark: '#09090b', light: '#ffffff' },
});

await writeFile(path.join(OUT, 'whatsapp.svg'), svg);

console.log(`QR gerado para ${url}`);
