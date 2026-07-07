// Anagrafica + nav + social + SEO globale — fonte: brief v2 §6 / inventario §0.
// Indirizzo UNICO: Via Giacinto Carini 1 (scartato "Garzilli 62" legacy).

export const site = {
  name: "Marta Decente",
  legalName: "MALTESE GROUP S.A.S.",
  vat: "05637650820",
  tagline: "Wedding & Events Planner",
  city: "Palermo",
  region: "Sicilia",
  url: "https://www.martadecente.com",
  locale: "it_IT",

  // Contatti
  phone: "+39 392 295 7743",
  phoneHref: "tel:+393922957743",
  whatsapp: "393922957743",
  email: "m.decente@gmail.com",
  emailSecondary: "info@martadecentewedding.it",
  pec: "info@pec.maltesegroup.it",

  address: {
    street: "Via Giacinto Carini 1",
    zip: "90144",
    city: "Palermo",
    region: "PA",
    country: "IT",
    full: "Via Giacinto Carini 1, 90144 Palermo",
    // Coordinate approssimative Palermo centro — {{TODO-cliente}}: confermare pin esatto
    lat: 38.1405,
    lng: 13.3356,
  },

  social: {
    facebook: "https://www.facebook.com/martadecentewedding.it",
    instagram: "https://www.instagram.com/marta_decente",
    instagramHandle: "@marta_decente",
  },

  // Endpoint Formspree — {{TODO-cliente}}: sostituire con endpoint reali (§8)
  formspree: {
    contact: "https://formspree.io/f/REPLACE_CONTACT_ID",
    course: "https://formspree.io/f/REPLACE_COURSE_ID",
  },

  seo: {
    defaultTitle: "Marta Decente — Wedding & Events Planner a Palermo",
    titleTemplate: "%s — Marta Decente",
    defaultDescription:
      "Marta Decente, wedding & events planner a Palermo. Matrimoni, destination wedding, feste ed eventi curati in ogni dettaglio in tutta la Sicilia.",
    ogImage: "/assets/og/og-default.svg", // {{TODO-cliente}}: sostituire con JPG 1200×630 hi-res
  },
} as const;

// ---- Navigazione principale ----
export type NavChild = { label: string; href: string };
export type NavItem = { label: string; href: string; children?: NavChild[] };

export const nav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Chi sono", href: "/chi-sono/" },
  { label: "Servizi", href: "/servizi/" },
  { label: "Wedding", href: "/wedding/" },
  { label: "Destination", href: "/destination-wedding/" },
  {
    label: "Events",
    href: "/eventi/",
    children: [
      { label: "Feste di compleanno a tema", href: "/eventi/brindisi-speciali/" },
      { label: "Baby Planner", href: "/eventi/baby-planner/" },
      { label: "Eventi Mondani", href: "/eventi/eventi-mondani/" },
      { label: "Meeting & Congressi", href: "/eventi/meeting-congressi/" },
    ],
  },
  { label: "Corsi", href: "/corsi/" },
  { label: "Magazine", href: "/magazine/" },
  { label: "Contatti", href: "/contatti/" },
];

// CTA globale (pill dark)
export const primaryCta = { label: "Richiedi preventivo", href: "/contatti/" };
