import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const media = new URL('../assets/media/', import.meta.url);
const mediaPath = (file) => fileURLToPath(new URL(file, media));
const sources = [
  ['exterior', 1536, [600, 1080]],
  ['retail', 800, [480]],
  ['residential', 800, [480]],
  ['workspace', 800, [480]]
];

await Promise.all(sources.flatMap(([key, sourceWidth, widths]) => widths.map((width) =>
  sharp(mediaPath(`${key}-${sourceWidth}.webp`))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(mediaPath(`${key}-${width}.webp`))
)));

await sharp(mediaPath('exterior-1536.webp'))
  .resize({ width: 1200, height: 630, position: 'centre' })
  .jpeg({ quality: 84 })
  .toFile(fileURLToPath(new URL('../og-share.jpg', media)));
