// app/(site)/avocati/components/profile/AddressLink.tsx
'use client';

import { MapPin } from "lucide-react";

interface AddressLinkProps {
  address: string;
}

export function AddressLink({ address }: AddressLinkProps) {
  const handleClick = () => {
    const encodedAddress = encodeURIComponent(address);
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
    window.open(googleMapsUrl, '_blank');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex text-sm font-medium text-focus items-center gap-1.5 hover:underline underline-offset-4 decoration-gray-300 cursor-pointer transition-colors"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px"><path d="M15 8.25a3 3 0 1 1-6 0 3 3 0 0 1 6 0m1.5 0a4.5 4.5 0 1 0-9 0 4.5 4.5 0 0 0 9 0M12 1.5a6.75 6.75 0 0 1 6.75 6.75c0 2.537-3.537 9.406-6.75 14.25-3.214-4.844-6.75-11.713-6.75-14.25A6.75 6.75 0 0 1 12 1.5M12 0a8.25 8.25 0 0 0-8.25 8.25c0 2.965 3.594 9.945 7 15.08a1.5 1.5 0 0 0 2.5 0c3.406-5.135 7-12.115 7-15.08A8.25 8.25 0 0 0 12 0"></path>
      </svg>
      <span>{address}</span>
    </button>
  );
}