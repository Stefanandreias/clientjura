// app/actions/lawyers.actions.ts
"use server";

import { getPublicLawyersRSC } from "@/lib/services/lawyers/lawyers.ssr";
import { mapLawyerToCardUI } from "@/lib/services/lawyers/utilis";
import type { LawyerCardUI } from "@/lib/services/lawyers/types";

export async function getLocalLawyersAction(city: string | null): Promise<LawyerCardUI[]> {
  try {
    const response = await getPublicLawyersRSC({
      city: city || undefined,
      page_size: 12,
    });
    return response.results.map(mapLawyerToCardUI);
  } catch (error) {
    console.error("[LocalLawyersAction] Error:", error);
    return [];
  }
}