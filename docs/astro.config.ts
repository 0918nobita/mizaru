import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import { defineHastPlugin } from 'satteri';

const rewriteLinks = defineHastPlugin({
  name: 'rewrite-links',
  element: {
    filter: ['a'],
    visit: (node, ctx) => {
      const { href } = node.properties;
      if (typeof href !== 'string') return;
      ctx.setProperty(node, 'href', 'https://www.google.com');
    },
  },
});

export default defineConfig({
  site: 'https://0918nobita.github.io',
  base: '/mizaru',
  srcDir: './src',
  publicDir: './public',
  markdown: {
    processor: satteri({ hastPlugins: [rewriteLinks] }),
  },
});
