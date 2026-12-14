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

async function listContents(owner, repo, path = '') {
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
  const res = await fetchJson(url);
  console.log(`\n=== Contents of ${owner}/${repo}/${path} (Status: ${res.status}) ===`);
  if (Array.isArray(res.data)) {
    res.data.forEach(item => {
      console.log(`  [${item.type}] ${item.name} (${item.path})`);
    });
    return res.data;
  } else {
    console.log('Response:', typeof res.data === 'object' ? Object.keys(res.data) : res.raw?.slice(0, 200));
    return res.data;
  }
}

(async () => {
  try {
    await listContents('emilkowalski', 'skills');
    await listContents('pbakaus', 'impeccable');
    await listContents('leonxlnx', 'taste-skill');
  } catch (err) {
    console.error('Error:', err);
  }
})();
