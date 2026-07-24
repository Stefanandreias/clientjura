// lib/services/lawyers/types.ts

export type UUID = string;

export type PublicSubcategory = {
  id: UUID;
  title: string;
  slug: string | null;
};

export type PublicCategory = {
  id: UUID;
  title: string;
  slug: string | null;
  subcategories: PublicSubcategory[];
};

export type PublicTaxonomyResponse = {
  categories: PublicCategory[];
  updated_at: string | null;
  popular: Array<{ type: "category" | "subcategory"; id: UUID; label: string }>;
};

export type LanguageMini = {
  id: number;
  name: string;
  icon_url: string | null;
};

export type CategoryMini = {
  id: UUID;
  title: string;
  slug: string | null;
};

export type SubcategoryMini = {
  id: UUID;
  title: string;
  slug: string | null;
};

export type HighlightService =
  | {
      offering_id: UUID;
      name: string;
      price_per_30min: number | string;
    }
  | null;

export type PublicLawyerCard = {
  lawyer_id: UUID;
  slug: string | null;
  business_name: string;
  avatar_url: string | null;
  address: string | null;
  years_of_experience: string | null;
  languages: LanguageMini[];
  phone: string | null;
  kyc_status: string;
  legal_verified: boolean;
  categories: CategoryMini[];
  subcategories: SubcategoryMini[];
  price_from: string | null;
  /** Lowest active video-consultation price, if the lawyer offers one. */
  online_price_from: string | null;
  highlight_service: HighlightService;
  has_services?: boolean;

  // ✅ NEW (aliniat cu backend-ul)
  avg_rating: string | null;     // ex: "3.25" sau null dacă n-are reviews
  reviews_count: number;         // ex: 4

  /** True dacă profilul a fost creat în ultimele 90 de zile (badge „Neu auf Juravia”) */
  is_new_to_juravia?: boolean;

  // (opțional) legacy, dacă ai deja UI care folosește astea
  rating?: number | null;
  reviewCount?: number | null;
};

// Params pentru lista publică
export type LawyerSearchParams = {
  city?: string;
  category_id?: UUID;
  subcategory_id?: UUID;
  category?: string;        // slug
  subcategory?: string;     // slug
  sort?: "relevance" | "price_from" | "-price_from";
  page?: number;
  page_size?: number;
  experience?: string;
  languages?: string[];
  ids?: string[];
  online_price_min?: number;
  online_price_max?: number;

  // ✅ NEW
  rating?: Array<number | string>; // ex: [4,5]
};

export type LanguageWithCount = {
  id: number;
  name: string;
  icon_url: string | null;
  lawyer_count: number;
};

export type CategoryWithCount = {
  id: UUID;
  title: string;
  slug: string;
  lawyer_count: number;
};

export type ExperienceRange = {
  range: string;
  label: string;
  lawyer_count: number;
};

export type RatingWithCount = {
  stars: 1 | 2 | 3 | 4 | 5;
  lawyer_count: number;
};

export type OnlinePriceHistogramBucket = {
  from: number;
  to: number;
  count: number;
};

export type OnlinePriceStats = {
  min: number;
  max: number;
  histogram: OnlinePriceHistogramBucket[];
};

export type FilterStats = {
  languages: LanguageWithCount[];
  categories: CategoryWithCount[];
  experience: ExperienceRange[];
  cities: string[];
  

  // ✅ NEW (din backend: filter_stats.ratings)
  ratings?: RatingWithCount[];
  /** Price range and distribution for active online (video) consultations. */
  online_price?: OnlinePriceStats | null;
};

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
  filter_stats?: FilterStats;
};

// ============================================
// Types pentru UI Carousel (Home page)
// ============================================

export type CategoryDisplay = {
  visible: string[];
  remainingCount: number;
};

export type LawyerCardUI = {
  id: UUID;
  name: string;
  address: string;
  isVerified: boolean;
  categories: CategoryDisplay;
  hasVideoConsultation: boolean;
  hasServices: boolean;
  price: string | null;
  imageUrl: string;
  href: string;
  phone: string | null;

  // ✅ Rating (aliniat cu PublicLawyerCard)
  avg_rating: string | null;
  reviews_count: number;

  /** True dacă profilul a fost creat în ultimele 90 de zile (badge „Neu auf Juravia”) */
  isNewToJuravia: boolean;
};

// === Extra types for public lawyer profile details ===

