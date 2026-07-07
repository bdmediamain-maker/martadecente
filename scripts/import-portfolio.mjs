// import-portfolio.mjs
// portfolio_export/portfolio.json → src/content/portfolio/<slug>.md (+ copia immagini in
// src/assets/portfolio/<slug>/ per ottimizzazione Astro Image).
// Pulisce il body dal boilerplate (Save The Date, widget contatti Garzilli, data finale).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const EXPORT = path.join(__dirname, "portfolio_export");
const JSON_PATH = path.join(EXPORT, "portfolio.json");
const CONTENT_DIR = path.join(ROOT, "src", "content", "portfolio");
const ASSETS_DIR = path.join(ROOT, "src", "assets", "portfolio");

const MONTHS = {
  gennaio: "01", febbraio: "02", marzo: "03", aprile: "04", maggio: "05", giugno: "06",
  luglio: "07", agosto: "08", settembre: "09", ottobre: "10", novembre: "11", dicembre: "12",
};

// 4 flagship in home ("Momenti indimenticabili" — inventario §1)
const FEATURED = new Set([
  "il-matrimonio-di-roberta-e-francesco-a-monreale",
  "larte-di-creare-sogni-una-cerimonia-indimenticabile-organizzata-dalla-talentuosa-wedding-planner-marta-decente",
  "la-wedding-planner-marta-decente-unisce-in-matrimonio-anna-e-daniele",
  "matrimonio-in-stile-barocco",
]);

function parseDate(s) {
  if (!s) return null;
  // "Gennaio 29, 2026"
  const m = s.match(/([A-Za-zÀ-ù]+)\s+(\d{1,2}),\s+(\d{4})/);
  if (m) {
    const mm = MONTHS[m[1].toLowerCase()];
    if (mm) return `${m[3]}-${mm}-${String(m[2]).padStart(2, "0")}`;
  }
  // fallback ISO (article:modified_time)
  const iso = new Date(s);
  if (!isNaN(iso.valueOf())) return iso.toISOString().slice(0, 10);
  return null;
}

const DROP_RE = [
  /esperta Wedding Planner/i,
  /Niente più stress/i,
  /agenda umana/i,
  /professionista nell'organizzazione degli eventi/i,
  /@/, // email
  /Garzilli|Carini\s*1/i,
  /\+?\s*39\s*392|392\s*295\s*7743/i,
  /^Previous Post$|^Next Post$/i,
  /^Category:?$/i,
  /^Date:?$/i,
  /^\s*(Wedding|Event|Events)\s*$/i,
  /^[A-Za-zÀ-ù]+\s+\d{1,2},\s+\d{4}\s*$/, // data isolata
];

function cleanBody(body) {
  if (!body) return "";
  const paras = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .filter((p) => !DROP_RE.some((re) => re.test(p)));
  return paras.join("\n\n").trim();
}

function yamlEscape(s) {
  return String(s ?? "").replace(/"/g, '\\"');
}

function slugToLang(slug, category, title) {
  // Destination con titolo palesemente inglese → en (per hreflang)
  const enHint = /\b(a royal english wedding|an italian-brazilian|hong kong|sicily wedding)\b/i;
  if (category === "Destination Wedding" && enHint.test(title)) return "en";
  return "it";
}

function copyImages(slug, cover, gallery) {
  const srcFolder = path.join(EXPORT, "assets", slug);
  const destFolder = path.join(ASSETS_DIR, slug);
  const resolveLocal = (url) => {
    if (!url) return null;
    const fn = decodeURIComponent(url.split("/").pop().split("?")[0]);
    const srcFile = path.join(srcFolder, fn);
    if (!fs.existsSync(srcFile)) return null;
    fs.mkdirSync(destFolder, { recursive: true });
    const destFile = path.join(destFolder, fn);
    if (!fs.existsSync(destFile)) fs.copyFileSync(srcFile, destFile);
    // chiave glob usata dal helper immagini
    return `/src/assets/portfolio/${slug}/${fn}`;
  };
  const coverLocal = resolveLocal(cover);
  const galleryLocal = gallery.map(resolveLocal).filter(Boolean);
  return { coverLocal, galleryLocal };
}

function main() {
  if (!fs.existsSync(JSON_PATH)) {
    console.error("portfolio.json non trovato. Esegui prima lo scraper.");
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(JSON_PATH, "utf-8"));
  fs.mkdirSync(CONTENT_DIR, { recursive: true });

  let ok = 0,
    skipped = 0,
    noImg = 0;
  for (const d of data) {
    if (d.error) {
      console.warn(`[skip] ${d.slug}: ${d.error}`);
      skipped++;
      continue;
    }
    const { coverLocal, galleryLocal } = copyImages(d.slug, d.cover, d.gallery || []);
    if (!coverLocal) noImg++;
    const date = parseDate(d.date) || "2020-01-01";
    const body = cleanBody(d.body);
    const excerptRaw = (d.description || body.split("\n\n")[0] || "").trim();
    const excerpt = excerptRaw.length > 200 ? excerptRaw.slice(0, 197) + "…" : excerptRaw;
    const lang = slugToLang(d.slug, d.category, d.title);
    const todo = body.length < 60; // schede vecchie con copy povero → rivedere col cliente

    const fm = [
      "---",
      `title: "${yamlEscape(d.title)}"`,
      `category: "${d.category}"`,
      `date: ${date}`,
      coverLocal ? `cover: "${coverLocal}"` : `cover: ""`,
      "gallery:",
      ...galleryLocal.map((g) => `  - "${g}"`),
      excerpt ? `excerpt: "${yamlEscape(excerpt)}"` : null,
      d.photo_credit ? `photoCredit: "${yamlEscape(d.photo_credit)}"` : null,
      `lang: "${lang}"`,
      FEATURED.has(d.slug) ? "featured: true" : null,
      todo ? "todo: true" : null,
      "---",
      "",
      body || "{{TODO-cliente}} — descrizione da completare.",
      "",
    ]
      .filter((l) => l !== null)
      .join("\n");

    fs.writeFileSync(path.join(CONTENT_DIR, `${d.slug}.md`), fm, "utf-8");
    ok++;
  }
  console.log(`\nGenerate ${ok} schede in src/content/portfolio/ (skip ${skipped}, senza cover ${noImg}).`);
}

main();
