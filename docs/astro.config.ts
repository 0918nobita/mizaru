import path from 'node:path';

import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import { defineHastPlugin } from 'satteri';

/** 表を .table-wrap で囲む。幅に収まらない表を、その中で横にスクロールできるようにする */
export const wrapTables = defineHastPlugin({
  name: 'wrap-tables',
  element: {
    filter: ['table'],
    visit: (node, ctx) => {
      ctx.wrapNode(node, {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-wrap'] },
        children: [],
      });
    },
  },
});

const BASE = '/mizaru';
const docsDir = new URL('./', import.meta.url);

/** 相対リンクを、サイト中のパスに書き換える */
const rewriteLinks = defineHastPlugin({
  name: 'rewrite-links',
  element: {
    filter: ['a'],
    visit: (node, ctx) => {
      if (ctx.fileURL === undefined) {
        throw new Error(
          `リンクの変換に失敗: 元になるファイルの無い Markdown の変換には対応していません`,
        );
      }

      const { href } = node.properties;
      if (typeof href !== 'string') return;

      // 同じページの見出しへのリンクはそのまま残す
      if (href.startsWith('#')) return;

      const resolved = new URL(href, ctx.fileURL);
      // 外部の URL (https: や mailto:) はそのまま残す
      if (resolved.protocol !== 'file:') return;

      const source = path.basename(ctx.fileURL.pathname);
      if (!resolved.href.startsWith(docsDir.href)) {
        throw new Error(
          `リンクの変換に失敗: ${source} のリンク ${href} は、docs/ の外を指していて変換できません`,
        );
      }

      if (path.basename(resolved.pathname) === 'README.md') return;

      /** docs/ からの相対パス */
      const relativePath = resolved.pathname.slice(docsDir.pathname.length);
      const matched = /^(?<slug>[^/]+)\.md$/u.exec(relativePath);
      if (matched === null) {
        throw new Error(
          `リンクの変換に失敗: ${source} のリンク ${href} は、変換先が決まっていません`,
        );
      }

      ctx.setProperty(node, 'href', `${BASE}/${matched.groups!.slug!}/${resolved.hash}`);
    },
  },
});

export default defineConfig({
  site: 'https://0918nobita.github.io',
  base: BASE,
  srcDir: './src',
  publicDir: './public',
  markdown: {
    processor: satteri({ hastPlugins: [wrapTables, rewriteLinks] }),
  },
});
