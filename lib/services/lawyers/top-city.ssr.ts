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
  const params = new URLSearchParams({
    city,
    limit: String(limit),
    n_min: String(n_min),
  });

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/reviews/top/city/?${params}`,
    {
      method: "GET",
      cache: "force-cache",
      next: { revalidate: 300 }, // 5 min ISR
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch top city lawyers");
  }

  return res.json();
}