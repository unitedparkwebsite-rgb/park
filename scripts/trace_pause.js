const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));

  await page.goto('http://localhost:3000/ar', { waitUntil: 'networkidle' });

  // Inject stack trace on pause()
  await page.evaluate(() => {
    const origPause = HTMLVideoElement.prototype.pause;
    HTMLVideoElement.prototype.pause = function() {
      console.log('>>> PAUSE CALLED on', this.src, 'at currentTime:', this.currentTime);
      console.log(new Error().stack);
      return origPause.call(this);
    };
  });

  const link = await page.$('a[href*="/businesses/park-contracting"]');
  if (link) await link.click();
  await page.waitForTimeout(3000);

  await browser.close();
})();
