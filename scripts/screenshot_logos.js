const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const outputDir = 'C:/Users/almwf/.gemini/antigravity/brain/03472d41-15ba-40ea-a614-efc0f2ecb6ae/visual_polish_evidence';
fs.mkdirSync(outputDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  console.log('Navigating...');
  await page.goto('http://localhost:3005/ar', { waitUntil: 'domcontentloaded', timeout: 30000 });
  
  // Slowly scroll to trigger IntersectionObserver / lazy load
  for (let y = 0; y <= 9000; y += 400) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await page.waitForTimeout(200);
  }
  await page.waitForTimeout(2000);

  // Full page screenshot
  console.log('Taking full page screenshot...');
  await page.screenshot({ 
    path: path.join(outputDir, '43-fullpage-ar.png'), 
    fullPage: true 
  });
  console.log('✓ Full page screenshot saved');

  // Count logos
  const logos = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('img')).map(img => ({
      src: img.src,
      w: img.naturalWidth,
      h: img.naturalHeight,
      vis: img.getBoundingClientRect().top
    })).filter(i => i.src.includes('/images/'));
  });
  console.log('Logo images:', logos.length);
  logos.forEach(l => console.log(' ', l.src.split('/').slice(-2).join('/')));

  await browser.close();
  console.log('Done!');
})().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
