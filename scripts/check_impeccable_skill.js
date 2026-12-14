const https = require('https');

async function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Antigravity-Agent' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    }).on('error', reject);
  });
}

(async () => {
  const imp = await fetchJson('https://api.github.com/repos/pbakaus/impeccable/contents/.agents/skills/impeccable');
  console.log('\n=== pbakaus/impeccable/.agents/skills/impeccable ===');
  if (Array.isArray(imp.data)) {
    imp.data.forEach(i => console.log(`  [${i.type}] ${i.name}`));
  }
})();
