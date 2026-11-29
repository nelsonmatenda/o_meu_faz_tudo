import { site } from '@/data/site';

export const absoluteUrl = (path = '/') => new URL(path, site.url).href;
export const canonical = (pathname: string) => new URL(pathname, site.url).href;
export const defaultOgImage = absoluteUrl('/og/home.jpg');

export const businessId = `${site.url}/#negocio`;
export const websiteId = `${site.url}/#site`;

type Schema = Record<string, unknown>;

export function localBusinessSchema(): Schema {
  return {
    '@type': 'HomeAndConstructionBusiness',
    '@id': businessId,
    name: site.name,
    alternateName: 'O MEU FAZ-TUDO',
    url: site.url,
    description: site.description,
    telephone: site.phone,
    priceRange: site.priceRange,
    image: defaultOgImage,
    logo: absoluteUrl('/brand/logo-512.png'),
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      addressCountry: site.address.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: site.geo.latitude,
      longitude: site.geo.longitude,
    },
    areaServed: [
      { '@type': 'City', name: 'Aveiro' },
      { '@type': 'City', name: 'Ílhavo' },
      { '@type': 'City', name: 'Vagos' },
      { '@type': 'Place', name: 'Gafanha da Nazaré' },
      { '@type': 'Place', name: 'Praia da Vagueira' },
      { '@type': 'City', name: 'Oliveira do Bairro' },
      { '@type': 'AdministrativeArea', name: 'Distrito de Aveiro' },
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '19:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Saturday',
        opens: '09:00',
        closes: '13:00',
      },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: site.phone,
      contactType: 'customer service',
      areaServed: 'PT',
      availableLanguage: ['pt-PT'],
    },
    sameAs: site.social.map((item) => item.href),
  };
}

export function websiteSchema(): Schema {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    url: site.url,
    name: site.name,
    inLanguage: 'pt-PT',
    publisher: { '@id': businessId },
  };
}

export function webPageSchema(input: {
  pathname: string;
  title: string;
  description: string;
}): Schema {
  return {
    '@type': 'WebPage',
    '@id': `${canonical(input.pathname)}#pagina`,
    url: canonical(input.pathname),
    name: input.title,
    description: input.description,
    isPartOf: { '@id': websiteId },
    about: { '@id': businessId },
    inLanguage: 'pt-PT',
  };
}

export function serviceSchema(input: {
  pathname: string;
  name: string;
  description: string;
  serviceType: string;
}): Schema {
  return {
    '@type': 'Service',
    '@id': `${canonical(input.pathname)}#servico`,
    name: input.name,
    serviceType: input.serviceType,
    description: input.description,
    url: canonical(input.pathname),
    provider: { '@id': businessId },
    areaServed: [
      { '@type': 'City', name: 'Aveiro' },
      { '@type': 'City', name: 'Ílhavo' },
      { '@type': 'City', name: 'Vagos' },
      { '@type': 'Place', name: 'Gafanha da Nazaré' },
      { '@type': 'Place', name: 'Praia da Vagueira' },
      { '@type': 'City', name: 'Oliveira do Bairro' },
    ],
  };
}

export function faqSchema(items: { pergunta: string; resposta: string }[]): Schema {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.pergunta,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.resposta,
      },
    })),
  };
}

export function breadcrumbSchema(items: { label: string; href: string }[]): Schema {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: canonical(item.href),
    })),
  };
}
