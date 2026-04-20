'use client';

import { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import MobileStickyBar from './MobileStickyBar';
import MobileBookingWidget from '../booking/MobileBookingWidget';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PublicLawyerProfile } from '@/lib/services/lawyers/types';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
// ✅ 1. Importăm iconițele necesare pentru designul custom
import { LockKeyhole, X } from 'lucide-react';

interface MobileBookingSheetWrapperProps {
  lawyer: PublicLawyerProfile;
}

export default function MobileBookingSheetWrapper({
  lawyer,
}: MobileBookingSheetWrapperProps) {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const offerings = useMemo(() => {
    if (!lawyer.service_categories) return [];
    
    return lawyer.service_categories
      .flatMap(cat => cat.services || [])
      .filter(service => service.is_active)
      .map(service => ({
        id: service.id,
        duration_minutes: 30,
        price: typeof service.price === 'string' 
          ? parseFloat(service.price.replace(',', '.')) 
          : (Number(service.price) || 0),
      }));
  }, [lawyer.service_categories]);

  // ✅ 2. Funcția actualizată cu Toast Custom Informativ
  const handleOpenBooking = () => {
    if (!isAuthenticated) {
      // Folosim toast.custom pentru un design complet personalizat
      toast.custom((t) => (
        <div className="w-full flex items-start gap-4 bg-white p-5 rounded-xl shadow-xl border border-gray-100 relative mx-auto max-w-[95vw]">
          {/* Icon Wrapper - Un lacăt stilizat */}
          <div className="shrink-0 p-3 bg-neutral-50 rounded-full border border-neutral-100">
            <LockKeyhole className="w-5 h-5 text-neutral-900" strokeWidth={1.5} />
          </div>

          {/* Text Content */}
          <div className="flex-1 pt-1 pr-4">
            <h3 className="text-[0.925rem] font-semibold text-gray-900 leading-none mb-2">
              Anmeldung erforderlich
            </h3>
            <p className="text-sm text-gray-500 leading-snug">
              Um eine Beratung bei {lawyer.business_name} zu buchen, melden Sie sich bitte in Ihrem Konto an.
            </p>
          </div>

          {/* Close Button - X mic în colț */}
          <button
            onClick={() => toast.dismiss(t)}
            className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors"
            aria-label="Benachrichtigung schließen"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ), {
        duration: 5000, // Stă pe ecran 5 secunde
        position: 'top-center', // Apare sus pe mobil, e mai vizibil
      });

      return; // STOP
    }

    setIsDialogOpen(true);
  };

  const handleContinue = useCallback((date: string, time: string, offeringId: string) => {
    const selectedOffering = offerings.find(o => o.id === offeringId);
    const finalPrice = selectedOffering ? selectedOffering.price : (Number(lawyer.price_from) || 0);

    const params = new URLSearchParams({
      date,
      time,
      offering_id: offeringId,
      duration_minutes: '30',
      price_per_30min: String(finalPrice),
    });
    
    const targetUrl = `/beratung/${lawyer.lawyer_id}?${params.toString()}`;
    router.push(targetUrl);
    
    setTimeout(() => {
      setIsDialogOpen(false);
    }, 400);

  }, [offerings, lawyer.lawyer_id, lawyer.price_from, router]);

  return (
    <>
      <MobileStickyBar 
        phone={lawyer.phone || ""}
        onBookingClick={handleOpenBooking}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent 
          className="w-screen h-dvh max-w-none m-0 p-0 rounded-none border-none flex flex-col bg-white z-9999"
        >
          <DialogHeader className="shrink-0 px-4 py-4 border-b border-gray-100 bg-white">
            <DialogTitle className="text-lg font-semibold text-text-primary">
              Beratung buchen
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto overscroll-contain">
            <div className="px-4 pt-4 pb-32"> 
              <MobileBookingWidget
                lawyerId={lawyer.lawyer_id}
                offerings={offerings} 
                onContinue={handleContinue}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
