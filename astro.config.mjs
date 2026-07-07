// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// Sito vetrina statico (SSG). Deploy Netlify: dist/ servito come static.
export default defineConfig({
  site: "https://www.martadecente.com",
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  integrations: [sitemap()],
  vite: {
    // cast: skew di tipi tra il Vite di Tailwind e quello bundlato da Astro (solo tipi, runtime ok)
    plugins: [/** @type {any} */ (tailwindcss())],
  },
  image: {
    // consenti asset locali; nessun dominio remoto necessario in prod
    responsiveStyles: true,
  },
});
