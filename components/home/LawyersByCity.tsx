// components/home/LawyersByCity.tsx
"use client";

import { useEffect, useState } from "react";
import { detectCityClient } from "@/lib/geo/detect-city";
import { getLocalLawyersAction } from "@/app/actions/lawyers.actions";
import LawyersByCityClient from "./LawyersByCityClient";
import type { LawyerCardUI } from "@/lib/services/lawyers/types";

const SITE_URL = "https://juravia.at";

export default function LawyersByCity() {
  const [data, setData] = useState<{ city: string | null; lawyers: LawyerCardUI[] } | null>(null);

  useEffect(() => {
    async function loadLawyers() {
      try {
        // 1. Detectăm orașul direct din browser
        const detectedCity = await detectCityClient();

        // 2. Căutăm avocați în acel oraș prin Server Action
        let fetchedLawyers = await getLocalLawyersAction(detectedCity);
        let finalCity: string | null = detectedCity;

        // 3. Fallback: Dacă nu sunt avocați local, aducem lista generală
        if (fetchedLawyers.length === 0) {
          fetchedLawyers = await getLocalLawyersAction(null);
          finalCity = null;
        }

        setData({ city: finalCity, lawyers: fetchedLawyers });
      } catch (error) {
        console.error("[LawyersByCity] Eroare critică:", error);
        setData({ city: null, lawyers: [] });
      }
    }

    loadLawyers();
  }, []);

  // Cât timp se încarcă datele pe client sau dacă nu sunt deloc, nu randăm secțiunea
  if (!data || data.lawyers.length === 0) return null;

  const { city, lawyers } = data;

  const heading = city
    ? `Empfohlene Rechtsanwälte in ${city}`
    : "Empfohlene Rechtsanwälte";

  const description = city
    ? `Geprüfte Rechtsanwält:innen in ${city} auf Juravia finden.`
    : "Geprüfte Rechtsanwält:innen auf Juravia finden.";

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: heading,
    description,
    numberOfItems: lawyers.length,
    itemListElement: lawyers.map((lawyer, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: lawyer.name,
      url: `${SITE_URL}${lawyer.href}`,
    })),
  };

  const viewAllHref = city
    ? `/rechtsanwaelte?city=${encodeURIComponent(city)}`
    : "/rechtsanwaelte";

  return (
    <section
      className="w-full bg-white py-8"
      aria-labelledby="nearby-lawyers-heading"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="mx-auto max-w-350">
        <div className="mb-4 md:mb-0 px-4">
          <h2
            id="nearby-lawyers-heading"
            className="text-2xl md:text-xl font-bold text-text-primary"
          >
            {heading}
          </h2>
          <p className="text-sm text-[#1a1a1a] mt-0.5">
            {description}
          </p>
        </div>

        <LawyersByCityClient
          lawyers={lawyers}
          viewAllHref={viewAllHref}
          cityName={city}
        />
      </div>
    </section>
  );
}