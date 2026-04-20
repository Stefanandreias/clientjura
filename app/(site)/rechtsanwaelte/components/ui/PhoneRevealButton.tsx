'use client';

import { useState } from 'react';
import { trackLawyerPhoneClick } from '@/lib/services/lawyers';

interface PhoneRevealButtonProps {
  lawyerId: string;
  phone: string | null;
  className?: string;
}

export function PhoneRevealButton({ lawyerId, phone, className = '' }: PhoneRevealButtonProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  if (!phone) return null;

  // Transformă "0722123456" în "0722 XXX XXX"
  const getMaskedNumber = (fullNumber: string) => {
    const prefix = fullNumber.slice(0, 4);
    return `${prefix} XXX XXX`;
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isRevealed) return;

    e.preventDefault();
    
    // 1. Reveal vizual
    setIsRevealed(true);

    // 2. Tracking în background
    trackLawyerPhoneClick(lawyerId).catch((err) => 
      console.error("Phone tracking failed:", err)
    );
  };

  return (
    <div className={`flex text-text-primary items-center gap-3 ${className}`}>
      {/* Iconița SVG standard */}
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="16" 
        viewBox="0 0 24 24"
        className="fill-current" // Preia culoarea text-text-primary
        aria-hidden="true"
      >
        <path d="m14.662 23.038.012.007c2.46 1.566 5.71 1.21 7.792-.873l.774-.774a2.596 2.596 0 0 0 0-3.669l-3.26-3.26a2.596 2.596 0 0 0-3.67 0 1.093 1.093 0 0 1-1.546.002l-.001-.001-5.219-5.22a1.096 1.096 0 0 1 0-1.548 2.593 2.593 0 0 0 .002-3.666q0-.002-.002-.003L6.284.77a2.596 2.596 0 0 0-3.669 0l-.774.774A6.285 6.285 0 0 0 .982 9.36L1 9.386a50.7 50.7 0 0 0 13.62 13.625zm.798-1.27A49.2 49.2 0 0 1 2.244 8.55l-.005-.008a4.78 4.78 0 0 1 .662-5.938l.774-.774a1.096 1.096 0 0 1 1.549 0l3.26 3.264v.002a1.09 1.09 0 0 1 0 1.545 2.596 2.596 0 0 0 0 3.67l5.218 5.22.002.001a2.593 2.593 0 0 0 3.667-.002 1.096 1.096 0 0 1 1.548 0l3.26 3.26c.428.427.428 1.12 0 1.548l-.773.774a4.78 4.78 0 0 1-5.951.652l-.037-.022z" />
      </svg>

      <a 
        href={isRevealed ? `tel:${phone}` : "#"}
        onClick={handleClick}
        // Styling simplu: text-text-primary, fără culori la hover
        className="text-text-primary cursor-pointer font-medium hover:underline underline-offset-4 decoration-gray-300"
      >
        {isRevealed ? phone : getMaskedNumber(phone)}
      </a>
    </div>
  );
}