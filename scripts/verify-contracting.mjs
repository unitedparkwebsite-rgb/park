import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ARTIFACT_DIR = "C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e";
const SCREENSHOT_DIR = path.join(ARTIFACT_DIR, "screenshots");

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function verify() {
  console.log("Starting verification...");
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });

  const results = {
    contractingArDesktop: false,
    contractingEnDesktop: false,
    contractingArMobile: false,
    overflowArMobile: false,
    partnersPageClean: false,
    sectionsFound: [],
    errors: [],
  };

  try {
    // 1. Desktop Contracting AR
    const desktopContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const pageAr = await desktopContext.newPage();
    console.log("Navigating to /ar/businesses/park-contracting...");
    await pageAr.goto("http://localhost:3000/ar/businesses/park-contracting", {
      waitUntil: "networkidle",
      timeout: 30000,
    });

    // Check headings
    const headings = await pageAr.$$eval("h2", (els) => els.map((e) => e.textContent?.trim()));
    console.log("AR Headings found:", headings);
    results.sectionsFound = headings;

    // Screenshot desktop AR
    const pathArDesktop = path.join(SCREENSHOT_DIR, "contracting-expanded-ar-desktop.png");
    await pageAr.screenshot({ path: pathArDesktop, fullPage: true });
    console.log("Saved screenshot:", pathArDesktop);
    results.contractingArDesktop = true;

    // 2. Desktop Contracting EN
    const pageEn = await desktopContext.newPage();
    console.log("Navigating to /en/businesses/park-contracting...");
    await pageEn.goto("http://localhost:3000/en/businesses/park-contracting", {
      waitUntil: "networkidle",
      timeout: 30000,
    });
    const pathEnDesktop = path.join(SCREENSHOT_DIR, "contracting-expanded-en-desktop.png");
    await pageEn.screenshot({ path: pathEnDesktop, fullPage: true });
    console.log("Saved screenshot:", pathEnDesktop);
    results.contractingEnDesktop = true;

    // 3. Mobile Contracting AR (390px)
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const pageMobile = await mobileContext.newPage();
    console.log("Navigating to /ar/businesses/park-contracting on mobile...");
    await pageMobile.goto("http://localhost:3000/ar/businesses/park-contracting", {
      waitUntil: "networkidle",
      timeout: 30000,
    });

    // Check horizontal overflow
    const overflow = await pageMobile.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    results.overflowArMobile = overflow;
    console.log("Mobile horizontal overflow:", overflow ? "YES (ERROR)" : "NO (CLEAN)");

    const pathArMobile = path.join(SCREENSHOT_DIR, "contracting-expanded-ar-mobile.png");
    await pageMobile.screenshot({ path: pathArMobile, fullPage: true });
    console.log("Saved screenshot:", pathArMobile);
    results.contractingArMobile = true;

    // 4. Verify Partners Page clean
    const pagePartners = await desktopContext.newPage();
    console.log("Navigating to /ar/partners to verify company titles...");
    await pagePartners.goto("http://localhost:3000/ar/partners", {
      waitUntil: "networkidle",
      timeout: 30000,
    });

    const bodyText = await pagePartners.textContent("body");
    const hasUnwantedLabels =
      bodyText.includes("شريك أنظمة التحكم والأتمتة الكهربائية") ||
      bodyText.includes("شريك خزانات الضغط وتخزين المياه") ||
      bodyText.includes("شريك استراتيجي معتمد");

    results.partnersPageClean = !hasUnwantedLabels;
    console.log("Partners page labels clean:", !hasUnwantedLabels);

    const pathPartners = path.join(SCREENSHOT_DIR, "partners-verified-clean.png");
    await pagePartners.screenshot({ path: pathPartners, fullPage: false });
    console.log("Saved screenshot:", pathPartners);

    console.log("Verification finished successfully!");
    console.log(JSON.stringify(results, null, 2));
  } catch (err) {
    console.error("Verification failed:", err);
    results.errors.push(String(err));
  } finally {
    await browser.close();
  }
}

verify();
