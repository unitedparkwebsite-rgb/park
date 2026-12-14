import { chromium } from "playwright";
import path from "path";

const ARTIFACT_DIR = "C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e";
const SCREENSHOTS_DIR = path.join(ARTIFACT_DIR, "screenshots");

async function captureMotionProofs() {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });

  const sectors = [
    { id: "pumps", url: "http://localhost:3000/ar/businesses/park-pumps" },
    { id: "contracting", url: "http://localhost:3000/ar/businesses/park-contracting" },
    { id: "real-estate", url: "http://localhost:3000/ar/businesses/park-real-estate" },
  ];

  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

  for (const s of sectors) {
    await page.goto(s.url, { waitUntil: "networkidle" });
    await page.waitForSelector("video");

    // Capture Frame 1 (t ~ 1s)
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${s.id}-motion-frame1.png`) });

    // Capture Frame 2 (t ~ 3s)
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${s.id}-motion-frame2.png`) });

    // Capture Frame 3 (t ~ 5s)
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${s.id}-motion-frame3.png`) });
    console.log(`Captured motion proof frames for ${s.id}`);
  }

  await browser.close();
}

captureMotionProofs().catch(console.error);
