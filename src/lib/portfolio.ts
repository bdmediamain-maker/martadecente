import { getCollection, type CollectionEntry } from "astro:content";

export type PortfolioEntry = CollectionEntry<"portfolio">;

export async function getPortfolio(): Promise<PortfolioEntry[]> {
  const all = await getCollection("portfolio");
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getByCategory(category: string): Promise<PortfolioEntry[]> {
  const all = await getPortfolio();
  return all.filter((p) => p.data.category === category);
}

// Chiave cover rappresentativa di una categoria (per hero/band fotografiche).
export async function categoryCoverKey(category: string, index = 0): Promise<string | undefined> {
  const items = await getByCategory(category);
  return items[index]?.data.cover ?? items[0]?.data.cover;
}

export function toCardItem(p: PortfolioEntry) {
  return {
    slug: p.id,
    title: p.data.title,
    category: p.data.category,
    cover: p.data.cover,
  };
}

// Mappa slug-URL evento → categoria collection
export const EVENT_CATEGORY_MAP: Record<
  string,
  { category: string; label: string; title: string; lead: string }
> = {
  "brindisi-speciali": {
    category: "Brindisi Speciali",
    label: "Feste di compleanno a tema",
    title: "Brindisi speciali & feste a tema",
    lead: "Diciottesimi, compleanni importanti e feste indimenticabili, curati in ogni scenografia.",
  },
  "baby-planner": {
    category: "Baby planner",
    label: "Baby Planner",
    title: "Baby planner: battesimi, comunioni e feste per bambini",
    lead: "Il mondo dei più piccoli con allestimenti a tema, dolci e tanta magia.",
  },
  "eventi-mondani": {
    category: "Eventi Mondani",
    label: "Eventi Mondani",
    title: "Eventi mondani & inaugurazioni",
    lead: "Inaugurazioni, premi ed eventi di rappresentanza organizzati nel dettaglio.",
  },
  "meeting-congressi": {
    category: "Meeting & Congressi",
    label: "Meeting & Congressi",
    title: "Meeting & congressi aziendali",
    lead: "Eventi istituzionali e aziendali, dalla regia alla logistica.",
  },
};
