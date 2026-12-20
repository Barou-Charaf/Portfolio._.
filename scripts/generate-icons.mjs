// The outlined SVG is the source of truth: raster exports never depend on installed fonts.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
const source = await readFile(new URL('../src/app/icon.svg', import.meta.url));
await sharp(source)
  .resize(180, 180)
  .png()
  .toFile(new URL('../src/app/apple-icon.png', import.meta.url).pathname);
await sharp(source)
  .resize(512, 512)
  .png()
  .toFile(new URL('../public/brand-icon.png', import.meta.url).pathname);
const sizes = [16, 32, 48];
const images = await Promise.all(
  sizes.map((size) => sharp(source).resize(size, size).png().toBuffer()),
);
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((size, index) => {
  const at = 6 + index * 16;
  header[at] = size;
  header[at + 1] = size;
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(images[index].length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += images[index].length;
});
await writeFile(
  new URL('../src/app/favicon.ico', import.meta.url),
  Buffer.concat([header, ...images]),
);
