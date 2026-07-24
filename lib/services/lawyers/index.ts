// lib/services/lawyers/index.ts
// ✅ UPDATED - Added filter exports

// SSR fetchers
export { getPublicTaxonomyRSC } from "./taxonomy.ssr";
export {
  getPublicLawyersRSC,
  buildPublicLawyersUrl,
  buildPublicLawyersPath,
  getPublicLawyerProfileRSC,
  getNewLawyersRSC,
} from "./lawyers.ssr";
export type { NewLawyersMode, NewLawyersResponse } from "./lawyers.ssr";
export {
  getFilteredLawyersRSC,
  buildFilteredLawyersPath,
  buildFilteredLawyersUrl,
  buildSiteFilteredLawyersUrl,
} from "./filters";
export { getHomeSearchDataRSC } from "./search.ssr";
export type { HomeSearchInitData } from "./search.ssr";

export * from "./top-city.ssr";

// ✅ NEW: Top (Reviews ranking)
export {
  getTopGlobalLawyersRSC,
  buildTopGlobalUrl,
  getTopCityLawyersRSC,
  buildTopCityUrl,
} from "./top.ssr";
export type { TopGlobalResponse, TopLawyerEntry } from "./top.ssr";

// CSR hooks (opțional)
export { usePublicTaxonomy } from "./taxonomy.csr";
export { usePublicLawyers, trackLawyerView, trackLawyerPhoneClick } from "./lawyers.csr";
export { useFilteredLawyers } from "./filters.csr";

// types + utils
export * from "./types";
export type { FilterParams } from "./filters";
export { normalizeForSearch, flattenTaxonomy, toItemListJsonLd } from "./utilis";

// Availability
export { getLawyerAvailability } from "./availability";
export type { AvailabilityResponse, AvailabilitySlot } from "./types";

export { createAppointment, generateIdempotencyKey, formatStartDateTime } from "./appointment";
export type { CreateAppointmentRequest, AppointmentResponse, Appointment } from "./appointment";

export { applyVoucher } from "./voucher";
export type { ApplyVoucherRequest, ApplyVoucherResponse } from "./types";
