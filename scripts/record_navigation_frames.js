const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  const outDir = 'C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e/screenshots/recording';
  fs.mkdirSync(outDir, { recursive: true });

  console.log('1. Starting at Homepage...');
  await page.goto('http://localhost:3000/ar', { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(outDir, 'frame-01-homepage.png') });

  console.log('2. Clicking Contracting link...');
  const link = await page.$('a[href*="/businesses/park-contracting"]');
  if (link) await link.click();

  // Capture frame sequence during and after navigation
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(outDir, 'frame-02-transition.png') });

  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, 'frame-03-hero-mounted.png') });

  // Wait for video to have played at least 1s
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 1.0;
  }, { timeout: 10000 });
  await page.screenshot({ path: path.join(outDir, 'frame-04-video-playing-1s.png') });

  // Wait for video to have played at least 2.5s
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 2.5;
  }, { timeout: 10000 });
  await page.screenshot({ path: path.join(outDir, 'frame-05-video-playing-2.5s.png') });

  console.log('All 5 frames saved successfully to', outDir);
  await browser.close();
})();
