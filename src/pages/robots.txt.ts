import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://o.meufaztudo.pt');
  const sitemap = new URL('sitemap-index.xml', base);

  const body = `# robots.txt — O Meu Faz-Tudo
User-agent: *
Allow: /
Disallow: /obrigado/
Disallow: /404/

# Motores de pesquisa
User-agent: GPTBot
Allow: /

Sitemap: ${sitemap.href}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
