const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('http://localhost:3000/ar/partners', { waitUntil: 'networkidle', timeout: 15000 });
  
  // Section 2 in DOM is section:nth-of-type(2)
  const sections = await page.$$('section');
  console.log('Sections count:', sections.length);
  if (sections.length > 1) {
    const screenshotPath = 'C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e/screenshots/partners-section-2-actual.png';
    await sections[1].screenshot({ path: screenshotPath });
    console.log('Saved section 1 to', screenshotPath);
  }

  await browser.close();
})();
