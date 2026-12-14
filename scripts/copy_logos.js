const fs = require('fs');
const path = require('path');

const clientsDir = 'c:/Users/almwf/Desktop/يونايتد بارك1/صور بدون خلفية';
const partnersDir = 'c:/Users/almwf/Desktop/يونايتد بارك1/صور شركات عالميه بدون خلفية';
const pubClientsV2 = 'public/images/clients/v2';
const pubClients   = 'public/images/clients';
const pubPartnersV2 = 'public/images/partners/v2';
const pubPartners   = 'public/images/partners';

// Map: source filename → destination filename(s)
const clientMappings = [
  // NWC - National Water Company
  { src: 'download-cutout.png',         dst: ['nwc.png'] },
  // Aramco
  { src: 'download-cutout (1).png',     dst: ['aramco.png'] },
  // Saudi Binladin Group
  { src: 'download (1)-cutout.png',     dst: ['sbg.png'] },
  // Al Fouzan
  { src: 'download (2)-cutout.png',     dst: ['al-fouzan.png'] },
  // MODON
  { src: 'images-cutout.png',           dst: ['modon.png'] },
  // El Seif
  { src: 'images-cutout (1).png',       dst: ['el-seif.png'] },
  // Nesma
  { src: 'images (1)-cutout.png',       dst: ['nesma.png'] },
  // Rabya
  { src: 'images (1)-cutout (1).png',   dst: ['rabya.png'] },
  // KAU (King Abdulaziz University)
  { src: 'images (2)-cutout.png',       dst: ['kau.png'] },
  // ACC (Al Arrab Contracting)
  { src: 'images (2)-cutout (1).png',   dst: ['acc.png'] },
  // KFU (King Faisal University)
  { src: 'images (3)-cutout.png',       dst: ['kfu.png'] },
];

const partnerMappings = [
  // Grundfos
  { src: 'download (3)-cutout.png',     dst: ['grundfos.png'] },
  // Global Water Solutions
  { src: 'images (4)-cutout.png',       dst: ['gws.png'] },
  // Bristol Fire Engineering
  { src: 'images (5)-cutout.png',       dst: ['bristol.png'] },
];

let count = 0;

// Copy clients → both /v2/ and root clients folder
for (const mapping of clientMappings) {
  const srcPath = path.join(clientsDir, mapping.src);
  if (!fs.existsSync(srcPath)) {
    console.warn('MISSING:', srcPath);
    continue;
  }
  const buf = fs.readFileSync(srcPath);
  for (const dst of mapping.dst) {
    fs.writeFileSync(path.join(pubClientsV2, dst), buf);
    fs.writeFileSync(path.join(pubClients, dst), buf);
    console.log(`✓ clients: ${dst}`);
    count++;
  }
}

// Copy partners → both /v2/ and root partners folder
for (const mapping of partnerMappings) {
  const srcPath = path.join(partnersDir, mapping.src);
  if (!fs.existsSync(srcPath)) {
    console.warn('MISSING:', srcPath);
    continue;
  }
  const buf = fs.readFileSync(srcPath);
  for (const dst of mapping.dst) {
    fs.writeFileSync(path.join(pubPartnersV2, dst), buf);
    fs.writeFileSync(path.join(pubPartners, dst), buf);
    console.log(`✓ partners: ${dst}`);
    count++;
  }
}

console.log(`\nDone. ${count} files copied.`);
