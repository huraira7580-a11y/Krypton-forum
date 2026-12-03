import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const inputPath = path.join(rootDir, "public", "logo.png");
const outputPath = path.join(rootDir, "public", "logo-transparent.png");
const iconPath = path.join(rootDir, "src", "app", "icon.png");

async function main() {
  // First upscale 4x cleanly before alpha keying so edges are razor-smooth and anti-aliased
  const upscaled = sharp(inputPath)
    .ensureAlpha()
    .resize(256, 256, { kernel: sharp.kernel.mitchell });

  const { data, info } = await upscaled.raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  // Sample average dark background color from corners
  const corners = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
    [6, 6],
    [width - 7, 6],
    [6, height - 7],
    [width - 7, height - 7],
  ];
  let bgR = 0, bgG = 0, bgB = 0;
  for (const [cx, cy] of corners) {
    const idx = (cy * width + cx) * 4;
    bgR += data[idx];
    bgG += data[idx + 1];
    bgB += data[idx + 2];
  }
  bgR = Math.round(bgR / corners.length);
  bgG = Math.round(bgG / corners.length);
  bgB = Math.round(bgB / corners.length);

  const out = Buffer.alloc(data.length);
  const lowThresh = 20;
  const highThresh = 86;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const origA = data[i + 3];

    const dr = Math.max(0, r - bgR);
    const dg = Math.max(0, g - bgG);
    const db = Math.max(0, b - bgB);
    const maxDelta = Math.max(dr, dg, db);
    const euclid = Math.sqrt(dr * dr + dg * dg + db * db);
    const signal = Math.max(maxDelta, euclid * 0.72);

    let alphaFactor = 1;
    if (signal <= lowThresh) {
      alphaFactor = 0;
    } else if (signal < highThresh) {
      const t = (signal - lowThresh) / (highThresh - lowThresh);
      alphaFactor = t * t * (3 - 2 * t);
    }

    const newA = Math.round((origA / 255) * alphaFactor * 255);
    if (newA === 0) {
      out[i] = 0;
      out[i + 1] = 0;
      out[i + 2] = 0;
      out[i + 3] = 0;
    } else {
      const aNorm = newA / 255;
      out[i] = Math.min(255, Math.max(0, Math.round((r - bgR * (1 - aNorm)) / Math.max(0.28, aNorm))));
      out[i + 1] = Math.min(255, Math.max(0, Math.round((g - bgG * (1 - aNorm)) / Math.max(0.28, aNorm))));
      out[i + 2] = Math.min(255, Math.max(0, Math.round((b - bgB * (1 - aNorm)) / Math.max(0.28, aNorm))));
      out[i + 3] = newA;
    }
  }

  // Smoothly finalize to crisp 512x512 RGBA PNG
  await sharp(out, { raw: { width, height, channels } })
    .trim({ threshold: 2 })
    .extend({
      top: 16,
      bottom: 16,
      left: 16,
      right: 16,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .resize(512, 512, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: sharp.kernel.lanczos3,
    })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);

  await sharp(outputPath)
    .resize(128, 128)
    .png({ compressionLevel: 9 })
    .toFile(iconPath);

  console.log(`Updated ultra-smooth ${outputPath} & ${iconPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
