// components/favorites/FavoriteButton.tsx
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useFavorites } from "@/lib/hooks/useFavorites";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";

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
          border border-transparent text-[#006ce4]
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
        ) : isCurrentlyFavorite ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="#d4111e"
            width="20"
            height="20"
            aria-hidden="true"
          >
            <path d="M23.31 6.21c-1.69-3.19-5.58-4.48-8.86-2.79-.6.3-1.1.7-1.59 1.1l-.9.8-.8-.8C9.67 3.03 7.58 2.33 5.49 2.73 3.4 3.03 1.71 4.32.71 6.21c-1.29 2.49-.8 5.48 1.19 7.47l9.36 9.66c.4.4 1 .4 1.39 0l9.36-9.56C24 11.79 24.6 8.7 23.3 6.21" />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="m12.45 22.33-9.48-9.98c-1.9-1.9-1.9-4.99 0-6.99 1.9-1.9 4.99-1.9 6.99 0l1.6 1.6c.3.3.8.3 1.1 0l1.6-1.6c1.9-1.9 4.99-1.9 6.99 0 1.9 1.9 1.9 4.99 0 6.99l-9.58 9.98h1.1-.3Zm-1 1.1c.3.3.8.3 1.1 0l9.58-9.98c2.49-2.49 2.49-6.59 0-9.08s-6.59-2.49-9.08 0l-1.6 1.6h1.1l-1.6-1.6c-2.49-2.49-6.59-2.49-9.08 0s-2.49 6.59 0 9.08z" />
          </svg>
        )}
      </button>
    );
  }

  // ========== PROFILE DESKTOP VARIANT — icon-only 48×48 ==========
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={handleClick}
            disabled={isLoading}
            aria-label="Speichern"
            className={`hidden md:flex h-12 w-12 items-center justify-center rounded-[4px] bg-transparent px-3 py-2 align-middle text-[#006ce4] transition-colors hover:bg-[#f5f5f5] ${
              isLoading ? "cursor-wait opacity-50" : "cursor-pointer"
            } ${className}`}
          >
            {isLoading ? (
              <Spinner size={20} />
            ) : isCurrentlyFavorite ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="#d4111e"
                width="20"
                height="20"
                aria-hidden="true"
              >
                <path d="M23.31 6.21c-1.69-3.19-5.58-4.48-8.86-2.79-.6.3-1.1.7-1.59 1.1l-.9.8-.8-.8C9.67 3.03 7.58 2.33 5.49 2.73 3.4 3.03 1.71 4.32.71 6.21c-1.29 2.49-.8 5.48 1.19 7.47l9.36 9.66c.4.4 1 .4 1.39 0l9.36-9.56C24 11.79 24.6 8.7 23.3 6.21" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="m12.45 22.33-9.48-9.98c-1.9-1.9-1.9-4.99 0-6.99 1.9-1.9 4.99-1.9 6.99 0l1.6 1.6c.3.3.8.3 1.1 0l1.6-1.6c1.9-1.9 4.99-1.9 6.99 0 1.9 1.9 1.9 4.99 0 6.99l-9.58 9.98h1.1-.3Zm-1 1.1c.3.3.8.3 1.1 0l9.58-9.98c2.49-2.49 2.49-6.59 0-9.08s-6.59-2.49-9.08 0l-1.6 1.6h1.1l-1.6-1.6c-2.49-2.49-6.59-2.49-9.08 0s-2.49 6.59 0 9.08z" />
              </svg>
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent className="rounded-[4px] bg-black px-2 py-1 text-[14px] text-white">
          Speichern
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
