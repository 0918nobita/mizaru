import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto('https://www.youtube.com', { waitUntil: 'domcontentloaded' });
  console.log('タイトル:', await page.title());
} finally {
  await browser.close();
}
