import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Categorie portfolio reali (brief portfolio-schede §3)
export const PORTFOLIO_CATEGORIES = [
  "Wedding",
  "Destination Wedding",
  "Brindisi Speciali",
  "Baby planner",
  "Eventi Mondani",
  "Meeting & Congressi",
  "Corsi",
] as const;

const portfolio = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/portfolio" }),
  schema: z.object({
    title: z.string(),
    category: z.enum(PORTFOLIO_CATEGORIES),
    date: z.coerce.date(),
    cover: z.string(),
    gallery: z.preprocess((v) => v ?? [], z.array(z.string())).default([]),
    photoCredit: z.string().optional(),
    excerpt: z.string().optional(),
    lang: z.enum(["it", "en"]).default("it"),
    featured: z.boolean().default(false),
    todo: z.boolean().default(false), // copy da rivedere col cliente
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    excerpt: z.string().default(""),
    cover: z.string().optional(),
    categories: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    originalUrl: z.string().optional(),
    todo: z.boolean().default(false),
  }),
});

export const collections = { portfolio, blog };
