import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Docs de Steer: una colección por idioma, con los mismos nombres de archivo (slugs) y el mismo `order`.
const steerDocsSchema = z.object({
  title: z.string(),
  description: z.string(),
  order: z.number(),
});

const docsCollection = (name: string) =>
  defineCollection({ loader: glob({ pattern: '*.md', base: `./src/content/${name}` }), schema: steerDocsSchema });

const steerDocs = docsCollection('steer-docs');
const steerDocsEs = docsCollection('steer-docs-es');

export const collections = { 'steer-docs': steerDocs, 'steer-docs-es': steerDocsEs };
