const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { PNG } = require('pngjs');

const outputDir = 'C:/Users/almwf/.gemini/antigravity/brain/03472d41-15ba-40ea-a614-efc0f2ecb6ae/visual_polish_evidence';

// Crop the full page image to show the clients section
// Based on the full page screenshot the page height is ~8485px
// The clients section appears to be around 65-75% down the page
// Let's crop at different Y positions

const srcFile = path.join(outputDir, '43-fullpage-ar.png');
const data = fs.readFileSync(srcFile);

// Parse PNG manually to get dimensions
// PNG signature is 8 bytes, then IHDR chunk: 4 len + 4 "IHDR" + 4 width + 4 height
const width = data.readUInt32BE(16);
const height = data.readUInt32BE(20);
console.log(`Full page image: ${width}x${height}px`);

// The clients section appears at ~67-80% of page (based on visual)
// Scale factor: image height / actual page height
const pageH = 8485;
const scale = height / pageH;
console.log(`Scale: ${scale.toFixed(4)}`);

// Clients section appears at roughly y=5700-6700 in page coords
const clientsY = Math.round(5700 * scale);
const clientsH = Math.round(1200 * scale);
// Partners at y=6700-7400
const partnersY = Math.round(6700 * scale);
const partnersH = Math.round(900 * scale);

console.log(`Clients crop: y=${clientsY}, h=${clientsH}`);
console.log(`Partners crop: y=${partnersY}, h=${partnersH}`);

// Use Jimp or sharp if available, otherwise just report the coords
try {
  const sharp = require('sharp');
  sharp(srcFile)
    .extract({ left: 0, top: clientsY, width: width, height: Math.min(clientsH, height - clientsY) })
    .toFile(path.join(outputDir, '43-clients-logos-new.png'), (err) => {
      if (err) console.error('Sharp error:', err.message);
      else console.log('✓ Clients crop saved');
    });
  sharp(srcFile)
    .extract({ left: 0, top: partnersY, width: width, height: Math.min(partnersH, height - partnersY) })
    .toFile(path.join(outputDir, '44-partners-logos-new.png'), (err) => {
      if (err) console.error('Sharp error:', err.message);
      else console.log('✓ Partners crop saved');
    });
} catch(e) {
  console.log('Sharp not available:', e.message);
  // Try jimp
  try {
    const Jimp = require('jimp');
    Jimp.read(srcFile).then(img => {
      img.crop(0, clientsY, width, Math.min(clientsH, height - clientsY))
         .write(path.join(outputDir, '43-clients-logos-new.png'));
      console.log('✓ Clients crop saved (jimp)');
    });
  } catch(e2) {
    console.log('Jimp not available either:', e2.message);
    console.log('Please use the full page screenshot at 43-fullpage-ar.png');
  }
}
