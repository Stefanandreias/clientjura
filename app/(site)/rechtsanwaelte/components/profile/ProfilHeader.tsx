// app/(site)/avocati/components/profile/ProfilHeader.tsx
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CategoryMini, LanguageMini } from "@/lib/services/lawyers/types";
import { OnlineStatus } from "./OnlineStatus";
import { AddressLink } from "./AddressLink";
import { ShareModal } from "./ShareModal";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { PhoneRevealButton } from "../ui/PhoneRevealButton";

// ============================================
// PROPS TYPE
// ============================================
export interface ProfilHeaderProps {
  lawyer_id: string;
  slug: string;
  business_name: string;
  avatar_url: string | null;
  address: string | null;
  website: string | null;
  whatsapp: string | null;
  phone: string | null;
  years_of_experience: string | null;
  kyc_status: string;
  legal_verified: boolean;
  categories?: CategoryMini[];
  languages?: LanguageMini[];
  bar_association: string | null;
}

// ============================================
// CONSTANTS
// ============================================
const MAX_VISIBLE_CATEGORIES = 3;
const DEFAULT_LANGUAGE_ICON = "/assets/flags/default.png";

// ============================================
// COMPONENT
// ============================================
export default function ProfilHeader({
  lawyer_id,
  slug,
  business_name,
  avatar_url,
  address,
  website,
  whatsapp,
  phone,
  years_of_experience,
  kyc_status,
  legal_verified,
  categories = [],
  languages = [],
  bar_association,
}: ProfilHeaderProps) {
  // Derived values
  const isVerified = kyc_status === "verified" || legal_verified;
  const visibleCategories = categories.slice(0, MAX_VISIBLE_CATEGORIES);
  const remainingCategoriesCount = Math.max(0, categories.length - MAX_VISIBLE_CATEGORIES);

  // Format website for display (remove protocol)
  const displayWebsite = website?.replace(/^https?:\/\//, "").replace(/\/$/, "") || null;

  return (
    <section className="flex flex-col md:flex-row gap-4 md:gap-4 items-start pb-4 border-b border-[#DDDDDD]">
      
      {/* 1. AVATAR SECTION */}
      <div className="relative shrink-0 w-full md:w-47.5">
        <div className="w-full aspect-video md:aspect-190/211 rounded-xl overflow-hidden shadow-sm border border-gray-200 bg-gray-50 relative">
          {avatar_url && (
            <Image
              src={avatar_url}
              alt={business_name}
              fill
              className="object-cover"
              style={{ objectPosition: "top" }}
              priority
              sizes="(max-width: 768px) 100vw, 190px"
            />
          )}
        </div>
        
        {/* Online Badge - Real-time via Pusher */}
        <OnlineStatus lawyerId={lawyer_id} />
      </div>

      {/* 2. INFO SECTION */}
      <div className="flex-1 w-full py-1"> 
        {/* ROW 1: NAME + ACTIONS */}
        <div className="flex justify-between items-start w-full mb-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-2xl font-bold text-[#222222] tracking-tight">
                {business_name}
              </h1>
              {isVerified && (
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="#0064e0" 
                  width="20" 
                  height="20" 
                  viewBox="0 0 84 84"
                  aria-label="Profil verificat"
                >
                  <path d="m50.4.47c1.79-.97,4.02-.37,5.08,1.36l4.99,8.17,9.57.24c2.03.05,3.67,1.69,3.72,3.72l.24,9.57,8.17,4.99c1.74,1.06,2.34,3.3,1.36,5.08l-4.58,8.4,4.58,8.4c.97,1.79.37,4.02-1.36,5.08l-8.17,4.99-.24,9.57c-.05,2.03-1.69,3.67-3.72,3.72l-9.57.24-4.99,8.17c-1.06,1.74-3.3,2.34-5.08,1.36l-8.4-4.58-8.4,4.58c-1.79.97-4.02.37-5.08-1.36l-4.99-8.17-9.57-.24c-2.03-.05-3.67-1.69-3.72-3.72l-.24-9.57-8.17-4.99c-1.74-1.06-2.34-3.3-1.36-5.08l4.58-8.4L.47,33.6c-.97-1.79-.37-4.02,1.36-5.08l8.17-4.99.24-9.57c.05-2.03,1.69-3.67,3.72-3.72l9.57-.24L28.51,1.83c1.06-1.74,3.3-2.34,5.08-1.36l8.4,4.58L50.4.47Zm9.31,34.92c1.62-1.35,1.84-3.76.49-5.38-1.35-1.62-3.76-1.84-5.38-.49l-.26.21c-6.64,5.54-12.84,11.59-18.52,18.1l-6.62-6.62c-1.49-1.49-3.91-1.49-5.4,0-1.49,1.49-1.49,3.91,0,5.4l9.55,9.55c.76.76,1.8,1.16,2.87,1.11,1.07-.05,2.07-.55,2.76-1.37l.21-.26c6.06-7.27,12.77-13.98,20.04-20.04l.26-.21Z" />
                </svg>
              )}
            </div>
            {address && (
              <div className="flex text-sm font-medium text-focus items-start gap-3">
                <AddressLink address={address} />
              </div>
            )}
          </div>

          {/* RIGHT: Share & Favorite Buttons */}
          {/* RIGHT: Share & Favorite Buttons */}
          <div className="flex items-center gap-1 shrink-0 pl-2">
            
            {/* MOBILE: Share */}
            <ShareModal lawyer={{ business_name, avatar_url, address, slug }}>
              <button 
                className="md:hidden p-2 rounded-full hover:bg-gray-100 transition-colors border border-transparent"
                aria-label="Distribuie"
              >
                <svg 
                  viewBox="0 0 32 32" 
                  xmlns="http://www.w3.org/2000/svg" 
                  className="w-5 h-5 fill-none stroke-current stroke-2 text-[#222]"
                >
                  <path d="m27 18v9c0 1.1046-.8954 2-2 2h-18c-1.10457 0-2-.8954-2-2v-9m11-15v21m-10-11 9.2929-9.29289c.3905-.39053 1.0237-.39053 1.4142 0l9.2929 9.29289" />
                </svg>
              </button>
            </ShareModal>

            {/* MOBILE: Favorite */}
            <FavoriteButton 
              lawyerId={lawyer_id} 
              lawyerName={business_name} 
              variant="profile-mobile" 
            />

            {/* DESKTOP: Share */}
            {/* DESKTOP: Share */}
            <ShareModal lawyer={{ business_name, avatar_url, address, slug }}>
              <button className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-full hover:bg-gray-100 cursor-pointer transition-colors text-sm font-medium text-[#222]">
                <svg 
                  viewBox="0 0 32 32" 
                  xmlns="http://www.w3.org/2000/svg" 
                  className="h-4 w-4 fill-none stroke-current stroke-2 text-[#222]"
                >
                  <path d="m27 18v9c0 1.1046-.8954 2-2 2h-18c-1.10457 0-2-.8954-2-2v-9m11-15v21m-10-11 9.2929-9.29289c.3905-.39053 1.0237-.39053 1.4142 0l9.2929 9.29289" />
                </svg>
                Distribuie
              </button>
            </ShareModal>

            {/* DESKTOP: Favorite */}
            <FavoriteButton 
              lawyerId={lawyer_id} 
              lawyerName={business_name} 
              variant="profile" 
            />
          </div>
        </div>

        {/* ROW 2: PRACTICE AREAS (Categories) */}
        {visibleCategories.length > 0 && (
          <div className="flex items-center mb-2.5 gap-1 text-sm text-placeholder flex-wrap">
            {visibleCategories.map((category: CategoryMini, index: number) => (
              <span key={category.id} className="flex items-center gap-1">
                <span>{category.title}</span>
                {index < visibleCategories.length - 1 && (
                  <span className="w-1 h-1 rounded-full bg-placeholder" />
                )}
              </span>
            ))}
            {remainingCategoriesCount > 0 && (
              <Badge
                className="h-5 cursor-help min-w-5 rounded-full px-1.5 font-mono tabular-nums ml-1"
                variant="outline"
                title={categories
                  .slice(MAX_VISIBLE_CATEGORIES)
                  .map((c: CategoryMini) => c.title)
                  .join(", ")}
              >
                {remainingCategoriesCount}+
              </Badge>
            )}
          </div>
        )}

        {/* ROW 3: LANGUAGES */}
        {languages.length > 0 && (
          <div className="flex w-full flex-wrap mb-2.5 gap-2">
            {languages.map((language: LanguageMini) => (
              <Badge
                key={language.id}
                variant="outline"
                className="py-1.5 px-3 inline-flex text-text-primary bg-gray-100 items-center gap-2"
              >
                <Image
                  src={language.icon_url || DEFAULT_LANGUAGE_ICON}
                  alt={language.name}
                  width={16}
                  height={16}
                  className="rounded-full object-cover"
                />
                <span>{language.name}</span>
              </Badge>
            ))}
          </div>
        )}

        {/* ROW 4: CONTACT INFO */}
        <div className="flex flex-col gap-2.5 text-sm text-[#222] mb-6">
          
          {/* Website */}
          {displayWebsite && (
            <div className="flex text-text-primary items-center gap-3">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="16" 
                viewBox="0 0 16 16" 
                aria-hidden="true"
              >
                <path d="M8 .25a7.77 7.77 0 0 1 7.75 7.78 7.75 7.75 0 0 1-7.52 7.72h-.25A7.75 7.75 0 0 1 .25 8.24v-.25A7.75 7.75 0 0 1 8 .25zm1.95 8.5h-3.9c.15 2.9 1.17 5.34 1.88 5.5H8c.68 0 1.72-2.37 1.93-5.23zm4.26 0h-2.76c-.09 1.96-.53 3.78-1.18 5.08A6.26 6.26 0 0 0 14.17 9zm-9.67 0H1.8a6.26 6.26 0 0 0 3.94 5.08 12.59 12.59 0 0 1-1.16-4.7l-.03-.38zm1.2-6.58-.12.05a6.26 6.26 0 0 0-3.83 5.03h2.75c.09-1.83.48-3.54 1.06-4.81zm2.25-.42c-.7 0-1.78 2.51-1.94 5.5h3.9c-.15-2.9-1.18-5.34-1.89-5.5h-.07zm2.28.43.03.05a12.95 12.95 0 0 1 1.15 5.02h2.75a6.28 6.28 0 0 0-3.93-5.07z" />
              </svg>
              <a 
                href={website?.startsWith("http") ? website : `https://${website}`} 
                target="_blank" 
                rel="noreferrer" 
                className="hover:underline underline-offset-4 decoration-gray-300"
              >
                {displayWebsite}
              </a>
            </div>
          )}

          {/* Experience */}
          {years_of_experience && (
            <div className="flex text-text-primary items-center gap-3">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="16" 
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M4.227 12.567.17 17.525a.75.75 0 0 0 .433 1.21l3.75.75-.565-.498 1.5 4.5a.75.75 0 0 0 1.346.163l3.944-6.258a.75.75 0 1 0-1.268-.8L5.364 22.85l1.347.163-1.5-4.5a.75.75 0 0 0-.565-.498l-3.75-.75.433 1.21 4.057-4.958a.75.75 0 0 0-1.16-.95zm14.386.95 4.057 4.958.433-1.21-3.75.75a.75.75 0 0 0-.565.498l-1.5 4.5 1.346-.163-3.944-6.258a.75.75 0 1 0-1.268.8l3.944 6.258a.75.75 0 0 0 1.346-.163l1.5-4.5-.565.498 3.75-.75a.75.75 0 0 0 .433-1.21l-4.057-4.958a.75.75 0 1 0-1.16.95M19.5 9a7.496 7.496 0 1 1-4.09-6.682.75.75 0 1 0 .68-1.336A8.996 8.996 0 1 0 21 9a.75.75 0 1 0-1.5 0m-2.03-4.28L12 10.19l-1.72-1.72a.75.75 0 1 0-1.06 1.06l1.72 1.72v.002a1.5 1.5 0 0 0 2.12-.002l5.47-5.47a.75.75 0 0 0-1.06-1.06" />
              </svg>
              <span>Experiență: {years_of_experience} ani</span>
            </div>
          )}

          {/* Phone (hidden on mobile) */}
          <PhoneRevealButton 
            lawyerId={lawyer_id}   // Folosește direct prop-ul primit
            phone={phone}          // Folosește direct prop-ul primit
            className="hidden md:flex" 
          />
        </div>
      </div>
    </section>
  );
}