import type { ImageMetadata } from "astro";

// Mappa di tutte le immagini portfolio importabili da Astro Image (AVIF/WebP responsive).
const portfolioMap = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/portfolio/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}",
  { eager: true }
);

// Immagini di sito (hero, chi sono, ecc.) — riempite man mano in src/assets/site/
const siteMap = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/site/**/*.{jpg,jpeg,png,webp,svg,avif,JPG,JPEG,PNG,WEBP}",
  { eager: true }
);

/** Risolve una chiave "/src/assets/portfolio/<slug>/<file>" in ImageMetadata. */
export function portfolioImage(key: string | undefined): ImageMetadata | undefined {
  if (!key) return undefined;
  return portfolioMap[key]?.default;
}

export function siteImage(key: string | undefined): ImageMetadata | undefined {
  if (!key) return undefined;
  return siteMap[key]?.default;
}

/** Alt descrittivo di default per gallery (titolo scheda + progressivo). */
export function galleryAlt(title: string, i: number, total: number): string {
  return `${title} — foto ${i + 1} di ${total}`;
}
