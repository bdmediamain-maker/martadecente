# scrape_martadecente_portfolio.py
# Estrae titolo, descrizione, categoria, data, body, gallery, cover di tutte le 91 schede
# /portfolio-item/ da martadecente.com → portfolio_export/portfolio.json + portfolio.md
# Fonte: brief martadecente-portfolio-schede.md §4 (riproducibile).
import json, re, time, pathlib, requests
from bs4 import BeautifulSoup

BASE = "https://www.martadecente.com"
OUT = pathlib.Path(__file__).parent / "portfolio_export"; OUT.mkdir(exist_ok=True)
DOWNLOAD_IMAGES = True           # True per scaricare anche i file gallery/cover
DELAY = 0.6                      # secondi tra le richieste (garbo)
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; BDMedia-Audit/1.0)"}

EXCLUDE = ("logositofooter", "martadecenteweddingplannerlogosito", "martadecentelog",
           "placeholder", "section-title-img", "cropped-Favicon", "bannersposisicilia",
           "firma-marta-decente")

ITEMS = {
  "Wedding": ["il-matrimonio-di-roberta-e-francesco-a-monreale","larte-di-creare-sogni-una-cerimonia-indimenticabile-organizzata-dalla-talentuosa-wedding-planner-marta-decente","la-wedding-planner-marta-decente-unisce-in-matrimonio-anna-e-daniele","matrimonio-in-stile-barocco","matrimonio-di-lusso","un-matrimonio-da-favola","respirando-parigi-con-angela-e-rosario","sicilian-wedding","matrimonio-shabby-chic","sea-wedding","matrimonio-vintage-elegante-chic","the-christmas-wedding","the-chic-new-year-wedding","25-anni-di-matrimonio-stile-gattopardo","matrimonio-ortensie-e-limoni","sisi-yes-nicolo-e-francesca","matrimonio-in-stile-imperiale","lamore-e-il-linguaggio-dei-fiori","green-flash-per-maria-grazia-e-roberto","look-white-e-green-nature","total-white-al-sapore-di-mare","christmas-wedding-a-baglio-strafarcello","la-magia-del-bianco-a-casale-bosco","atmosfere-romantiche-a-tema-di-candele","nozze-effetto-cielo-stellato","barocco-siciliano-per-marta-e-giuseppe","matrimonio-elegante-per-antonella-e-pippo"],
  "Brindisi Speciali": ["diciottesimo-a-tema-disco-della-principessa-aurora-a-villa-lo-vico","silver-party-marta-decente-firma-il-compleanno-dei-18-anni-di-giulia-al-kalhesa","roberto-compie-sessantanni-e-con-il-suo-amato-luigi-si-gode-una-festa-speciale-organizzata-da-marta-decente","victoria-18-anni-in-stile-regale","festa-di-compleanno-presidente-tommaso-dragotto","dolce-e-gabbana-party","glitter-party","i-trenta-sono-i-nuovi-venti","un-diciottesimo-di-prestigio-lusso-e-particolarita","un-brindisi-firmato-loboutin-per-noemi-contorno","18-anni-sofia","un-tocco-doro-per-i-50-anni-di-un-imprenditore-di-successo","40-anni-di-mimmo-giordano","laurea-noemi-in-perfetto-stile-the-great-gatsby","martina18-anni-in-stile-dolce-gabbana"],
  "Baby planner": ["festa-di-compleanno-a-tema-stitch-in-piscina-per-la-piccola-carlotta","blu-come-il-cielo-la-comunione-di-gabriele","sirenetta-in-piscina-un-party-da-favola","festa-di-primavera-di-lucia","battesimo-in-villa-esclusiva","comunione-aurora","comunione-asia"],
  "Eventi Mondani": ["la-notte-delle-stelle","film-nomi-e-cognomi","inaugurazione-conad-city-via-edmondo-de-amicis","inaugurazione-apertura-conad-via-ugo-la-malfa-a-palermo","allestimento-vetrina-espositiva-f-lli-contorno-al-salone-nautico","una-giornata-di-primavera-dedicata-agli-sposi","inaugurazione-via-contorno","centenario-azienda-conserviera-contorno"],
  "Meeting & Congressi": ["conferimento-cittadinanza-onoraria-a-mohamed-fadhel-mahfoudh","visita-ministro-luigi-di-maio-allazienda-f-lli-contorno","festa-aziendale-imprenditore-salvatore-abbate-per-gruppo-conad"],
  "Corsi": ["lezione-abiti-da-sposa","corso-di-musica-per-eventi","corso-di-fotografia-per-eventi","corso-di-flowers-design","corso-di-formazione-abiti-da-sposa-consigli-e-tendenze","table-setting-e-mise-en-place","flowers-design","abiti-da-sposa-consigli-e-tendenze","giornate-di-stage","formazione-web-marketing-con-webvox-agency-e-sposisicilia-com","interior-design-e-cantante-lirico","musica-da-cerimonia-con-pianista-violinista-e-soprano","lezione-di-flowers-design","bridal-styling","make-up","workshop-wedding-photography","cake-design","larte-della-scrittura","wedding-event-planner","musica-da-cerimonia-con-pianista-e-soprano"],
  "Destination Wedding": ["ileana-e-james-alexander-a-royal-english-wedding","vanessa-dario-an-italian-brazilian-wedding","valentina-jonathan-hong-kong-x-dolce-gabbana-sicily-wedding","elicottero-di-petali-per-un-matrimonio-di-milanesi-a-capo-dorlando","matrimonio-etiope","jessica-e-alexander-un-matrimonio-siciliano-in-stile-fiammingo","matrimonio-a-villa-schippi","nozze-fra-tradizioni-e-leggende-siciliane","matrimonio-vintage-dal-gusto-retro","nozze-ai-profumi-di-sicilia","nozze-al-lago-de-tenuta-fanara"],
}

