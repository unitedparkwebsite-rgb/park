import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ARTIFACT_DIR = "C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e";
const SCREENSHOTS_DIR = path.join(ARTIFACT_DIR, "screenshots");

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function runRedesignVerification() {
  console.log("=== Verifying Sector Creative Redesign (Distinct Layouts & Lightened Overlays) ===");

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });

  const routes = [
    {
      id: "pumps",
      name: "pumps-ar",
      url: "http://localhost:3000/ar/businesses/park-pumps",
      expectedVideo: "/media/scene-01-pumps.mp4",
      expectedTitle: "شركة بارك لحلول وأنظمة ضخ المياه",
      layoutType: "Technical / Precision Engineering",
    },
    {
      id: "pumps",
      name: "pumps-en",
      url: "http://localhost:3000/en/businesses/park-pumps",
      expectedVideo: "/media/scene-01-pumps.mp4",
      expectedTitle: "Park Water Pumping Solutions & Systems Company",
      layoutType: "Technical / Precision Engineering",
    },
    {
      id: "contracting",
      name: "contracting-ar",
      url: "http://localhost:3000/ar/businesses/park-contracting",
      expectedVideo: "/media/scene-02-contracting.mp4",
      expectedTitle: "شركة بارك للمقاولات العامة والإلكتروميكانيكا",
      layoutType: "Industrial / Execution Driven",
    },
    {
      id: "contracting",
      name: "contracting-en",
      url: "http://localhost:3000/en/businesses/park-contracting",
      expectedVideo: "/media/scene-02-contracting.mp4",
      expectedTitle: "Park General Contracting & Electromechanical Company",
      layoutType: "Industrial / Execution Driven",
    },
    {
      id: "real-estate",
      name: "real-estate-ar",
      url: "http://localhost:3000/ar/businesses/park-real-estate",
      expectedVideo: "/media/scene-03-real-estate.mp4",
      expectedTitle: "شركة بارك للاستثمار والتطوير العقاري",
      layoutType: "Architectural / Premium Development",
    },
    {
      id: "real-estate",
      name: "real-estate-en",
      url: "http://localhost:3000/en/businesses/park-real-estate",
      expectedVideo: "/media/scene-03-real-estate.mp4",
      expectedTitle: "Park Real Estate Investment & Development Company",
      layoutType: "Architectural / Premium Development",
    },
  ];

  // 1. Desktop Tests (1440x900)
  console.log("\n--- Capturing Redesigned Desktop Heroes ---");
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
    console.log(`[${r.name}] (${r.layoutType}) HTTP: ${response ? response.status() : "none"}`);

    await page.waitForSelector("video", { timeout: 10000 });

    const videoInfo = await page.evaluate(() => {
      const v = document.querySelector("video");
      const src = document.querySelector("video source");
      return {
        src: src ? src.getAttribute("src") : null,
        paused: v ? v.paused : true,
        readyState: v ? v.readyState : 0,
        currentTime: v ? v.currentTime : 0,
      };
    });

    const h1 = await page.evaluate(() => {
      const el = document.querySelector("h1");
      return el ? el.innerText.trim() : "";
    });

    console.log(`  - Video playing: ${!videoInfo.paused} (${videoInfo.src})`);
    console.log(`  - Title verified: "${h1.slice(0, 35)}..." (Match: ${h1.includes(r.expectedTitle)})`);

    await page.waitForTimeout(1000);
    const screenshotPath = path.join(SCREENSHOTS_DIR, `redesigned-${r.name}-desktop.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`  - Screenshot saved: ${screenshotPath}`);

    await page.close();
  }
  await desktopContext.close();

  // 2. Mobile Tests (390x844)
  console.log("\n--- Testing Mobile Viewports (390x844) ---");
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  const mobileTargets = [routes[0], routes[2], routes[4]];
  for (const r of mobileTargets) {
    const page = await mobileContext.newPage();
    await page.goto(r.url, { waitUntil: "networkidle" });
    await page.waitForSelector("video", { timeout: 10000 });

    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`[${r.name}-mobile] Horizontal Overflow: ${hasOverflow ? "FAIL" : "PASS"}`);

    await page.waitForTimeout(1000);
    const screenshotPath = path.join(SCREENSHOTS_DIR, `redesigned-${r.name}-mobile.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });

    await page.close();
  }
  await mobileContext.close();

  await browser.close();
  console.log("\n=== Redesign Verification Complete ===");
}

runRedesignVerification().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
