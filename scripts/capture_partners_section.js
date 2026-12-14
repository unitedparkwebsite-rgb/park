const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('http://localhost:3000/ar/partners', { waitUntil: 'networkidle', timeout: 15000 });
  
  // Section 2 is the Partners section
  const partnersSection = page.locator('section').nth(1);
  const screenshotPath = 'C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e/screenshots/partners-section-actual.png';
  await partnersSection.screenshot({ path: screenshotPath });
  console.log('Saved partners section screenshot to', screenshotPath);

  await browser.close();
})();
