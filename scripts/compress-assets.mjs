// Comprime in-place le immagini sorgente in src/assets (ridimensiona max 1920px, qualità ~80).
// Astro rigenera comunque le varianti AVIF/WebP dal sorgente → nessuna perdita visibile,
// ma il repo da pushare pesa molto meno. Sovrascrive solo se il risultato è più piccolo.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIRS = ["src/assets/portfolio", "src/assets/site"];
const MAXW = 1920;
const Q = 80;

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

let before = 0,
  after = 0,
  done = 0,
  kept = 0,
  errors = 0;

const files = DIRS.flatMap((d) =>
  fs.existsSync(path.join(ROOT, d)) ? walk(path.join(ROOT, d)) : []
);

console.log(`Trovati ${files.length} file. Compressione in corso…`);
let i = 0;
for (const f of files) {
  const ext = path.extname(f).toLowerCase();
  if (![".jpg", ".jpeg", ".webp"].includes(ext)) continue;
  const orig = fs.readFileSync(f);
  before += orig.length;
  try {
    let pipe = sharp(orig).rotate().resize({ width: MAXW, withoutEnlargement: true });
    pipe = ext === ".webp" ? pipe.webp({ quality: Q }) : pipe.jpeg({ quality: Q, mozjpeg: true });
    const out = await pipe.toBuffer();
    if (out.length < orig.length * 0.97) {
      fs.writeFileSync(f, out);
      after += out.length;
      done++;
    } else {
      after += orig.length;
      kept++;
    }
  } catch (e) {
    console.error("ERR", f, e.message);
    after += orig.length;
    errors++;
  }
  if (++i % 300 === 0) console.log(`  …${i}/${files.length}`);
}

console.log(`\nFatto. Compressi ${done}, già ottimali ${kept}, errori ${errors}.`);
console.log(`Prima: ${(before / 1048576).toFixed(0)} MB → Dopo: ${(after / 1048576).toFixed(0)} MB`);
console.log(`Risparmio: ${((1 - after / before) * 100).toFixed(0)}%`);
