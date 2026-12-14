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

async function inspectPaths() {
  // 1. Emil Kowalski
  const emilSkills = await fetchJson('https://api.github.com/repos/emilkowalski/skills/contents/skills');
  console.log('\n--- emilkowalski/skills/skills ---');
  if (Array.isArray(emilSkills.data)) {
    emilSkills.data.forEach(item => console.log(`  [${item.type}] ${item.name} (${item.path})`));
  }

  // 2. Impeccable
  const impAgents = await fetchJson('https://api.github.com/repos/pbakaus/impeccable/contents/.agents');
  console.log('\n--- pbakaus/impeccable/.agents ---');
  if (Array.isArray(impAgents.data)) {
    impAgents.data.forEach(item => console.log(`  [${item.type}] ${item.name} (${item.path})`));
  }

  const impSkill = await fetchJson('https://api.github.com/repos/pbakaus/impeccable/contents/skill');
  console.log('\n--- pbakaus/impeccable/skill ---');
  if (Array.isArray(impSkill.data)) {
    impSkill.data.forEach(item => console.log(`  [${item.type}] ${item.name} (${item.path})`));
  }

  // 3. Taste Skill
  const tasteSkills = await fetchJson('https://api.github.com/repos/leonxlnx/taste-skill/contents/skills');
  console.log('\n--- leonxlnx/taste-skill/skills ---');
  if (Array.isArray(tasteSkills.data)) {
    tasteSkills.data.forEach(item => console.log(`  [${item.type}] ${item.name} (${item.path})`));
  }

  const tasteAgents = await fetchJson('https://api.github.com/repos/leonxlnx/taste-skill/contents/.agents');
  console.log('\n--- leonxlnx/taste-skill/.agents ---');
  if (Array.isArray(tasteAgents.data)) {
    tasteAgents.data.forEach(item => console.log(`  [${item.type}] ${item.name} (${item.path})`));
  }
}

inspectPaths().catch(console.error);
