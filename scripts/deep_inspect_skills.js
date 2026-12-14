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

async function deepInspect() {
  // 1. Emil Kowalski README and animate
  const emilReadme = await fetchJson('https://api.github.com/repos/emilkowalski/skills/readme');
  if (emilReadme.data?.content) {
    const content = Buffer.from(emilReadme.data.content, 'base64').toString('utf8');
    console.log('=== emilkowalski/skills README.md ===\n', content.slice(0, 500));
  }

  const emilAnimate = await fetchJson('https://api.github.com/repos/emilkowalski/skills/contents/skills/animate');
  console.log('\n=== emilkowalski/skills/skills/animate ===');
  if (Array.isArray(emilAnimate.data)) {
    emilAnimate.data.forEach(i => console.log(`  [${i.type}] ${i.name}`));
  }

  // 2. Impeccable .agents/skills
  const impSkillsList = await fetchJson('https://api.github.com/repos/pbakaus/impeccable/contents/.agents/skills');
  console.log('\n=== pbakaus/impeccable/.agents/skills ===');
  if (Array.isArray(impSkillsList.data)) {
    impSkillsList.data.forEach(i => console.log(`  [${i.type}] ${i.name}`));
  }

  // 3. Taste skill README and files
  const tasteSkillFiles = await fetchJson('https://api.github.com/repos/leonxlnx/taste-skill/contents/skills/taste-skill');
  console.log('\n=== leonxlnx/taste-skill/skills/taste-skill ===');
  if (Array.isArray(tasteSkillFiles.data)) {
    tasteSkillFiles.data.forEach(i => console.log(`  [${i.type}] ${i.name}`));
  }

  const tasteReadme = await fetchJson('https://api.github.com/repos/leonxlnx/taste-skill/readme');
  if (tasteReadme.data?.content) {
    const content = Buffer.from(tasteReadme.data.content, 'base64').toString('utf8');
    console.log('\n=== leonxlnx/taste-skill README.md ===\n', content.slice(0, 800));
  }
}

deepInspect().catch(console.error);
