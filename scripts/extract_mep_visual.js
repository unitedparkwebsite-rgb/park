const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1920, height: 1200 });

  const pdfBase64 = fs.readFileSync('references.pdf').toString('base64');
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
    </head>
    <body style="margin:0; background:#000;">
      <canvas id="pdf-canvas"></canvas>
      <script>
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        const raw = atob('${pdfBase64}');
        const uint8Array = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) {
          uint8Array[i] = raw.charCodeAt(i);
        }

        pdfjsLib.getDocument({ data: uint8Array }).promise.then(async (pdf) => {
          const p = await pdf.getPage(3);
          const viewport = p.getViewport({ scale: 2.0 });
          const canvas = document.getElementById('pdf-canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext('2d');
          await p.render({ canvasContext: ctx, viewport: viewport }).promise;
          window.pdfRendered = true;
        }).catch(err => {
          console.error(err);
          window.pdfError = err.message;
        });
      </script>
    </body>
    </html>
  `;

  fs.writeFileSync('render-p3.html', htmlContent);
  await page.goto('file:///' + path.resolve('render-p3.html').replace(/\\/g, '/'));
  await page.waitForFunction(() => window.pdfRendered === true || window.pdfError, { timeout: 30000 });

  const isError = await page.evaluate(() => window.pdfError);
  if (isError) {
    console.error('PDF error:', isError);
    await browser.close();
    return;
  }

  const canvas = await page.$('#pdf-canvas');
  const boundingBox = await canvas.boundingBox();
  console.log('Canvas boundingBox:', boundingBox);
  
  // Crop the electromechanical pump equipment on page 3 (bottom right)
  const clip = {
    x: boundingBox.x + boundingBox.width * 0.48,
    y: boundingBox.y + boundingBox.height * 0.58,
    width: boundingBox.width * 0.50,
    height: boundingBox.height * 0.38
  };
  await page.screenshot({
    path: 'public/images/contracting/contracting-mep-plant.jpg',
    clip: clip
  });
  console.log('Saved public/images/contracting/contracting-mep-plant.jpg');

  await browser.close();
})();
