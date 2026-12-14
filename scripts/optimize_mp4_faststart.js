const fs = require('fs');
const path = require('path');

function makeFastStart(inputPath, outputPath) {
  const buf = fs.readFileSync(inputPath);
  console.log(`Processing ${inputPath} (Size: ${buf.length} bytes)...`);

  let offset = 0;
  const boxes = [];
  while (offset < buf.length) {
    const size = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    boxes.push({ type, size, offset });
    if (size === 0) break;
    offset += size;
  }

  const ftyp = boxes.find(b => b.type === 'ftyp');
  const moovBox = boxes.find(b => b.type === 'moov');
  const mdatBox = boxes.find(b => b.type === 'mdat');

  if (!moovBox || !mdatBox) {
    throw new Error('Missing moov or mdat box');
  }

  if (moovBox.offset < mdatBox.offset) {
    console.log('moov is already before mdat! Already faststart.');
    if (inputPath !== outputPath) {
      fs.writeFileSync(outputPath, buf);
    }
    return;
  }

  console.log(`Original: moov at ${moovBox.offset}, mdat at ${mdatBox.offset}`);

  // Extract moov data
  const moovBuffer = Buffer.from(buf.subarray(moovBox.offset, moovBox.offset + moovBox.size));
  const shiftAmount = moovBox.size;

  // Find all stco and co64 in moov and adjust offsets
  function patchOffsets(buffer) {
    let off = 8;
    while (off < buffer.length - 8) {
      const size = buffer.readUInt32BE(off);
      const type = buffer.toString('ascii', off + 4, off + 8);
      if (type === 'trak' || type === 'mdia' || type === 'minf' || type === 'stbl') {
        patchOffsets(buffer.subarray(off, off + size));
      } else if (type === 'stco') {
        const count = buffer.readUInt32BE(off + 12);
        console.log(`Patching stco: ${count} entries at relative offset ${off}`);
        for (let i = 0; i < count; i++) {
          const entryOff = off + 16 + i * 4;
          const oldVal = buffer.readUInt32BE(entryOff);
          buffer.writeUInt32BE(oldVal + shiftAmount, entryOff);
        }
      } else if (type === 'co64') {
        const count = buffer.readUInt32BE(off + 12);
        console.log(`Patching co64: ${count} entries at relative offset ${off}`);
        for (let i = 0; i < count; i++) {
          const entryOff = off + 16 + i * 8;
          const oldVal = buffer.readBigUInt64BE(entryOff);
          buffer.writeBigUInt64BE(oldVal + BigInt(shiftAmount), entryOff);
        }
      }
      if (size <= 0) break;
      off += size;
    }
  }

  patchOffsets(moovBuffer);

  // Rebuild file: ftyp + moov + all other boxes except original moov
  const outParts = [];
  outParts.push(buf.subarray(0, ftyp.size));
  outParts.push(moovBuffer);
  for (const b of boxes) {
    if (b.type !== 'ftyp' && b.type !== 'moov') {
      outParts.push(buf.subarray(b.offset, b.offset + b.size));
    }
  }

  const outBuffer = Buffer.concat(outParts);
  fs.writeFileSync(outputPath, outBuffer);
  console.log(`Wrote fast-start file to ${outputPath} (Size: ${outBuffer.length} bytes)`);
}

module.exports = { makeFastStart };

if (require.main === module) {
  ['public/media/scene-01-pumps.mp4', 'public/media/scene-02-contracting.mp4', 'public/media/scene-03-real-estate.mp4'].forEach(f => {
    const orig = f.replace('.mp4', '.orig.mp4');
    if (!fs.existsSync(orig)) {
      fs.copyFileSync(f, orig);
      console.log(`Backed up ${f} to ${orig}`);
    }
    const tempFast = f.replace('.mp4', '-faststart.mp4');
    makeFastStart(orig, tempFast);
    fs.copyFileSync(tempFast, f);
    fs.unlinkSync(tempFast);
    console.log(`Updated ${f} in place with faststart version.`);
  });
}
