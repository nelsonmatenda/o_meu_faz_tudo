export const site = {
  name: 'O Meu Faz-Tudo',
  legalName: 'O Meu Faz-Tudo',
  slogan: 'O problema é seu, mas a solução é nossa.',
  tagline: 'Repara. Instala. Resolve.',
  description:
    'Manutenção residencial, reparações técnicas e assistência 24H em Aveiro e arredores. Canalização, eletricidade, AVAC, eletrodomésticos e montagens.',
  url: import.meta.env.PUBLIC_SITE_URL || 'https://o.meufaztudo.pt',
  phone: import.meta.env.PUBLIC_PHONE || '+351914019917',
  phoneDisplay: '914 019 917',
  whatsapp: import.meta.env.PUBLIC_WHATSAPP_NUMBER || '351914019917',
  address: {
    locality: 'Aveiro',
    region: 'Aveiro',
    country: 'PT',
  },
  geo: {
    latitude: 40.6405,
    longitude: -8.6538,
  },
  radiusKm: 30,
  priceRange: '€€',
  hours: [
    { days: 'Segunda a sexta', hours: '08:00 – 19:00' },
    { days: 'Sábado', hours: '09:00 – 13:00' },
    { days: 'Domingo e feriados', hours: 'Mediante marcação' },
  ],
  emergency: 'Linha de assistência urgente 24H',
  social: [
    { label: 'Instagram', href: 'https://www.instagram.com/omeufaztudo.pt/' },
    { label: 'Facebook', href: 'https://www.facebook.com/omeufaztudo.pt/' },
  ],
};

export type Site = typeof site;
