import { TopCityLawyerDTO } from "./types";
import { serverPublicJsonFetch } from "@/lib/services/public-api/server-fetch";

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
  const params = new URLSearchParams({
    city,
    limit: String(limit),
    n_min: String(n_min),
  });

  try {
    return await serverPublicJsonFetch<TopCityLawyerDTO[]>(
      `/api/reviews/top/city/?${params}`,
      {
        cache: "force-cache",
        next: {
          revalidate: 180,
          tags: ["top-lawyers-city"],
        },
      }
    );
  } catch {
    return [];
  }
}
