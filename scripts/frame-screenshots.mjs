import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.join(process.cwd(), "public", "images", "projects");
const WIDTH = 2540;
const HEIGHT = 1520;
const PADDING = 120;
const RADIUS = 20;
const SHADOW_BLUR = 40;
const BACKGROUND = { r: 9, g: 11, b: 15, alpha: 1 };
const SCREENSHOT = /^\d{2}-.+\.webp$/;

const roundedMask = (width, height) =>
  Buffer.from(
    `<svg width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="${RADIUS}" ry="${RADIUS}"/></svg>`,
  );

const outline = (width, height) =>
  Buffer.from(
    `<svg width="${width}" height="${height}"><rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${RADIUS}" ry="${RADIUS}" fill="none" stroke="white" stroke-opacity="0.1"/></svg>`,
  );

const shadow = (width, height) =>
  sharp({
    create: { width: width + SHADOW_BLUR * 4, height: height + SHADOW_BLUR * 4, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      {
        input: Buffer.from(
          `<svg width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="${RADIUS}" fill="black" fill-opacity="0.55"/></svg>`,
        ),
        left: SHADOW_BLUR * 2,
        top: SHADOW_BLUR * 2 + SHADOW_BLUR / 2,
      },
    ])
    .blur(SHADOW_BLUR / 2)
    .png()
    .toBuffer();

async function frame(file) {
  const source = sharp(await readFile(file));
  const { width, height } = await source.metadata();
  if (width === WIDTH && height === HEIGHT) return false;
  const scale = Math.min((WIDTH - PADDING * 2) / width, (HEIGHT - PADDING * 2) / height);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const shot = await source
    .resize(w, h, { kernel: "lanczos3" })
    .composite([
      { input: roundedMask(w, h), blend: "dest-in" },
      { input: outline(w, h) },
    ])
    .png()
    .toBuffer();
  const left = Math.round((WIDTH - w) / 2);
  const top = Math.round((HEIGHT - h) / 2);
  const output = await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 4, background: BACKGROUND } })
    .composite([
      { input: await shadow(w, h), left: left - SHADOW_BLUR * 2, top: top - SHADOW_BLUR * 2 },
      { input: shot, left, top },
    ])
    .webp({ quality: 90 })
    .toBuffer();
  await writeFile(file, output);
  return true;
}

const projects = await readdir(ROOT, { withFileTypes: true });
for (const project of projects.filter((entry) => entry.isDirectory())) {
  const dir = path.join(ROOT, project.name);
  for (const name of (await readdir(dir)).filter((entry) => SCREENSHOT.test(entry))) {
    if (await frame(path.join(dir, name))) console.log(`framed ${project.name}/${name}`);
  }
}
