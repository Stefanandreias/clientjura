// components/favorites/FavoriteButton.tsx
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useFavorites } from "@/lib/hooks/useFavorites";
import { Button } from "@/components/ui/button";

interface FavoriteButtonProps {
  lawyerId: string;
  lawyerName: string;
  className?: string;
  variant?: "card" | "profile" | "profile-mobile";
}

export function FavoriteButton({
  lawyerId,
  lawyerName,
  className = "",
  variant = "card",
}: FavoriteButtonProps) {
  const router = useRouter();
  const { isFavorite, toggleFavorite, loadingId } = useFavorites();

  const isCurrentlyFavorite = isFavorite(lawyerId);
  const isLoading = loadingId === lawyerId;

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const wasFavorite = isCurrentlyFavorite;

    await toggleFavorite(lawyerId);

    if (wasFavorite) {
      toast("Aus Favoriten entfernt");
    } else {
      toast("In Favoriten gespeichert", {
        action: {
          label: "Wunschliste ansehen",
          onClick: () => router.push("/favorite"),
        },
      });
    }
  };

  // Spinner component
  const Spinner = ({ size = 16 }: { size?: number }) => (
    <svg
      className="animate-spin"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="#006ce4"
        strokeWidth="4"
        strokeDasharray="60"
        strokeDashoffset="20"
        strokeLinecap="round"
      />
    </svg>
  );

  // Heart icon component
  const HeartIcon = ({ filled, size = 16 }: { filled: boolean; size?: number }) => {
    if (filled) {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="#d4111e"
          width={size}
          height={size}
          className="transition-transform duration-200"
        >
          <path d="M23.31 6.21c-1.69-3.19-5.58-4.48-8.86-2.79-.6.3-1.1.7-1.59 1.1l-.9.8-.8-.8C9.67 3.03 7.58 2.33 5.49 2.73 3.4 3.03 1.71 4.32.71 6.21c-1.29 2.49-.8 5.48 1.19 7.47l9.36 9.66c.4.4 1 .4 1.39 0l9.36-9.56C24 11.79 24.6 8.7 23.3 6.21" />
        </svg>
      );
    }
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="#1a1a1a"
        viewBox="0 0 24 24"
        width={size}
        height={size}
      >
        <path d="m12.45 22.33-9.48-9.98c-1.9-1.9-1.9-4.99 0-6.99 1.9-1.9 4.99-1.9 6.99 0l1.6 1.6c.3.3.8.3 1.1 0l1.6-1.6c1.9-1.9 4.99-1.9 6.99 0 1.9 1.9 1.9 4.99 0 6.99l-9.58 9.98h1.1-.3Zm-1 1.1c.3.3.8.3 1.1 0l9.58-9.98c2.49-2.49 2.49-6.59 0-9.08s-6.59-2.49-9.08 0l-1.6 1.6h1.1l-1.6-1.6c-2.49-2.49-6.59-2.49-9.08 0s-2.49 6.59 0 9.08z" />
      </svg>
    );
  };

  // ========== CARD VARIANT ==========
  if (variant === "card") {
    return (
      <button
        onClick={handleClick}
        disabled={isLoading}
        className={`
          absolute top-3 right-3 z-10
          h-9 w-9 
          flex items-center justify-center
          bg-white/90 hover:bg-white
          rounded-full shadow-md
          transition-all duration-200
          ${isLoading ? "cursor-wait" : "cursor-pointer"}
          ${className}
        `}
        aria-label={
          isCurrentlyFavorite
            ? `${lawyerName} aus Favoriten entfernen`
            : `${lawyerName} zu Favoriten hinzufügen`
        }
      >
        {isLoading ? <Spinner /> : <HeartIcon filled={isCurrentlyFavorite} />}
      </button>
    );
  }

  // ========== PROFILE MOBILE VARIANT ==========
  if (variant === "profile-mobile") {
    return (
      <button
        onClick={handleClick}
        disabled={isLoading}
        className={`
          md:hidden p-2 rounded-full 
          hover:bg-gray-100 transition-colors 
          border border-transparent
          ${isLoading ? "cursor-wait opacity-50" : "cursor-pointer"}
          ${className}
        `}
        aria-label={
          isCurrentlyFavorite
            ? `${lawyerName} aus Favoriten entfernen`
            : `${lawyerName} zu Favoriten hinzufügen`
        }
      >
        {isLoading ? (
          <Spinner size={20} />
        ) : (
          <svg
            viewBox="0 0 32 32"
            xmlns="http://www.w3.org/2000/svg"
            className={`w-5 h-5 stroke-[2.5] transition-colors ${
              isCurrentlyFavorite
                ? "fill-red-500 stroke-red-500"
                : "fill-none stroke-current text-[#222]"
            }`}
          >
            <path d="m15.9998 28.6668c7.1667-4.8847 14.3334-10.8844 14.3334-18.1088 0-1.84951-.6993-3.69794-2.0988-5.10877-1.3996-1.4098-3.2332-2.11573-5.0679-2.11573-1.8336 0-3.6683.70593-5.0668 2.11573l-2.0999 2.11677-2.0988-2.11677c-1.3995-1.4098-3.2332-2.11573-5.06783-2.11573-1.83364 0-3.66831.70593-5.06683 2.11573-1.39955 1.41083-2.09984 3.25926-2.09984 5.10877 0 7.2244 7.16667 13.2241 14.3333 18.1088z" />
          </svg>
        )}
      </button>
    );
  }

  // ========== PROFILE DESKTOP VARIANT ==========
  return (
    <Button
      variant="ghost"
      onClick={handleClick}
      disabled={isLoading}
      className={`
        hidden md:inline-flex p-0 
        hover:bg-transparent h-auto ml-1 group
        ${isLoading ? "cursor-wait opacity-50" : ""}
        ${className}
      `}
    >
      <div className="inline-flex items-center gap-2 h-9 px-3 rounded-full hover:bg-gray-100 cursor-pointer transition-colors text-sm font-medium text-[#222]">
        {isLoading ? (
          <Spinner size={14} />
        ) : (
          <svg
            viewBox="0 0 32 32"
            xmlns="http://www.w3.org/2000/svg"
            className={`h-3.5 w-3.5 stroke-[2.5] transition-colors ${
              isCurrentlyFavorite
                ? "fill-red-500 stroke-red-500"
                : "fill-none stroke-current text-current group-hover:text-[#222]"
            }`}
          >
            <path d="m15.9998 28.6668c7.1667-4.8847 14.3334-10.8844 14.3334-18.1088 0-1.84951-.6993-3.69794-2.0988-5.10877-1.3996-1.4098-3.2332-2.11573-5.0679-2.11573-1.8336 0-3.6683.70593-5.0668 2.11573l-2.0999 2.11677-2.0988-2.11677c-1.3995-1.4098-3.2332-2.11573-5.06783-2.11573-1.83364 0-3.66831.70593-5.06683 2.11573-1.39955 1.41083-2.09984 3.25926-2.09984 5.10877 0 7.2244 7.16667 13.2241 14.3333 18.1088z" />
          </svg>
        )}
        {isCurrentlyFavorite ? "Gespeichert" : "Speichern"}
      </div>
    </Button>
  );
}