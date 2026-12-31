import { defineMiddleware } from 'astro:middleware';
import { loadDefaultJapaneseParser } from 'budoux';

const parser = loadDefaultJapaneseParser();

const transformHtml = (html: string): string => {
  const matched = /<body(?<attributes>[^>]*)>(?<children>.*)<\/body>/su.exec(html);
  if (matched === null) return html;

  const body = parser
    .translateHTMLString(matched.groups?.children ?? '', false)
    .replaceAll('\u200B', '<wbr>');

  const attributes = matched.groups?.attributes ?? '';
  const beforeBody = html.slice(0, matched.index);
  const afterBody = html.slice(matched.index + matched[0].length);
  return `${beforeBody}<body${attributes}>${body}</body>${afterBody}`;
};

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();

  if (response.headers.get('content-type')?.includes('text/html') !== true) {
    return response;
  }

  const html = await response.text();
  return new Response(transformHtml(html), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
});
