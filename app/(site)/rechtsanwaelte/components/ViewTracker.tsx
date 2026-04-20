'use client';

import { useEffect, useRef } from 'react';
import { trackLawyerView } from '@/lib/services/lawyers';

interface ViewTrackerProps {
  lawyerId: string;
}

export function ViewTracker({ lawyerId }: ViewTrackerProps) {
  // Folosim un ref pentru a ține minte dacă am pornit tracking-ul
  const hasTracked = useRef(false);

  useEffect(() => {
    // 1. Verificăm imediat. Dacă e true, ieșim.
    if (hasTracked.current) return;

    // 2. SETĂM IMEDIAT PE TRUE (Sincron)
    // Astfel, a doua rulare din Strict Mode va vedea deja true și se va opri.
    hasTracked.current = true;

    const performTracking = async () => {
      try {
        await trackLawyerView(lawyerId);
        // console.log(`[ViewTracker] Request sent for ${lawyerId}`);
      } catch (error) {
        console.error('[ViewTracker] Failed:', error);
      }
    };

    performTracking();
  }, [lawyerId]);

  return null;
}