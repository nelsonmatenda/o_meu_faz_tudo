export type ServiceLink = {
  slug: string;
  titulo: string;
  icon: string;
  resumo: string;
};

export const services: ServiceLink[] = [
  {
    slug: 'canalizacao',
    titulo: 'Canalização',
    icon: 'droplet',
    resumo:
      'Autoclismos, torneiras, válvulas, desentupimentos e pequenas reparações em redes de água e esgoto.',
  },
  {
    slug: 'eletricidade',
    titulo: 'Eletricidade',
    icon: 'bolt',
    resumo:
      'Avarias elétricas, tomadas, interruptores, luminárias, quadros elétricos e instalações completas.',
  },
  {
    slug: 'avac-climatizacao',
    titulo: 'AVAC e Climatização',
    icon: 'snowflake',
    resumo:
      'Diagnóstico, reparação, limpeza e montagem de equipamentos de ar condicionado.',
  },
  {
    slug: 'eletrodomesticos',
    titulo: 'Eletrodomésticos',
    icon: 'washer',
    resumo:
      'Máquinas de lavar roupa e loiça, máquinas de secar, termoacumuladores e outros equipamentos.',
  },
  {
    slug: 'montagens-instalacoes',
    titulo: 'Montagens e Instalações',
    icon: 'hammer',
    resumo:
      'Móveis IKEA e outros, suportes de TV, acessórios domésticos, sanitários e radiadores.',
  },
  {
    slug: 'construcao-remodelacoes',
    titulo: 'Outros Serviços e Construção',
    icon: 'brick',
    resumo:
      'Pequenos trabalhos de alvenaria, remodelações, reparações diversas e soluções à medida.',
  },
];
