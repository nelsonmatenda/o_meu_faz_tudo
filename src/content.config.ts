import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const servicos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/servicos' }),
  schema: z.object({
    titulo: z.string(),
    slug: z.string(),
    icone: z.string(),
    ordem: z.number(),
    resumo: z.string(),
    seo: z.object({
      titulo: z.string(),
      descricao: z.string(),
    }),
    incluidos: z.array(z.string()),
    faq: z.array(
      z.object({
        pergunta: z.string(),
        resposta: z.string(),
      }),
    ),
  }),
});

const trabalhos = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/trabalhos' }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      categoria: z.enum(['canalizacao', 'eletricidade', 'avac', 'montagens']),
      localidade: z.string(),
      descricao: z.string(),
      antes: image(),
      depois: image(),
      altAntes: z.string(),
      altDepois: z.string(),
      destaque: z.boolean().default(false),
      ordem: z.number().default(0),
    }),
});

export const collections = { servicos, trabalhos };
