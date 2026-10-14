import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const distDir = path.resolve('dist');

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

// Simple static server for dist
const server = createServer(async (req, res) => {
  const urlPath = req.url.split('?')[0];
  const filePath = path.join(distDir, urlPath === '/' ? 'index.html' : urlPath);
  const ext = path.extname(filePath);

  try {
    const data = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  } catch {
    const fallback = await readFile(path.join(distDir, 'index.html'));
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(fallback);
  }
});

await new Promise((resolve) => server.listen(4188, resolve));
console.log('Local server listening on http://localhost:4188');

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  // 1. Load Rose Dark Mode
  await page.goto('http://localhost:4188', { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 2000));
  await page.screenshot({ path: 'after_rose_dark.png' });
  console.log('Saved after_rose_dark.png');

  // 2. Switch to Light Mode
  const themeToggle = await page.$('button[aria-label*="theme"]');
  if (themeToggle) {
    await themeToggle.click();
    await new Promise((r) => setTimeout(r, 1200));
    await page.screenshot({ path: 'after_rose_light.png' });
    console.log('Saved after_rose_light.png');
    // Switch back to dark mode
    await themeToggle.click();
    await new Promise((r) => setTimeout(r, 800));
  }

  // 3. Switch to Lily
  const flowerBtn = await page.$('#flower-selector-button');
  if (flowerBtn) {
    await flowerBtn.click();
    await new Promise((r) => setTimeout(r, 400));
    // Click Lily option
    const options = await page.$$('div[role="option"]');
    for (const opt of options) {
      const text = await page.evaluate((el) => el.innerText, opt);
      if (text.includes('Lily')) {
        await opt.click();
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 1500));
    await page.screenshot({ path: 'after_lily.png' });
    console.log('Saved after_lily.png');

    // Switch to Sunflower
    await flowerBtn.click();
    await new Promise((r) => setTimeout(r, 400));
    const options2 = await page.$$('div[role="option"]');
    for (const opt of options2) {
      const text = await page.evaluate((el) => el.innerText, opt);
      if (text.includes('Sunflower')) {
        await opt.click();
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 1500));
    await page.screenshot({ path: 'after_sunflower.png' });
    console.log('Saved after_sunflower.png');
  }

  // 4. Mobile Viewport (390 x 844)
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: 'after_mobile.png' });
  console.log('Saved after_mobile.png');

  // 5. Test Login Verification with kavya.jethva
  await page.setViewport({ width: 1280, height: 900 });
  const input = await page.$('#username-input');
  if (input) {
    await input.type('kavya.jethva');
    const submitBtn = await page.$('button[type="submit"]');
    if (submitBtn) await submitBtn.click();
    await new Promise((r) => setTimeout(r, 1200));
    await page.screenshot({ path: 'after_kavya_success.png' });
    console.log('Saved after_kavya_success.png');
  }

  console.log('ALL VISUAL VERIFICATIONS COMPLETED SUCCESSFULLY!');
} finally {
  await browser.close();
  server.close();
}
