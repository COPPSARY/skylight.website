// Puts several pictures from .shots on one sheet: node scripts/sheet.mjs out.png 3 a.png b.png ...
import sharp from 'sharp';
const [out, columns, ...files] = process.argv.slice(2);
const tall = files[0].includes('-390-');
const [w, h] = tall ? [390, 844] : [960, 600];
const n = Number(columns);
await sharp({ create: { width: (w + 10) * n, height: (h + 10) * Math.ceil(files.length / n), channels: 3, background: '#888' } })
  .composite(await Promise.all(files.map(async (f, i) => ({ input: await sharp(`.shots/${f}`).resize(w, h).toBuffer(), left: (i % n) * (w + 10), top: Math.floor(i / n) * (h + 10) }))))
  .png().toFile(`.shots/${out}`);
