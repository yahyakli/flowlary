const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(name, data) {
  const type = Buffer.from(name);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([type, data])));
  return Buffer.concat([length, type, data, checksum]);
}
function render(size, transparent) {
  const rows = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const mark = (u >= .32 && u < .41 && v >= .27 && v < .73)
        || (u >= .41 && u < .69 && v >= .27 && v < .36)
        || (u >= .41 && u < .61 && v >= .45 && v < .54);
      const color = mark ? [199, 228, 136, 255] : transparent ? [0, 0, 0, 0] : [23, 70, 50, 255];
      const offset = y * (size * 4 + 1) + 1 + x * 4;
      for (let c = 0; c < 4; c++) rows[offset + c] = color[c];
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}
const dir = path.join(__dirname, '..', 'assets', 'images');
fs.writeFileSync(path.join(dir, 'icon.png'), render(1024, false));
fs.writeFileSync(path.join(dir, 'android-icon-foreground.png'), render(1024, true));
fs.writeFileSync(path.join(dir, 'splash-icon.png'), render(256, true));
fs.writeFileSync(path.join(dir, 'favicon.png'), render(64, false));
