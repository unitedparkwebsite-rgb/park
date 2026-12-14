const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  console.log('1. Navigating to homepage /ar...');
  await page.goto('http://localhost:3000/ar', { waitUntil: 'networkidle' });

  // Instrument console and video events on next page
  await page.evaluate(() => {
    window.__videoLogs = [];
  });

  console.log('2. Clicking Contracting link to navigate...');
  const t0 = Date.now();
  
  // Expose function to log video events
  await page.exposeFunction('logVideoEvent', (data) => {
    const elapsed = Date.now() - t0;
    console.log(`[+${elapsed}ms] Video Event:`, data);
  });

  // Inject observer on document to catch video element when it mounts
  await page.evaluate(() => {
    const observer = new MutationObserver((mutations) => {
      const v = document.querySelector('video');
      if (v && !v.__instrumented) {
        v.__instrumented = true;
        ['loadstart', 'loadedmetadata', 'loadeddata', 'canplay', 'playing', 'pause', 'waiting', 'stalled', 'error', 'timeupdate'].forEach(evt => {
          v.addEventListener(evt, () => {
            window.logVideoEvent({
              event: evt,
              currentTime: Number(v.currentTime.toFixed(3)),
              paused: v.paused,
              readyState: v.readyState,
              src: v.currentSrc || v.src
            });
          });
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });

  // Click on the contracting link in header or hero
  const contractingLink = await page.$('a[href*="/businesses/park-contracting"]');
  if (contractingLink) {
    await contractingLink.click();
  } else {
    await page.goto('http://localhost:3000/ar/businesses/park-contracting');
  }

  // Wait 4 seconds to observe playback
  await page.waitForTimeout(4000);

  await browser.close();
  console.log('Diagnosis complete.');
})();
