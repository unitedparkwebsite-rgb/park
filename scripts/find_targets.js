const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  const targets = ["شريك أنظمة التحكم", "شريك خزانات الضغط", "شريك استراتيجي معتمد"];
  const urls = [
    "http://localhost:3000/ar",
    "http://localhost:3000/ar/partners",
    "http://localhost:3000/ar/businesses/park-pumps",
    "http://localhost:3000/ar/businesses/park-contracting",
    "http://localhost:3000/ar/businesses/park-real-estate"
  ];
  for (const url of urls) {
    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 10000 });
      const content = await page.content();
      for (const t of targets) {
        if (content.includes(t)) {
          console.log(`Found "${t}" on ${url}`);
        }
      }
    } catch (e) {
      console.log(`Failed loading ${url}: ${e.message}`);
    }
  }
  await browser.close();
  console.log("Scan complete.");
})();
