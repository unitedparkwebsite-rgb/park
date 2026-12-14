const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true
  });

  async function testVideo(url, name) {
    const page = await browser.newPage();
    await page.goto('http://localhost:3000/ar');

    const timeline = await page.evaluate((videoUrl) => {
      return new Promise((resolve) => {
        const events = [];
        const t0 = performance.now();
        const v = document.createElement('video');
        v.muted = true;
        v.playsInline = true;
        v.autoplay = true;
        v.preload = 'auto';

        ['loadstart', 'loadedmetadata', 'loadeddata', 'canplay', 'playing', 'waiting', 'stalled', 'error'].forEach(evt => {
          v.addEventListener(evt, () => {
            events.push({
              event: evt,
              timeMs: Math.round(performance.now() - t0),
              currentTime: Number(v.currentTime.toFixed(3)),
              readyState: v.readyState
            });
            if (evt === 'playing') {
              setTimeout(() => resolve(events), 200);
            }
          });
        });

        v.src = videoUrl;
        document.body.appendChild(v);
        v.play().catch(e => events.push({ event: 'play_error', error: e.message }));

        setTimeout(() => resolve(events), 8000);
      });
    }, url);

    console.log(`\n=== Results for: ${name} ===`);
    console.table(timeline);
    await page.close();
    return timeline;
  }

  const resultsOrig = await testVideo('http://localhost:3000/media/scene-02-contracting.orig.mp4', 'Original (moov at end: offset 3,868,293)');
  const resultsOpt = await testVideo('http://localhost:3000/media/scene-02-contracting.mp4', 'Optimized Fast-Start (moov at start: offset 32)');

  await browser.close();
})();
