'use client';

import { useEffect } from 'react';
import { pusherClient } from '@/lib/pusher/pusher-client'

interface PublicProfileTrackerProps {
  vendorSlug: string;
}

const PublicProfileTracker = ({ vendorSlug }: PublicProfileTrackerProps) => {
  useEffect(() => {
    if (!vendorSlug) return;

    // 1. Inițializează conexiunea (dacă nu e deja pornită)
    pusherClient.initialize();

    // 2. Ne abonăm la canalul acestui avocat
    // Asta va trimite semnalul către Dashboard-ul avocatului
    pusherClient.subscribeToVendor(vendorSlug);

    // 3. Cleanup: Când clientul iese de pe pagină, oprim tracking-ul
    return () => {
      pusherClient.unsubscribeFromVendor(vendorSlug);
    };
  }, [vendorSlug]);

  // Componenta este invizibilă, nu randează nimic vizual
  return null;
};

export default PublicProfileTracker;