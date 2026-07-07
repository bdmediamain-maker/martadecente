# scrape_blog.py — migra i post reali del magazine (fino a giugno 2026) in src/content/blog.
# Scarica cover in src/assets/site/blog/. Body verbatim; categorie dai meta.
import json, re, pathlib, requests, sys
from bs4 import BeautifulSoup

BASE = "https://www.martadecente.com"
INDEX = "/ultime-notizie-marta-decente/"
ROOT = pathlib.Path(__file__).parent.parent
CONTENT = ROOT / "src" / "content" / "blog"; CONTENT.mkdir(parents=True, exist_ok=True)
ASSETS = ROOT / "src" / "assets" / "site" / "blog"; ASSETS.mkdir(parents=True, exist_ok=True)
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; BDMedia-Audit/1.0)"}

MONTHS = {"gennaio":"01","febbraio":"02","marzo":"03","aprile":"04","maggio":"05","giugno":"06",
          "luglio":"07","agosto":"08","settembre":"09","ottobre":"10","novembre":"11","dicembre":"12"}

def meta(soup, prop):
    m = soup.find("meta", property=prop) or soup.find("meta", attrs={"name": prop})
    return (m.get("content") or "").strip() if m else ""

def slugify(url):
    return url.rstrip("/").split("/")[-1]

def parse_date(soup):
    pt = meta(soup, "article:published_time")
    if pt:
        return pt[:10]
    return None

def yaml_escape(s):
    return str(s or "").replace('"', '\\"')

def get_post_links(html):
    soup = BeautifulSoup(html, "html.parser")
    links = set()
    for a in soup.find_all("a", href=True):
        h = a["href"]
        if ("/news/" in h or "/events/" in h) and h.startswith("http"):
            if not h.rstrip("/").endswith(("/news", "/events")):
                links.add(h.split("?")[0])
    return list(links)

def scrape_post(url):
    r = requests.get(url, headers=HEADERS, timeout=30); r.raise_for_status()
    html = r.text
    cut = html.find("logositofooter")
    body_html = html[:cut] if cut != -1 else html
    full = BeautifulSoup(html, "html.parser")
    soup = BeautifulSoup(body_html, "html.parser")
    title = meta(full, "og:title").replace(" - Marta Decente", "").strip()
    cover = meta(full, "og:image")
    desc = meta(full, "og:description")
    date = parse_date(full)
    cats = [m.get("content") for m in full.find_all("meta", property="article:section") if m.get("content")]
    # body: paragrafi, esclusi boilerplate
    drop = ("esperta Wedding Planner", "@", "Garzilli", "392 295", "Leggi tutto")
    paras = []
    for p in soup.find_all("p"):
        t = p.get_text(" ", strip=True)
        if t and not any(d in t for d in drop):
            paras.append(t)
    # rimuovi duplicati mantenendo ordine e taglia la testata ripetuta
    seen = set(); body = []
    for p in paras:
        if p not in seen:
            seen.add(p); body.append(p)
    return {"url": url, "slug": slugify(url), "title": title, "cover": cover,
            "excerpt": desc, "date": date, "categories": cats, "body": "\n\n".join(body)}

def download(url, slug):
    if not url: return ""
    ext = url.split(".")[-1].split("?")[0].lower()
    if ext not in ("jpg","jpeg","png","webp"): ext = "jpg"
    dest = ASSETS / f"{slug}.{ext}"
    if not dest.exists():
        try:
            img = requests.get(url, headers=HEADERS, timeout=60)
            if img.ok: dest.write_bytes(img.content)
            else: return ""
        except Exception: return ""
    return f"/src/assets/site/blog/{slug}.{ext}"

def main():
    r = requests.get(BASE + INDEX, headers=HEADERS, timeout=30); r.raise_for_status()
    links = get_post_links(r.text)
    print(f"Trovati {len(links)} post nell'indice statico.")
    featured_slug = None
    for url in links:
        try:
            d = scrape_post(url)
            cover_local = download(d["cover"], d["slug"])
            is_dua = "dua-lipa" in d["slug"]
            todo = len(d["body"]) < 60
            fm = ["---",
                  f'title: "{yaml_escape(d["title"])}"',
                  f'date: {d["date"] or "2026-01-01"}',
                  f'excerpt: "{yaml_escape(d["excerpt"])[:200]}"',
                  f'cover: "{cover_local}"' if cover_local else 'cover: ""',
                  "categories:"]
            for c in (d["categories"] or ["News"]):
                fm.append(f'  - "{c}"')
            fm.append(f'originalUrl: "{d["url"]}"')
            if is_dua: fm.append("featured: true")
            if todo: fm.append("todo: true")
            fm += ["---", "", d["body"] or "{{TODO-cliente}} — testo articolo da recuperare.", ""]
            (CONTENT / f'{d["slug"]}.md').write_text("\n".join(fm), encoding="utf-8")
            print(f'[OK] {d["date"]} {d["slug"][:50]} cats={d["categories"]} img={"y" if cover_local else "n"} body={len(d["body"])}')
        except Exception as e:
            print(f"[ERR] {url}: {e}", file=sys.stderr)
    print("Fatto. Post in src/content/blog/")

if __name__ == "__main__":
    main()
