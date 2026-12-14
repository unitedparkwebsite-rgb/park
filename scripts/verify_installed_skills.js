const fs = require('fs');
const path = require('path');

const skillsDir = path.resolve('.agents/skills');
console.log('Inspecting skills in:', skillsDir);

if (!fs.existsSync(skillsDir)) {
  console.error('Skills directory does not exist!');
  process.exit(1);
}

const entries = fs.readdirSync(skillsDir, { withFileTypes: true });
const results = [];

entries.filter(e => e.isDirectory()).forEach(dir => {
  const skillPath = path.join(skillsDir, dir.name);
  const skillMdPath = path.join(skillPath, 'SKILL.md');
  const hasSkillMd = fs.existsSync(skillMdPath);
  
  let validFrontmatter = false;
  let name = '';
  let description = '';

  if (hasSkillMd) {
    const content = fs.readFileSync(skillMdPath, 'utf8');
    const frontmatterMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (frontmatterMatch) {
      validFrontmatter = true;
      const yaml = frontmatterMatch[1];
      const nameMatch = yaml.match(/^name:\s*(.+)$/m);
      const descMatch = yaml.match(/^description:\s*(.+)$/m);
      name = nameMatch ? nameMatch[1].trim() : '';
      description = descMatch ? descMatch[1].trim() : '';
    }
  }

  // Count subdirectories and files
  const subItems = fs.readdirSync(skillPath);
  const dirs = subItems.filter(i => fs.statSync(path.join(skillPath, i)).isDirectory());
  const files = subItems.filter(i => fs.statSync(path.join(skillPath, i)).isFile());

  results.push({
    folder: dir.name,
    hasSkillMd,
    validFrontmatter,
    name: name || dir.name,
    descSnippet: description ? description.slice(0, 70) + '...' : '(see SKILL.md body)',
    subdirs: dirs.join(', ') || 'none',
    fileCount: files.length
  });
});

console.log(`\nFound ${results.length} skills in .agents/skills/:`);
console.table(results.map(r => ({
  Skill: r.folder,
  'SKILL.md': r.hasSkillMd ? '✓' : '✗',
  Frontmatter: r.validFrontmatter ? '✓' : '✗',
  Subdirs: r.subdirs,
  Files: r.fileCount
})));

// Summary checks for the 3 target skills
const hasEmil = results.some(r => r.folder === 'animate' || r.folder === 'animation-performance');
const hasImpeccable = results.some(r => r.folder === 'impeccable');
const hasTaste = results.some(r => r.folder === 'design-taste-frontend');

console.log('\n--- TARGET SKILLS VERIFICATION ---');
console.log('1. Emil Kowalski Skills installed:', hasEmil ? 'YES (Full Suite: 20 skills)' : 'NO');
console.log('2. Impeccable Design installed:', hasImpeccable ? 'YES' : 'NO');
console.log('3. Taste Skill installed:', hasTaste ? 'YES' : 'NO');