export type PublicVendorMedia = {
  id: UUID;
  title: string;
  description: string | null;
  file: string;
  file_type: string;
  created_at: string;
};

export type PublicVendorCertificate = {
  id: UUID;
  title: string;
  details: string | null;
  file: string;
  status: string;
  created_at: string;
};

export type PublicVendorService = {
  id: UUID;
  catalog_service_key: string | null;
  name: string;
  description: string | null;
  tags: string | null;
  price: string | null;
  pricing_type:
    | "fixed"
    | "from"
    | "hourly"
    | "range"
    | "percentage"
    | "ratg_ahk"
    | "on_request";
  currency: string;
  percentage_rate: string | null;
  percentage_basis: string | null;
  minimum_amount: string | null;
  maximum_amount: string | null;
  price_note: string;
  pricing: {
    type: PublicVendorService["pricing_type"];
    currency: string;
    amount: string | null;
    percentage_rate: string | null;
    percentage_basis: string | null;
    minimum_amount: string | null;
    maximum_amount: string | null;
    note: string;
  };
  image: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type PublicVendorServiceGroup = {
  /** Stable backend catalogue domain key. */
  key: string;
  label: string;
  /** Icon key from the backend catalogue; the public UI maps it to Lucide. */
  icon: string;
  services: PublicVendorService[];
};

/** @deprecated Legacy response shape retained while old profile clients roll out. */
export type PublicVendorServiceCategory = {
  id: UUID;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  services: PublicVendorService[];
};

export type PublicProfileVideoSource = "youtube" | "vimeo" | "mux";

/**
 * Raw public video item as returned by the lawyer profile API
 * (VendorVideoPublicSerializer). The API already filters to publicly displayable
 * videos (active + ready) and orders them by sort_order.
 */
export type PublicProfileVideo = {
  id: UUID;
  source_type: PublicProfileVideoSource;
  title: string;
  description: string | null;
  external_video_id: string | null;
  mux_playback_id: string | null;
  duration_seconds: number | null;
  embed_url: string | null;
  playback_url: string | null;
  thumbnail_url: string | null;
  custom_thumbnail_url: string | null;
  effective_thumbnail: string | null;
  thumbnail: string | null;
  sort_order: number;
};

export type PublicLawyerProfile = PublicLawyerCard & {
  bio: string | null;
  website: string | null;
  whatsapp: string | null;
  facebook: string | null;
  youtube: string | null;
  instagram: string | null;
  twitter: string | null;
  social_media_status: boolean;
  general_link: string | null;
  bar_association: string | null;
  /** True dacă avocatul poate primi plăți (Stripe Connect). Gate UI pentru
   *  consultația online-video; întâlnirile fizice nu depind de acest flag. */
  can_receive_payments: boolean;
  media: PublicVendorMedia[];
  certificates: PublicVendorCertificate[];
  /** Flat, active services — preserved for backwards-compatible consumers. */
  services: PublicVendorService[];
  /** Preferred public profile representation, grouped by backend catalogue domain. */
  service_groups: PublicVendorServiceGroup[];
  /** @deprecated Legacy profile clients may still rely on this field. */
  service_categories?: PublicVendorServiceCategory[];
  /** Public profile videos (optional — older responses may omit the field). */
  videos?: PublicProfileVideo[];
};

// ============================================
// Availability Types
// ============================================

export type AvailabilitySlot = {
  id: UUID;
  start_time: string;
  end_time: string;
  offering: {
    id: UUID;
    name: string;
    price_per_30min: string | number;
  };
  duration_minutes: number;
};

export type AvailabilityResponse = {
  date: string;
  is_available: boolean;
  total_slots: number;
  available_slots: AvailabilitySlot[];
};

// ============================================
// Voucher Types
// ============================================

export interface ApplyVoucherRequest {
  appointment_id: string;
  code: string;
}

export interface ApplyVoucherResponse {
  appointment_id: string;
  voucher_id: string;
  voucher_code: string;
  redemption_id: string;
  base_amount: string;
  discount_amount: string;
  final_amount: string;
  currency: string;
  client_secret: string | null;
}

export interface TopCityLawyerDTO {
  lawyer_id: string;
  lawyer_business_name: string;
  lawyer_slug: string;
  lawyer_avatar_url: string | null;

  city_label: string;
  city_key: string;

  review_count: number;
  avg_rating: string;
  bayes_score: string;

  last_review_at: string;
  computed_at: string;
  window_days: number;
}
