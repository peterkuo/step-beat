// Custom tactile 4x4 drum-grid icon artwork for Step Beat.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function inRoundedRect(x, y, rx, ry, rw, rh, rad) {
  const cx = Math.max(rx + rad, Math.min(rx + rw - rad, x));
  const cy = Math.max(ry + rad, Math.min(ry + rh - rad, y));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= rad * rad;
}

const activePads = new Set([
  '0,0', '2,0', '1,1', '3,1',
  '0,2', '1,2', '3,2', '0,3', '2,3'
]);

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x252725;       // Warm charcoal studio chassis
  const padOff = 0x434641;   // Unlit rubber pad
  const padOn = 0xc9492c;    // Vermilion lit step pad
  const padCream = 0xf4f1ea; // Warm cream accent beat pad

  const margin = n * 0.14;
  const gap = n * 0.045;
  const cell = (n - margin * 2 - gap * 3) / 4;
  const rad = cell * 0.22;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let color = bg;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          const rx = margin + col * (cell + gap);
          const ry = margin + row * (cell + gap);
          if (inRoundedRect(x + 0.5, y + 0.5, rx, ry, cell, cell, rad)) {
            const key = col + ',' + row;
            if (activePads.has(key)) {
              color = row === 3 || (row === 1 && col === 3) ? padCream : padOn;
            } else {
              color = padOff;
            }
          }
        }
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
