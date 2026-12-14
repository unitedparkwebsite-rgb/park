import { chromium } from "playwright";
import path from "path";

const ARTIFACT_DIR = "C:/Users/HUAWEI/.gemini/antigravity/brain/7a4bfe5a-5b64-4c45-bf6b-75677f22b25e";
const SCREENSHOTS_DIR = path.join(ARTIFACT_DIR, "screenshots");

async function createComparisonImage() {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });

  const page = await browser.newPage({ viewport: { width: 1440, height: 1600 } });

  const html = `
    <!DOCTYPE html>
    <html dir="rtl">
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Segoe UI', Tahoma, sans-serif; background: #0A111C; color: #fff; padding: 24px; }
        h1 { text-align: center; font-size: 24px; margin-bottom: 20px; color: #E2E8F0; }
        .grid { display: grid; grid-template-columns: 1fr; gap: 24px; }
        .card { background: #131E2E; border: 1px solid rgba(255,255,255,0.12); padding: 12px; }
        .badge { display: inline-block; padding: 4px 12px; font-size: 12px; font-weight: bold; margin-bottom: 8px; }
        .badge-pumps { background: #0284C7; color: #fff; }
        .badge-contracting { background: #F59E0B; color: #0B1522; }
        .badge-realestate { background: #38BDF8; color: #0D1826; }
        .title { font-size: 16px; font-weight: bold; margin-bottom: 8px; }
        img { width: 100%; height: auto; display: block; border: 1px solid rgba(255,255,255,0.08); }
      </style>
    </head>
    <body>
      <h1>المقارنة البصرية الشاملة — الهويات المستقلة وتخفيف التعتيم لقطاعات بارك المتحدة</h1>
      <div class="grid">
        <div class="card">
          <div class="badge badge-pumps">قطاع المضخات · Technical / Precision Editorial</div>
          <div class="title">1. شركة بارك لحلول وأنظمة ضخ المياه (تعتيم موضعي يحمي النص ويبرز تفاصيل المضخة ثلاثية الأبعاد بالكامل مع شريط الشركاء)</div>
          <img src="file:///${SCREENSHOTS_DIR.replace(/\\/g, '/')}/redesigned-pumps-ar-desktop.png" />
        </div>
        <div class="card">
          <div class="badge badge-contracting">قطاع المقاولات · Industrial / Execution Driven</div>
          <div class="title">2. شركة بارك للمقاولات العامة والإلكتروميكانيكا (تدرج سفلي يترك الرافعات والسماء بنسبة 60% ساطعة وواضحة تماماً مع قاعدة المحاور الأربعة)</div>
          <img src="file:///${SCREENSHOTS_DIR.replace(/\\/g, '/')}/redesigned-contracting-ar-desktop.png" />
        </div>
        <div class="card">
          <div class="badge badge-realestate">القطاع العقاري · Architectural / Premium Development</div>
          <div class="title">3. شركة بارك للاستثمار والتطوير العقاري (شفافية معمارية أثيرية تبرز الأبراج الزجاجية وانعكاسات ضوء النهار مع شريط الأصول ورؤية 2030)</div>
          <img src="file:///${SCREENSHOTS_DIR.replace(/\\/g, '/')}/redesigned-real-estate-ar-desktop.png" />
        </div>
      </div>
    </body>
    </html>
  `;

  await page.setContent(html);
  await page.waitForTimeout(500);

  const outputPath = path.join(SCREENSHOTS_DIR, "three-sectors-visual-comparison.png");
  await page.screenshot({ path: outputPath, fullPage: true });
  console.log("Comparison saved at:", outputPath);

  await browser.close();
}

createComparisonImage().catch(console.error);
