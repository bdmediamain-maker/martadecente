// JSON-LD helpers (brief v2 §7): LocalBusiness/EventPlanner, Article, BreadcrumbList, ImageObject.
import { site } from "@/data/site";

const abs = (path: string) =>
  path.startsWith("http") ? path : `${site.url}${path.startsWith("/") ? "" : "/"}${path}`;

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "EventPlanner",
    "@id": `${site.url}/#business`,
    name: site.name,
    legalName: site.legalName,
    description: site.seo.defaultDescription,
    url: site.url,
    telephone: site.phone,
    email: site.email,
    image: abs(site.seo.ogImage),
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      postalCode: site.address.zip,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      addressCountry: site.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.address.lat,
      longitude: site.address.lng,
    },
    areaServed: { "@type": "AdministrativeArea", name: "Sicilia" },
    sameAs: [site.social.facebook, site.social.instagram],
    vatID: site.vat,
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.url),
    })),
  };
}

export function articleSchema(opts: {
  title: string;
  description?: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.title,
    description: opts.description,
    image: opts.image ? abs(opts.image) : undefined,
    datePublished: opts.datePublished,
    dateModified: opts.dateModified ?? opts.datePublished,
    mainEntityOfPage: abs(opts.url),
    author: { "@type": "Organization", name: site.name },
    publisher: {
      "@type": "Organization",
      name: site.name,
      logo: { "@type": "ImageObject", url: abs("/assets/logo.png") },
    },
  };
}

export function imageObjectSchema(opts: { url: string; caption?: string; width?: number; height?: number }) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    contentUrl: abs(opts.url),
    caption: opts.caption,
    width: opts.width,
    height: opts.height,
  };
}
