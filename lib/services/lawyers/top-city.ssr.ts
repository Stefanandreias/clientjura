import { TopCityLawyerDTO } from "./types";

interface GetTopCityParams {
  city: string;
  limit?: number;
  n_min?: number;
}

export async function getTopCityLawyersRSC({
  city,
  limit = 10,
  n_min = 3,
}: GetTopCityParams): Promise<TopCityLawyerDTO[]> {
  // Secțiunea "top avocați din oraș" este opțională: orice eroare returnează
  // un array gol ca să NU pice paginile de listare pe oraș.
  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
  if (!base) return [];

  const params = new URLSearchParams({
    city,
    limit: String(limit),
    n_min: String(n_min),
  });

  try {
    const res = await fetch(
      `${base}/api/reviews/top/city/?${params}`,
      {
        method: "GET",
        cache: "force-cache",
        next: { revalidate: 180 }, // 3 min ISR (TTL standard carusel homepage)
      }
    );

    if (!res.ok) return [];

    return await res.json();
  } catch {
    return [];
  }
}