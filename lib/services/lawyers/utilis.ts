import type { PublicCategory, PublicLawyerCard, LawyerCardUI, CategoryDisplay } from "./types";

/** aruncă eroare clară dacă baza de API lipsește */
export function getApiBase(): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
  if (!base) {
    throw new Error(
      "[services/lawyers] NEXT_PUBLIC_API_BASE_URL is missing in .env"
    );
  }
  return base;
}

export const PUB_PREFIX = "/api/public";

/** fetch JSON – funcționează în RSC (SSR) și CSR */
export async function jsonFetch<T>(
  input: string,
  init?: RequestInit & { next?: { revalidate?: number; tags?: string[] } }
): Promise<T> {
  const res = await fetch(input, {
    headers: { Accept: "application/json" },
    ...init,
  });
  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      const body = (await res.json()) as any;
      detail =
        body?.detail ||
        body?.message ||
        (body?.errors ? JSON.stringify(body.errors) : detail);
    } catch {
      /* ignore */
    }
    throw new Error(`[services/lawyers] Request failed: ${detail}`);
  }
  return (await res.json()) as T;
}

/** normalizează pentru match fără diacritice (căutare locală) */
export function normalizeForSearch(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** transformă ierarhia (categorie → subcategorii) în listă pentru combobox */
export function flattenTaxonomy(categories: PublicCategory[]) {
  type Item =
    | { type: "category"; id: string; label: string }
    | {
        type: "subcategory";
        id: string;
        label: string;
        parentId: string;
        parentLabel: string;
      };
  const out: Item[] = [];
  for (const c of categories) {
    out.push({ type: "category", id: c.id, label: c.title });
    for (const s of c.subcategories) {
      out.push({
        type: "subcategory",
        id: s.id,
        label: `${c.title} › ${s.title}`,
        parentId: c.id,
        parentLabel: c.title,
      });
    }
  }
  return out;
}

/** JSON-LD pentru pagina de rezultate (SEO) */
export function toItemListJsonLd(items: PublicLawyerCard[], baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((it, idx) => {
      const slug =
        it.slug && it.slug.trim().length > 0
          ? it.slug
          : generateLawyerSlug(it.business_name);

      return {
        "@type": "ListItem",
        position: idx + 1,
        url: `${baseUrl}/rechtsanwaelte/${slug}`,
        name: it.business_name,
      };
    }),
  };
}


// ============================================
// Helper functions pentru Carousel (Home page)
// ============================================

/**
 * Generează slug SEO-friendly din numele avocatului
 * Identic cu funcția din LawyerCard.tsx pentru consistență
 * @example "Andrei Popescuuu" → "andrei-popescuuu"
 */
export function generateLawyerSlug(businessName: string): string {
  return businessName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Elimină diacritice
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // Elimină caractere speciale
    .replace(/\s+/g, "-") // Spații → liniuțe
    .replace(/-+/g, "-"); // Multiple liniuțe → una singură
}

/**
 * Procesează categoriile pentru afișare în UI
 * Returnează primele 2 categorii + count pentru restul
 * @example categories: ["Drept Penal", "Drept Civil", "Litigii"] 
 * → { visible: ["Drept Penal", "Drept Civil"], remainingCount: 1 }
 */
export function processCategoriesForDisplay(
  categories: Array<{ id: string; title: string }>
): CategoryDisplay {
  const titles = categories.map(cat => cat.title);
  
  return {
    visible: titles.slice(0, 2), // Primele 2
    remainingCount: Math.max(0, titles.length - 2), // Restul
  };
}

/**
 * Verifică dacă avocatul oferă consultanță video
 * Trebuie să aibă atât price_from, cât și highlight_service
 */
export function hasVideoConsultation(
  priceFrom: string | null,
  highlightService: any
): boolean {
  return priceFrom !== null && highlightService !== null;
}

/**
 * Verifică dacă avocatul are KYC verificat
 * Identic cu logica din LawyerCard.tsx
 */
export function isKycVerified(kycStatus: string, legalVerified: boolean): boolean {
  return kycStatus === "verified" || legalVerified === true;
}

/**
 * Mapează datele din API la structura necesară pentru UI Carousel
 * Aceasta este funcția principală care procesează fiecare avocat
 */
export function mapLawyerToCardUI(lawyer: PublicLawyerCard): LawyerCardUI {
  const slug =
    lawyer.slug && lawyer.slug.trim().length > 0
      ? lawyer.slug
      : generateLawyerSlug(lawyer.business_name);
  
  return {
    id: lawyer.lawyer_id,
    name: lawyer.business_name,
    address: lawyer.address || "",
    isVerified: isKycVerified(lawyer.kyc_status, lawyer.legal_verified),
    categories: processCategoriesForDisplay(lawyer.categories),
    hasVideoConsultation: hasVideoConsultation(
      lawyer.price_from,
      lawyer.highlight_service
    ),
    hasServices: lawyer.has_services || false,
    price: lawyer.price_from,
    imageUrl: lawyer.avatar_url || "/lawyers/default-avatar.jpg",
    href: `/rechtsanwaelte/${slug}`,
    phone: lawyer.phone || null,
    avg_rating: lawyer.avg_rating ?? null,
    reviews_count: lawyer.reviews_count ?? 0,
  };
}


/**
 * Procesează array-ul complet de avocați din API
 * @returns Array de LawyerCardUI gata pentru UI
 */
export function processLawyersForCarousel(
  lawyers: PublicLawyerCard[]
): LawyerCardUI[] {
  return lawyers.map(mapLawyerToCardUI);
}
