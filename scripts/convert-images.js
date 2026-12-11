const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

// Config: source images in public root to convert
const PUBLIC_DIR = path.join(__dirname, "..", "public");
const OUT_DIR = path.join(PUBLIC_DIR, "optimized");
const IMAGES = [
  "SL-072622-51930-14.jpg", // hero background
  "og-image.jpg",
];

async function ensureOutDir() {
  try {
    await fs.promises.mkdir(OUT_DIR, { recursive: true });
  } catch (e) {
    // ignore
  }
}

async function convertImage(filename) {
  const src = path.join(PUBLIC_DIR, filename);
  const name = path.parse(filename).name;
  const webpOut = path.join(OUT_DIR, `${name}.webp`);
  const avifOut = path.join(OUT_DIR, `${name}.avif`);

  if (!fs.existsSync(src)) {
    console.warn(`Skipping ${filename} — not found in public/`);
    return;
  }

  try {
    await sharp(src)
      .resize({ width: 2000 })
      .webp({ quality: 80 })
      .toFile(webpOut);
    console.log(`Created ${path.relative(process.cwd(), webpOut)}`);
  } catch (e) {
    console.error("webp conversion failed for", filename, e.message);
  }

  try {
    await sharp(src)
      .resize({ width: 2000 })
      .avif({ quality: 50 })
      .toFile(avifOut);
    console.log(`Created ${path.relative(process.cwd(), avifOut)}`);
  } catch (e) {
    console.error("avif conversion failed for", filename, e.message);
  }
}

async function run() {
  await ensureOutDir();
  for (const img of IMAGES) {
    await convertImage(img);
  }
  console.log(
    "Done. Place the generated files from public/optimized into your markup or let Next.js optimize served images.",
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
