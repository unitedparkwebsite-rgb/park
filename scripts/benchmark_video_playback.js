const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });
  const page = await browser.newPage();

  async function testVideo(url, name) {
    const html = `
      <!DOCTYPE html>
      <html>
      <body>
        <video id="v" muted playsinline autoplay src="${url}" preload="auto"></video>
      </body>
      </html>
    `;
    fs.writeFileSync('test-vid.html', html);
    await page.goto('file:///' + path.resolve('test-vid.html').replace(/\\/g, '/'));

    const timeline = await page.evaluate(() => {
      return new Promise((resolve) => {
        const v = document.getElementById('v');
        const events = [];
        const t0 = performance.now();

        ['loadstart', 'loadedmetadata', 'loadeddata', 'canplay', 'playing', 'waiting', 'stalled', 'error'].forEach(evt => {
          v.addEventListener(evt, () => {
            events.push({ event: evt, time: Math.round(performance.now() - t0), currentTime: v.currentTime, readyState: v.readyState });
            if (evt === 'playing') {
              setTimeout(() => resolve(events), 500);
            }
          });
        });

        // timeout
        setTimeout(() => resolve(events), 8000);
      });
    });

    console.log(`=== Results for ${name} ===`);
    console.table(timeline);
    return timeline;
  }

  const originalPath = path.resolve('public/media/scene-02-contracting.mp4').replace(/\\/g, '/');
  const faststartPath = path.resolve('public/media/scene-02-contracting-faststart.mp4').replace(/\\/g, '/');

  await testVideo('file:///' + originalPath, 'Original (moov at end)');
  await testVideo('file:///' + faststartPath, 'Fast-Start (moov at offset 32)');

  await browser.close();
})();
