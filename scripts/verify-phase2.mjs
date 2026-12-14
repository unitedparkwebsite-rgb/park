import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ARTIFACT_DIR = "C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e";
const SCREENSHOTS_DIR = path.join(ARTIFACT_DIR, "screenshots");

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function runVerification() {
  console.log("=== Starting Phase 2 Dedicated Cinematic Hero Verification ===");

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });

  const routes = [
    {
      name: "pumps-ar",
      url: "http://localhost:3000/ar/businesses/park-pumps",
      expectedVideo: "/media/scene-01-pumps.mp4",
      expectedTitle: "شركة بارك لحلول وأنظمة ضخ المياه",
    },
    {
      name: "pumps-en",
      url: "http://localhost:3000/en/businesses/park-pumps",
      expectedVideo: "/media/scene-01-pumps.mp4",
      expectedTitle: "Park Water Pumping Solutions & Systems Company",
    },
    {
      name: "contracting-ar",
      url: "http://localhost:3000/ar/businesses/park-contracting",
      expectedVideo: "/media/scene-02-contracting.mp4",
      expectedTitle: "شركة بارك للمقاولات العامة والإلكتروميكانيكا",
    },
    {
      name: "contracting-en",
      url: "http://localhost:3000/en/businesses/park-contracting",
      expectedVideo: "/media/scene-02-contracting.mp4",
      expectedTitle: "Park General Contracting & Electromechanical Company",
    },
    {
      name: "real-estate-ar",
      url: "http://localhost:3000/ar/businesses/park-real-estate",
      expectedVideo: "/media/scene-03-real-estate.mp4",
      expectedTitle: "شركة بارك للاستثمار والتطوير العقاري",
    },
    {
      name: "real-estate-en",
      url: "http://localhost:3000/en/businesses/park-real-estate",
      expectedVideo: "/media/scene-03-real-estate.mp4",
      expectedTitle: "Park Real Estate Investment & Development Company",
    },
  ];

  // 1. Desktop Verification (1440x900)
  console.log("\n--- Testing Desktop View (1440x900) ---");
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });

  for (const r of routes) {
    const page = await desktopContext.newPage();
    const consoleErrors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    const response = await page.goto(r.url, { waitUntil: "networkidle" });
    const status = response ? response.status() : "none";
    console.log(`[${r.name}] Status: ${status}`);

    // Wait for video to attach
    await page.waitForSelector("video", { timeout: 10000 });

    const videoSrc = await page.evaluate(() => {
      const v = document.querySelector("video source");
      return v ? v.getAttribute("src") : null;
    });

    const h1Text = await page.evaluate(() => {
      const h1 = document.querySelector("h1");
      return h1 ? h1.innerText.trim() : "";
    });

    const videoState = await page.evaluate(() => {
      const v = document.querySelector("video");
      return v
        ? {
            paused: v.paused,
            readyState: v.readyState,
            currentTime: v.currentTime,
            muted: v.muted,
            loop: v.loop,
          }
        : null;
    });

    console.log(`  - Video Source: ${videoSrc} (Match: ${videoSrc === r.expectedVideo})`);
    console.log(`  - H1 Title: "${h1Text.slice(0, 40)}..." (Match: ${h1Text.includes(r.expectedTitle)})`);
    console.log(`  - Video State:`, JSON.stringify(videoState));
    if (consoleErrors.length > 0) {
      console.log(`  - Console Errors:`, consoleErrors);
    }

    // Wait 1.5s to let animation settle and take hero screenshot
    await page.waitForTimeout(1500);
    const screenshotPath = path.join(SCREENSHOTS_DIR, `${r.name}-desktop.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`  - Screenshot saved: ${screenshotPath}`);

    await page.close();
  }
  await desktopContext.close();

  // 2. Mobile Verification (iPhone 14 - 390x844)
  console.log("\n--- Testing Mobile View (390x844) ---");
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  const mobileRoutes = [
    routes[0], // pumps-ar
    routes[2], // contracting-ar
    routes[4], // real-estate-ar
  ];

  for (const r of mobileRoutes) {
    const page = await mobileContext.newPage();
    await page.goto(r.url, { waitUntil: "networkidle" });
    await page.waitForSelector("video", { timeout: 10000 });

    // Check for horizontal overflow
    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`[${r.name}-mobile] Horizontal Overflow: ${hasOverflow ? "YES (FAIL)" : "NO (PASS)"}`);

    await page.waitForTimeout(1000);
    const screenshotPath = path.join(SCREENSHOTS_DIR, `${r.name}-mobile.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`  - Screenshot saved: ${screenshotPath}`);

    await page.close();
  }
  await mobileContext.close();

  // 3. Homepage Sectors Section Hover Preview Verification
  console.log("\n--- Testing Homepage Sectors Preview ---");
  const homeContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const homePage = await homeContext.newPage();
  await homePage.goto("http://localhost:3000/ar", { waitUntil: "networkidle" });

  // Scroll to sectors section
  const sectorsSection = await homePage.waitForSelector("text=القطاعات الثلاثة لمجموعة بارك المتحدة");
  await sectorsSection.scrollIntoViewIfNeeded();
  await homePage.waitForTimeout(1000);

  // Take screenshot of sectors section
  const homeSectionScreenshot = path.join(SCREENSHOTS_DIR, `homepage-sectors-section.png`);
  await homePage.screenshot({ path: homeSectionScreenshot, fullPage: false });
  console.log(`  - Homepage sectors screenshot: ${homeSectionScreenshot}`);

  await homePage.close();
  await homeContext.close();

  await browser.close();
  console.log("\n=== Verification Completed Successfully ===");
}

runVerification().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
