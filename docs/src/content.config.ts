import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';

const documents = defineCollection({
  loader: glob({ base: '.', pattern: '{design,glossary,roadmap}.md' }),
});

export const collections = { documents };
