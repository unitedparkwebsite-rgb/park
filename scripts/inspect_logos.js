const fs = require('fs');
const path = require('path');

const srcDir = 'c:/Users/almwf/Desktop/يونايتد بارك1/صور بدون خلفية';
const partnersDir = 'c:/Users/almwf/Desktop/يونايتد بارك1/صور شركات عالميه بدون خلفية';
const files = fs.readdirSync(srcDir);
const partnerFiles = fs.readdirSync(partnersDir);

let html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Logos Preview</title><style>
body { background: #1a1a2e; color: #fff; font-family: sans-serif; padding: 20px; }
h1 { color: #00bcd4; }
.grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 40px; }
.card { background: #16213e; border: 1px solid #0f3460; padding: 15px; border-radius: 8px; text-align: center; }
.img-container { background: #ffffff; padding: 15px; border-radius: 6px; margin: 10px 0; display: flex; align-items: center; justify-content: center; height: 140px; }
.dark-container { background: #0f2036; padding: 15px; border-radius: 6px; margin: 10px 0; display: flex; align-items: center; justify-content: center; height: 140px; }
img { max-width: 100%; max-height: 120px; object-fit: contain; }
</style></head><body>
<h1>12 Client Logos (صور بدون خلفية)</h1>
<div class="grid">
`;

files.forEach(f => {
  const buf = fs.readFileSync(path.join(srcDir, f));
  const b64 = buf.toString('base64');
  html += `
  <div class="card">
    <h4>${f}</h4>
    <p>On White:</p>
    <div class="img-container"><img src="data:image/png;base64,${b64}" /></div>
    <p>On Brand Navy (#0F2036):</p>
    <div class="dark-container"><img src="data:image/png;base64,${b64}" /></div>
  </div>`;
});

html += `</div><h1>3 International Partners (صور شركات عالميه بدون خلفية)</h1><div class="grid">`;

partnerFiles.forEach(f => {
  const buf = fs.readFileSync(path.join(partnersDir, f));
  const b64 = buf.toString('base64');
  html += `
  <div class="card">
    <h4>${f}</h4>
    <p>On White:</p>
    <div class="img-container"><img src="data:image/png;base64,${b64}" /></div>
    <p>On Brand Navy (#0F2036):</p>
    <div class="dark-container"><img src="data:image/png;base64,${b64}" /></div>
  </div>`;
});

html += `</div></body></html>`;

fs.writeFileSync('public/test_logos.html', html);
console.log('Saved public/test_logos.html successfully');
