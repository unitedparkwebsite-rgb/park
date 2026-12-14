import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ARTIFACT_DIR = "C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e";
const SCREENSHOT_DIR = path.join(ARTIFACT_DIR, "screenshots");

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function verifyPolish() {
  console.log("Starting polish verification...");
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });

  const results = {
    capabilitiesImageChecked: false,
    qualityVisualChecked: false,
    projectsShowcaseChecked: false,
    desktopArScreenshot: "",
    desktopEnScreenshot: "",
    mobileArScreenshot: "",
    overflowMobile: false,
    errors: [],
  };

  try {
    const desktopContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const pageAr = await desktopContext.newPage();
    console.log("Navigating to /ar/businesses/park-contracting...");
    await pageAr.goto("http://localhost:3000/ar/businesses/park-contracting", {
      waitUntil: "networkidle",
      timeout: 30000,
    });

    // Check MEP image
    const mepImgSrc = await pageAr.$eval(
      'img[alt="الأعمال والتركيبات الكهروميكانيكية المتطورة في المنشآت"]',
      (el) => el.getAttribute("src")
    );
    console.log("MEP image src:", mepImgSrc);
    results.capabilitiesImageChecked = !!mepImgSrc && !mepImgSrc.includes("contracting-mep.png");

    // Check Quality & Safety Typographic Matrix exists
    const matrixTitle = await pageAr.textContent("text=محددات الجودة والمطابقة الميدانية");
    console.log("Quality matrix title found:", !!matrixTitle);
    results.qualityVisualChecked = !!matrixTitle;

    // Check Projects Showcase disclaimer
    const disclaimer = await pageAr.textContent("text=إيضاح هندسي ومسؤولية مؤسسية");
    console.log("Projects disclaimer found:", !!disclaimer);
    results.projectsShowcaseChecked = !!disclaimer;

    // Capture sectional screenshots
    // 1. Capabilities section
    const capabilitiesEl = await pageAr.$('text="مجالات أعمالنا"');
    if (capabilitiesEl) {
      const section = await capabilitiesEl.evaluateHandle((el) => el.closest("section"));
      if (section && section.asElement()) {
        const shotPath = path.join(SCREENSHOT_DIR, "polished-capabilities-ar.png");
        await section.asElement().screenshot({ path: shotPath });
        console.log("Saved:", shotPath);
      }
    }

    // 2. Quality & Safety section
    const qualityEl = await pageAr.$('text="الجودة والسلامة في التنفيذ"');
    if (qualityEl) {
      const section = await qualityEl.evaluateHandle((el) => el.closest("section"));
      if (section && section.asElement()) {
        const shotPath = path.join(SCREENSHOT_DIR, "polished-quality-safety-ar.png");
        await section.asElement().screenshot({ path: shotPath });
        console.log("Saved:", shotPath);
      }
    }

    // 3. Projects Showcase section
    const projectsEl = await pageAr.$('text="أعمال كهروميكانيكية وبنية تحتية مختارة من سجل المجموعة"');
    if (projectsEl) {
      const section = await projectsEl.evaluateHandle((el) => el.closest("section"));
      if (section && section.asElement()) {
        const shotPath = path.join(SCREENSHOT_DIR, "polished-projects-showcase-ar.png");
        await section.asElement().screenshot({ path: shotPath });
        console.log("Saved:", shotPath);
      }
    }

    // Full page desktop AR
    const fullArPath = path.join(SCREENSHOT_DIR, "contracting-final-polished-ar-desktop.png");
    await pageAr.screenshot({ path: fullArPath, fullPage: true });
    results.desktopArScreenshot = fullArPath;
    console.log("Saved full desktop AR screenshot");

    // Full page desktop EN
    const pageEn = await desktopContext.newPage();
    console.log("Navigating to /en/businesses/park-contracting...");
    await pageEn.goto("http://localhost:3000/en/businesses/park-contracting", {
      waitUntil: "networkidle",
      timeout: 30000,
    });
    const fullEnPath = path.join(SCREENSHOT_DIR, "contracting-final-polished-en-desktop.png");
    await pageEn.screenshot({ path: fullEnPath, fullPage: true });
    results.desktopEnScreenshot = fullEnPath;
    console.log("Saved full desktop EN screenshot");

    // Mobile Check
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const pageMobile = await mobileContext.newPage();
    console.log("Navigating to mobile AR...");
    await pageMobile.goto("http://localhost:3000/ar/businesses/park-contracting", {
      waitUntil: "networkidle",
      timeout: 30000,
    });

    const overflow = await pageMobile.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    results.overflowMobile = overflow;
    console.log("Mobile overflow:", overflow ? "ERROR" : "CLEAN (0px)");

    const fullMobilePath = path.join(SCREENSHOT_DIR, "contracting-final-polished-ar-mobile.png");
    await pageMobile.screenshot({ path: fullMobilePath, fullPage: true });
    results.mobileArScreenshot = fullMobilePath;
    console.log("Saved mobile AR screenshot");

    console.log("Results summary:", JSON.stringify(results, null, 2));
  } catch (err) {
    console.error("Test error:", err);
    results.errors.push(String(err));
  } finally {
    await browser.close();
  }
}

verifyPolish();
