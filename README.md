# martadecente.com — rebuild statico

Sito di **Marta Decente** (wedding & events planner, Palermo) — migrazione da WordPress/tema The Aisle a **Astro 5 + Tailwind 4 + GSAP/Lenis** (SSG), deploy Netlify. Direzione visiva **"Soft Pastel"**.

## Comandi

```bash
npm install       # dipendenze
npm run dev       # dev server → http://localhost:3040
npm run build     # build produzione → dist/
npm run preview   # anteprima del build
npm run check     # astro check (type + a11y)
```

## Pipeline contenuti (già eseguita)

Gli script in `scripts/` rigenerano i contenuti dal sito live (riusabili quando il cliente aggiorna):

```bash
python scripts/scrape_martadecente_portfolio.py   # 91 schede + immagini → portfolio_export/
node   scripts/import-portfolio.mjs               # → src/content/portfolio/*.md + src/assets/portfolio/
python scripts/scrape_blog.py                     # 10 post magazine → src/content/blog/
python scripts/scrape_pages.py                    # testo verbatim pagine principali (riferimento)
```

## Struttura

- **91 schede portfolio** su 7 categorie (Wedding 27 · Brindisi 15 · Baby 7 · Eventi Mondani 8 · Meeting 3 · Corsi 20 · Destination 11) → `/portfolio-item/<slug>/` (URL invariati per SEO).
- **10 articoli magazine** reali → `/magazine/` (paginato) + `/magazine/<slug>/` + categorie.
- Pagine: Home, Chi sono, Servizi, Wedding, Destination, Eventi (4 categorie), Corsi, Magazine, Contatti, Privacy, 404.
- Redirect 301 dai vecchi URL in `public/_redirects`.

## Deploy

Push su `main` → Netlify (build `npm run build`, publish `dist/`). Config in `netlify.toml`.

## ⚠️ Da fornire dal cliente ({{TODO-cliente}})

1. **Endpoint Formspree** (contatti + corsi) → `src/data/site.ts` › `formspree.contact` / `formspree.course` (ora placeholder `REPLACE_*`; i form funzionano già in fallback POST classico).
2. **Asset hi-res**: slide hero (opzionale, ora hero a blob), **feed Instagram** reale, PDF **Biografia** (`public/assets/Biografia.pdf`), OG image **1200×630 JPG** (ora placeholder SVG), **loghi buyer**.
3. **OK cliente su**: accento corallo come colore brand; parola in corsivo hero ("sogni").
4. **Contatore "Coppie di sposi"**: valore reale (era duplicato 2178 → ora "—", da riempire in `src/data/content.ts`).
5. **Biografia istituzionale** Chi sono (fama nazionale, HACCP, ANFE) — non presente nel sito sorgente.
6. **Intro Wedding** e **intro categorie Eventi** (bozze BD Media da validare).
7. **FAQ** (5 domande, copy BD Media) e **testo privacy/cookie** legale definitivo.
8. **20 schede portfolio** 2019–2020 con copy povero (`todo: true` nel frontmatter) → da riscrivere/accorpare.
9. Pin mappa esatto e conferma indirizzo Carini 1.
