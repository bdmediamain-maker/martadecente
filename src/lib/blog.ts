import { getCollection, type CollectionEntry } from "astro:content";

export type BlogEntry = CollectionEntry<"blog">;
export const PAGE_SIZE = 9;

export async function getPosts(): Promise<BlogEntry[]> {
  const posts = await getCollection("blog", ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getCategories(): Promise<{ name: string; slug: string; count: number }[]> {
  const posts = await getPosts();
  const map = new Map<string, number>();
  for (const p of posts) for (const c of p.data.categories) map.set(c, (map.get(c) || 0) + 1);
  return [...map.entries()]
    .map(([name, count]) => ({ name, slug: catSlug(name), count }))
    .sort((a, b) => b.count - a.count);
}

export function catSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
