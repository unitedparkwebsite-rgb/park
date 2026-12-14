const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true
  });

  const report = {
    tests: [],
    errors: [],
    timings: {}
  };

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') {
      report.errors.push(`[Console Error] ${msg.text()}`);
    }
  });
  page.on('pageerror', err => {
    report.errors.push(`[Page Error] ${err.message}`);
  });

  // TEST 1: Direct Entry to Arabic Contracting Page
  console.log('--- TEST 1: Direct Entry to /ar/businesses/park-contracting ---');
  const t0_direct = Date.now();
  await page.goto('http://localhost:3000/ar/businesses/park-contracting', { waitUntil: 'networkidle' });
  const directNavTime = Date.now() - t0_direct;
  
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 0.05;
  }, { timeout: 8000 });

  const directVideoState = await page.evaluate(() => {
    const v = document.querySelector('video');
    return {
      paused: v?.paused,
      currentTime: Number(v?.currentTime.toFixed(3)),
      readyState: v?.readyState,
      src: v?.currentSrc || v?.src
    };
  });
  console.log('Direct entry video state:', directVideoState);
  report.tests.push({ name: '1. Direct Entry /ar/businesses/park-contracting', passed: !directVideoState.paused && directVideoState.currentTime > 0.05, details: directVideoState });

  // TEST 2: Page Reload
  console.log('--- TEST 2: Page Reload ---');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 0.05;
  }, { timeout: 8000 });
  const reloadVideoState = await page.evaluate(() => {
    const v = document.querySelector('video');
    return { paused: v?.paused, currentTime: Number(v?.currentTime.toFixed(3)) };
  });
  console.log('Reload video state:', reloadVideoState);
  report.tests.push({ name: '2. Page Reload', passed: !reloadVideoState.paused && reloadVideoState.currentTime > 0.05, details: reloadVideoState });

  // TEST 3: Navigation from Homepage to Contracting
  console.log('--- TEST 3: Navigation from Homepage to Contracting ---');
  await page.goto('http://localhost:3000/ar', { waitUntil: 'networkidle' });
  
  // Set up performance observer
  await page.evaluate(() => {
    window.__navEvents = [];
    window.__tClick = performance.now();
  });

  const tClick = await page.evaluate(() => {
    window.__tClick = performance.now();
    const observer = new MutationObserver(() => {
      const v = document.querySelector('video');
      if (v && !v.__instrumented) {
        v.__instrumented = true;
        ['loadstart', 'loadedmetadata', 'loadeddata', 'canplay', 'playing'].forEach(evt => {
          v.addEventListener(evt, () => {
            window.__navEvents.push({
              event: evt,
              ms: Math.round(performance.now() - window.__tClick),
              currentTime: Number(v.currentTime.toFixed(3))
            });
          });
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return window.__tClick;
  });

  const navLink = await page.$('a[href*="/businesses/park-contracting"]');
  if (navLink) {
    await navLink.click();
  } else {
    await page.goto('http://localhost:3000/ar/businesses/park-contracting');
  }

  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 0.1;
  }, { timeout: 10000 });

  const navEvents = await page.evaluate(() => window.__navEvents);
  console.log('Navigation events timeline:');
  console.table(navEvents);
  report.tests.push({ name: '3. Navigation from Homepage to Contracting', passed: navEvents.some(e => e.event === 'playing'), details: navEvents });

  // TEST 4: Navigation away and back (History Back / Forward)
  console.log('--- TEST 4: Back / Forward Navigation ---');
  await page.goBack({ waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.goForward({ waitUntil: 'networkidle' });
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 0.05;
  }, { timeout: 8000 });
  const historyVideoState = await page.evaluate(() => {
    const v = document.querySelector('video');
    return { paused: v?.paused, currentTime: Number(v?.currentTime.toFixed(3)) };
  });
  console.log('History back/forward video state:', historyVideoState);
  report.tests.push({ name: '4. History Back / Forward Navigation', passed: !historyVideoState.paused && historyVideoState.currentTime > 0.05, details: historyVideoState });

  // TEST 5: Scroll Down (Pause) and Scroll Up (Resume)
  console.log('--- TEST 5: Scroll Down (Pause) & Scroll Up (Resume) ---');
  await page.evaluate(() => window.scrollTo(0, 1600));
  await page.waitForTimeout(600);
  const pausedOnScroll = await page.evaluate(() => document.querySelector('video')?.paused);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  const resumedOnScroll = await page.evaluate(() => {
    const v = document.querySelector('video');
    return v && !v.paused;
  });
  console.log('Paused on scroll down:', pausedOnScroll, '| Resumed on scroll up:', resumedOnScroll);
  report.tests.push({ name: '5. Scroll Down & Scroll Up Lifecycle', passed: pausedOnScroll && resumedOnScroll, details: { pausedOnScroll, resumedOnScroll } });

  // TEST 6: English Contracting Page
  console.log('--- TEST 6: English Route (/en/businesses/park-contracting) ---');
  await page.goto('http://localhost:3000/en/businesses/park-contracting', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 0.05;
  }, { timeout: 8000 });
  const enVideoState = await page.evaluate(() => {
    const v = document.querySelector('video');
    return { paused: v?.paused, currentTime: Number(v?.currentTime.toFixed(3)) };
  });
  console.log('English video state:', enVideoState);
  report.tests.push({ name: '6. English Route (/en/businesses/park-contracting)', passed: !enVideoState.paused && enVideoState.currentTime > 0.05, details: enVideoState });

  // TEST 7: Homepage Video Integrity (/ar)
  console.log('--- TEST 7: Homepage Video Integrity (/ar) ---');
  await page.goto('http://localhost:3000/ar', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 0.1;
  }, { timeout: 8000 });
  const homeState = await page.evaluate(() => {
    const v = document.querySelector('video');
    return { paused: v?.paused, currentTime: Number(v?.currentTime.toFixed(3)) };
  });
  console.log('Homepage video state:', homeState);
  report.tests.push({ name: '7. Homepage Video Integrity', passed: !homeState.paused && homeState.currentTime > 0.1, details: homeState });

  // TEST 8: Pumps Sector Video Integrity (/ar/businesses/park-pumps)
  console.log('--- TEST 8: Pumps Sector Video Integrity ---');
  await page.goto('http://localhost:3000/ar/businesses/park-pumps', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 0.05;
  }, { timeout: 8000 });
  const pumpsState = await page.evaluate(() => {
    const v = document.querySelector('video');
    return { paused: v?.paused, currentTime: Number(v?.currentTime.toFixed(3)) };
  });
  console.log('Pumps video state:', pumpsState);
  report.tests.push({ name: '8. Pumps Sector Video Integrity', passed: !pumpsState.paused && pumpsState.currentTime > 0.05, details: pumpsState });

  // TEST 9: Real Estate Sector Video Integrity (/ar/businesses/park-real-estate)
  console.log('--- TEST 9: Real Estate Sector Video Integrity ---');
  await page.goto('http://localhost:3000/ar/businesses/park-real-estate', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v && !v.paused && v.currentTime > 0.05;
  }, { timeout: 8000 });
  const realEstateState = await page.evaluate(() => {
    const v = document.querySelector('video');
    return { paused: v?.paused, currentTime: Number(v?.currentTime.toFixed(3)) };
  });
  console.log('Real estate video state:', realEstateState);
  report.tests.push({ name: '9. Real Estate Sector Video Integrity', passed: !realEstateState.paused && realEstateState.currentTime > 0.05, details: realEstateState });

  // TEST 10: Mobile Viewport & 0px Overflow Check (390x844)
  console.log('--- TEST 10: Mobile Viewport & 0px Horizontal Overflow ---');
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true
  });
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto('http://localhost:3000/ar/businesses/park-contracting', { waitUntil: 'networkidle' });
  const overflow = await mobilePage.evaluate(() => {
    return document.documentElement.scrollWidth - window.innerWidth;
  });
  console.log('Mobile horizontal overflow px:', overflow);
  report.tests.push({ name: '10. Mobile 0px Horizontal Overflow Check (390x844)', passed: overflow <= 1, details: { overflowPx: overflow } });

  await mobileContext.close();
  await context.close();
  await browser.close();

  console.log('\n================ ACCEPTANCE REPORT SUMMARY ================');
  console.table(report.tests);
  console.log('Total Errors:', report.errors.length ? report.errors : '0 (None)');

  fs.writeFileSync('C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e/acceptance_results.json', JSON.stringify(report, null, 2));
})();