def meta(soup, prop):
    m = soup.find("meta", property=prop) or soup.find("meta", attrs={"name": prop})
    return (m.get("content") or "").strip() if m else ""

def scrape(url):
    r = requests.get(url, headers=HEADERS, timeout=30); r.raise_for_status()
    html = r.text
    cut = html.find("logositofooter")
    body_html = html[:cut] if cut != -1 else html
    soup_full = BeautifulSoup(html, "html.parser")
    soup = BeautifulSoup(body_html, "html.parser")
    title = meta(soup_full, "og:title").replace(" - Marta Decente", "").strip()
    desc  = meta(soup_full, "og:description")
    cover = meta(soup_full, "og:image")
    gallery = []
    for tag in soup.find_all(["a", "img"]):
        u = tag.get("href") or tag.get("src") or ""
        if "/wp-content/uploads/" in u and u.lower().split("?")[0].endswith((".jpg",".jpeg",".png",".webp")):
            if not any(x in u for x in EXCLUDE):
                gallery.append(u.split("?")[0])
    seen=set(); gallery=[g for g in gallery if not (g in seen or seen.add(g))]
    gallery = [g for g in gallery if g != cover]
    paras = [p.get_text(" ", strip=True) for p in soup.find_all("p")]
    paras = [p for p in paras if p and "@" not in p[:3]]
    body = "\n\n".join(paras)
    txt = soup.get_text("\n", strip=True)
    m = re.search(r"Date:\s*\n?([A-Za-zÀ-ù]+\s+\d{1,2},\s+\d{4})", txt)
    date = m.group(1) if m else meta(soup_full, "article:modified_time")
    return {"url": url, "title": title, "description": desc, "cover": cover,
            "date": date, "gallery_count": len(gallery), "gallery": gallery, "body": body}

def main():
    results = []
    for cat, slugs in ITEMS.items():
        for slug in slugs:
            url = f"{BASE}/portfolio-item/{slug}/"
            try:
                d = scrape(url); d["category"] = cat; d["slug"] = slug
                print(f"[OK] {cat:22} {slug[:45]:45} img={d['gallery_count']}")
            except Exception as e:
                d = {"url": url, "slug": slug, "category": cat, "error": str(e)}
                print(f"[ERR] {slug}: {e}")
            results.append(d)
            if DOWNLOAD_IMAGES and "gallery" in d:
                folder = OUT / "assets" / slug; folder.mkdir(parents=True, exist_ok=True)
                for u in [d.get("cover"), *d.get("gallery", [])]:
                    if not u: continue
                    fn = folder / u.split("/")[-1]
                    if fn.exists(): continue
                    try:
                        img = requests.get(u, headers=HEADERS, timeout=60)
                        if img.ok: fn.write_bytes(img.content)
                    except Exception as e: print(f"   img err {u}: {e}")
                    time.sleep(0.15)
            time.sleep(DELAY)
    (OUT / "portfolio.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    lines = ["# Portfolio Marta Decente — export\n"]
    for d in results:
        if d.get("error"): lines.append(f"## WARN {d['slug']} — ERRORE: {d['error']}\n"); continue
        lines += [f"## {d['title']}", f"- Categoria: {d['category']} - Data: {d.get('date','')}",
                  f"- URL: {d['url']}", f"- Cover: {d.get('cover','')}",
                  f"- Gallery ({d['gallery_count']}):"]
        lines += [f"  - {g}" for g in d["gallery"]]
        lines += ["", "**Testo:**", "", d.get("body",""), "", "---", ""]
    (OUT / "portfolio.md").write_text("\n".join(lines), encoding="utf-8")
    ok = sum(1 for d in results if not d.get("error"))
    print(f"\nFatto: {ok}/{len(results)} schede. Output in {OUT}/portfolio.json e portfolio.md")

if __name__ == "__main__":
    main()
