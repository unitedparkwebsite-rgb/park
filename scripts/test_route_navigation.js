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

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  console.log('1. Loading Homepage /ar...');
  await page.goto('http://localhost:3000/ar', { waitUntil: 'networkidle' });

  // Verify homepage video is playing
  const homeVideoPlaying = await page.evaluate(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 0;
  });
  console.log('Homepage video playing:', homeVideoPlaying);

  // Setup navigation measurement
  console.log('2. Setting up route transition listener...');
  await page.evaluate(() => {
    window.__navEvents = [];
    window.__tClick = 0;
  });

  const tClick = Date.now();
  await page.evaluate((t0) => {
    window.__tClick = t0;
    const observer = new MutationObserver(() => {
      const v = document.querySelector('video');
      if (v && !v.__benchInstrumented) {
        v.__benchInstrumented = true;
        ['loadstart', 'loadedmetadata', 'loadeddata', 'canplay', 'playing', 'pause', 'waiting'].forEach(evt => {
          v.addEventListener(evt, () => {
            window.__navEvents.push({
              event: evt,
              t: Date.now() - window.__tClick,
              currentTime: Number(v.currentTime.toFixed(3)),
              paused: v.paused
            });
          });
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }, tClick);

  console.log('3. Clicking Contracting navigation link...');
  const link = await page.$('a[href*="/businesses/park-contracting"]');
  if (link) {
    await link.click();
  } else {
    await page.goto('http://localhost:3000/ar/businesses/park-contracting');
  }

  // Wait for route to settle and video to start playing
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 0.1;
  }, { timeout: 10000 });

  const events = await page.evaluate(() => window.__navEvents);
  console.log('\n=== Route Navigation Playback Timeline (Homepage -> Contracting) ===');
  console.table(events);

  // Check moving frames: sample currentTime across 500ms
  const frame1 = await page.evaluate(() => document.querySelector('video')?.currentTime);
  await page.waitForTimeout(500);
  const frame2 = await page.evaluate(() => document.querySelector('video')?.currentTime);
  console.log(`Video moving frame check: t1=${frame1}s -> t2=${frame2}s (delta: ${(frame2 - frame1).toFixed(3)}s)`);

  // Take screenshot of hero playing
  const heroShot = 'C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e/screenshots/contracting-nav-hero-playing.png';
  await page.screenshot({ path: heroShot });
  console.log('Saved hero playback screenshot to', heroShot);

  // 4. Test Scroll Down and Scroll Up
  console.log('4. Testing scroll down (pauses video) and scroll up (resumes video)...');
  await page.evaluate(() => window.scrollTo(0, 1500));
  await page.waitForTimeout(600);
  const pausedAfterScroll = await page.evaluate(() => document.querySelector('video')?.paused);
  console.log('Video paused after scrolling down:', pausedAfterScroll);

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  const resumedAfterScroll = await page.evaluate(() => {
    const v = document.querySelector('video');
    return v && !v.paused;
  });
  console.log('Video resumed after scrolling back up:', resumedAfterScroll);

  console.log('\nBrowser errors encountered:', errors.length ? errors : 'None (0 errors)');

  await browser.close();
})();
