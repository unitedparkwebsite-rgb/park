const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('http://localhost:3000/ar/partners', { waitUntil: 'networkidle', timeout: 15000 });
  
  // Find the partners section
  const partnersSection = page.locator('section').nth(1);
  await partnersSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  const screenshotPath = 'C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e/screenshots/current-partners-check-ar.png';
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log('Saved screenshot to', screenshotPath);

  // Also check if any text matches targets in the whole page
  const text = await page.innerText('body');
  const targets = ["شريك أنظمة التحكم", "شريك خزانات الضغط", "شريك استراتيجي معتمد"];
  for (const t of targets) {
    console.log(`Contains "${t}":`, text.includes(t));
  }

  await browser.close();
})();
