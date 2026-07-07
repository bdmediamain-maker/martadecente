# scrape_pages.py — estrae testo verbatim dalle pagine principali per trascrizione fedele.
import json, pathlib, requests
from bs4 import BeautifulSoup

BASE = "https://www.martadecente.com"
OUT = pathlib.Path(__file__).parent / "pages_export"; OUT.mkdir(exist_ok=True)
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; BDMedia-Audit/1.0)"}

PAGES = {
  "home": "/",
  "chi-sono": "/chi-sono/",
  "servizi": "/wedding-servizi-marta-decente/",
  "destination": "/destination-wedding/",
  "corsi": "/i-corsi-della-wedding-planner-decente/",
  "contatti": "/contatti/",
}

def clean(url):
    r = requests.get(BASE + url, headers=HEADERS, timeout=30); r.raise_for_status()
    html = r.text
    cut = html.find("logositofooter")
    if cut != -1: html = html[:cut]
    soup = BeautifulSoup(html, "html.parser")
    for t in soup(["script", "style", "noscript"]): t.decompose()
    # raccogli headings + paragrafi in ordine
    blocks = []
    for el in soup.find_all(["h1", "h2", "h3", "h4", "h5", "li", "p"]):
        txt = el.get_text(" ", strip=True)
        if txt:
            blocks.append(f"[{el.name}] {txt}")
    return "\n".join(blocks)

def main():
    for name, url in PAGES.items():
        try:
            txt = clean(url)
            (OUT / f"{name}.txt").write_text(txt, encoding="utf-8")
            print(f"[OK] {name}: {len(txt)} chars")
        except Exception as e:
            print(f"[ERR] {name}: {e}")

if __name__ == "__main__":
    main()
