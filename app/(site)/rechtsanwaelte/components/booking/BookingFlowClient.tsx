'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { X } from 'lucide-react';

import { TokenStorage } from '@/lib/cookies/token-storage';
import {
  createAppointment,
  generateIdempotencyKey,
  formatStartDateTime,
} from '@/lib/services/lawyers/appointment';
import { formatViennaTime } from '@/lib/services/lawyers/vienna-time';

import Step1Details from './Step1Details';
import Step2Payment from './Step2Payment';
import BookingSummaryCard from './BookingSummaryCard';
import DateSelectionModal from './DateSelectionModal';
import LoadingOverlay from './LoadingOverlay';

interface ClientProps {
  lawyer: any;
  bookingDetails: {
    date: string;
    time: string;
    basePrice: number;
    lawyerId: string;
    offeringId: string;
    durationMinutes: number;
  };
}

interface OfferingType {
  id: string;
  type: 'physical' | 'audio' | 'video';
  type_display: string;
  is_free: boolean;
  is_active: boolean;
  price_for_30min: string | number;
  price_for_60min: string | number; 
}

// SessionStorage keys
const STORAGE_KEY = 'booking_flow_state';

interface BookingFlowState {
  step: number;
  serviceType: 'physical' | 'online';
  selectedDate: string;
  selectedTime: string;
  bookingNotes: string;
  selectedOfferingTypeId: string | null;
  appointmentId: string | null;
  clientSecret: string | null;
  expiresAt: string | null; // ISO string
  stripeAccountId: string | null; // Stripe Connect — cont conectat pentru Direct Charge
  lawyerId: string;
  // --- NOU PENTRU VOUCHER ---
  discountData?: { amount: number; final: number; code: string; } | null;
}

export default function BookingFlowClient({ lawyer, bookingDetails }: ClientProps) {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [offeringTypes, setOfferingTypes] = useState<OfferingType[]>([]);
  const [offeringTypesLoading, setOfferingTypesLoading] = useState(true);
  
  // UI States
  const [step, setStep] = useState(1);
  const [serviceType, setServiceType] = useState<'physical' | 'online'>('online');
  const [selectedDate, setSelectedDate] = useState(bookingDetails.date);
  const [selectedTime, setSelectedTime] = useState(bookingDetails.time);
  const [bookingNotes, setBookingNotes] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Payment states (for online appointments)
  const [selectedOfferingTypeId, setSelectedOfferingTypeId] = useState<string | null>(null);
  const [restoredPaymentData, setRestoredPaymentData] = useState<{
    appointmentId: string;
    clientSecret: string;
    expiresAt: Date;
    stripeAccountId?: string;
  } | null>(null);

  // --- NOU PENTRU VOUCHER ---
  const [discountData, setDiscountData] = useState<{ amount: number; final: number; code: string; } | null>(null);

  // Disponibilitatea plăților online (Stripe Connect). Dacă avocatul nu poate
  // primi plăți, consultația online-video nu este disponibilă. Întâlnirile
  // fizice (gratuite) NU depind de acest flag.
  const canReceivePayments = Boolean(lawyer?.can_receive_payments);
  const hasPhysicalType = offeringTypes.some(
    (ot) => ot.type === 'physical' && ot.is_active
  );

  // Modificat calculul prețului pentru a ține cont de reducere
  const basePrice = serviceType === 'physical' ? 0 : bookingDetails.basePrice;
  const currentPrice = discountData ? discountData.final : basePrice;

  // Dacă online-video devine indisponibil (avocatul nu poate primi plăți) și
  // este selectat în prezent, comutăm automat la „In der Kanzlei" dacă există.
  useEffect(() => {
    if (offeringTypesLoading) return;
    if (!canReceivePayments && serviceType === 'online' && hasPhysicalType) {
      setServiceType('physical');
    }
  }, [offeringTypesLoading, canReceivePayments, serviceType, hasPhysicalType]);

  // --- STORAGE HELPERS ---
  
  const saveState = (overrides?: Partial<BookingFlowState>) => {
    if (typeof window === 'undefined') return;
    
    const state: BookingFlowState = {
      step,
      serviceType,
      selectedDate,
      selectedTime,
      bookingNotes,
      selectedOfferingTypeId,
      appointmentId: restoredPaymentData?.appointmentId || null,
      clientSecret: restoredPaymentData?.clientSecret || null,
      expiresAt: restoredPaymentData?.expiresAt?.toISOString() || null,
      stripeAccountId: restoredPaymentData?.stripeAccountId || null,
      lawyerId: bookingDetails.lawyerId,
      discountData, // --- NOU PENTRU VOUCHER ---
      ...overrides,
    };
    
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      console.log('[BookingFlow] State saved to sessionStorage');
    } catch (error) {
      console.error('[BookingFlow] Failed to save state:', error);
    }
  };

  const loadState = (): BookingFlowState | null => {
    if (typeof window === 'undefined') return null;
    
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (!stored) return null;
      
      const state: BookingFlowState = JSON.parse(stored);
      
      // Validate state is for same lawyer
      if (state.lawyerId !== bookingDetails.lawyerId) {
        console.log('[BookingFlow] State is for different lawyer, clearing');
        clearState();
        return null;
      }
      
      // Check if expired
      if (state.expiresAt) {
        const expiryDate = new Date(state.expiresAt);
        if (new Date() >= expiryDate) {
          console.log('[BookingFlow] Stored state has expired, clearing');
          clearState();
          return null;
        }
      }
      
      console.log('[BookingFlow] State loaded from sessionStorage');
      return state;
    } catch (error) {
      console.error('[BookingFlow] Failed to load state:', error);
      return null;
    }
  };

  const clearState = () => {
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.removeItem(STORAGE_KEY);
      console.log('[BookingFlow] State cleared from sessionStorage');
    } catch (error) {
      console.error('[BookingFlow] Failed to clear state:', error);
    }
  };

  // --- RESTORE STATE ON MOUNT ---
  
  useEffect(() => {
    const storedState = loadState();
    
    if (storedState) {
      console.log('[BookingFlow] Restoring state from sessionStorage:', storedState);
      
      // Restore basic state
      setStep(storedState.step);
      setServiceType(storedState.serviceType);
      setSelectedDate(storedState.selectedDate);
      setSelectedTime(storedState.selectedTime);
      setBookingNotes(storedState.bookingNotes);
      setSelectedOfferingTypeId(storedState.selectedOfferingTypeId);
      
      // --- NOU PENTRU VOUCHER ---
      if (storedState.discountData) setDiscountData(storedState.discountData);
      
      // Restore payment data if in Step 2
      if (storedState.step === 2 && storedState.appointmentId && storedState.clientSecret && storedState.expiresAt) {
        setRestoredPaymentData({
          appointmentId: storedState.appointmentId,
          clientSecret: storedState.clientSecret,
          expiresAt: new Date(storedState.expiresAt),
          stripeAccountId: storedState.stripeAccountId || undefined,
        });
      }
    }
  }, []); // Run once on mount
  
  // --- SAVE STATE WHEN IT CHANGES ---
  
  useEffect(() => {
    // Don't save on initial mount
    if (step === 1 && !restoredPaymentData) return;
    
    saveState();
  }, [step, serviceType, selectedDate, selectedTime, bookingNotes, selectedOfferingTypeId, restoredPaymentData, discountData]); // --- Adăugat discountData la dependențe ---
  
  // --- EXISTING USE EFFECTS ---
  
  // Sync with URL params when they change
  useEffect(() => {
    const urlDate = searchParams.get('date');
    const urlTime = searchParams.get('time');
    
    const dateChanged = urlDate && urlDate !== selectedDate;
    const timeChanged = urlTime && urlTime !== selectedTime;
    
    if (dateChanged || timeChanged) {
      if (urlDate) setSelectedDate(urlDate);
      if (urlTime) setSelectedTime(urlTime);
      
      if (step === 2) {
        console.log('[BookingFlow] Date/time changed while in Step2, resetting to Step1');
        setStep(1);
        setSelectedOfferingTypeId(null);
        setRestoredPaymentData(null);
        setDiscountData(null); // --- NOU PENTRU VOUCHER (resetăm dacă schimbă ora) ---
        clearState(); // Clear stored state
      }
    }
  }, [searchParams, selectedDate, selectedTime, step]);
  
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      clearState(); // Clear state on logout
      const redirectUrl = lawyer?.slug ? `/anwalt/${lawyer.slug}` : '/rechtsanwaelte';
      router.push(redirectUrl);
    }
  }, [authLoading, isAuthenticated, router, lawyer?.slug]);
  
  useEffect(() => {
    const fetchOfferingTypes = async () => {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, '');
        const token = TokenStorage.getAccessToken();
        const headers: HeadersInit = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const response = await fetch(
          `${apiBase}/api/public/offerings/${bookingDetails.offeringId}/offering-types/`,
          { method: 'GET', headers: headers }
        );
        
        if (!response.ok) throw new Error('Failed to fetch offering types');
        
        const data = await response.json();
        const results = Array.isArray(data) ? data : (data.results || []);
        setOfferingTypes(results);
      } catch (error) {
        console.error('Error:', error);
        toast.error('Die Servicedetails konnten nicht geladen werden.');
      } finally {
        setOfferingTypesLoading(false);
      }
    };
    fetchOfferingTypes();
  }, [bookingDetails.offeringId]);
  
  // --- HANDLERS ---
  
  const handleDateChange = (newDate: string, newTime: string) => {
    setIsLoading(true);
    setTimeout(() => {
        setSelectedDate(newDate);
        setSelectedTime(newTime);
        setIsModalOpen(false);
        setIsLoading(false);
    }, 600);
  };

  const handleNext = async () => {
    setIsLoading(true);
    
    try {
      // Guard: online-video nu este disponibil dacă avocatul nu poate primi plăți
      if (serviceType === 'online' && !canReceivePayments) {
        toast.error('Online-Video ist für diesen Anwalt nicht verfügbar.');
        setIsLoading(false);
        return;
      }

      const targetType = serviceType === 'physical' ? 'physical' : 'video';
      const matchingOfferingType = offeringTypes.find(ot => ot.type === targetType && ot.is_active);
      
      if (!matchingOfferingType) {
        toast.error(`Der Beratungstyp ${targetType} ist nicht verfügbar`);
        setIsLoading(false);
        return;
      }
      
      if (!user?.id) {
        toast.error('Authentifizierungsfehler');
        setIsLoading(false);
        return;
      }
      
      if (serviceType === 'physical') {
        // PHYSICAL - Create appointment immediately
        const idempotencyKey = generateIdempotencyKey(String(user.id), bookingDetails.lawyerId);
        const startDateTime = formatStartDateTime(selectedDate, selectedTime);
        
        const response = await createAppointment({
          lawyer_id: bookingDetails.lawyerId,
          offering_type_id: matchingOfferingType.id,
          start_datetime: startDateTime,
          duration_minutes: bookingDetails.durationMinutes as 30 | 60,
          notes: bookingNotes || undefined,
          idempotency_key: idempotencyKey,
        });
        
        // Clear state on success
        clearState();
        
        // Redirect to success. Pass appointment_id so the confirmation page can
        // offer the optional post-booking documents upload (Azure attachments).
        const params = new URLSearchParams({
            date: selectedDate,
            time: selectedTime,
            type: 'physical',
            appointment_id: response.appointment.id,
        });
        router.push(`/beratung/bestaetigung?${params.toString()}`);
        
      } else {
        // ONLINE - Just go to Step2
        setSelectedOfferingTypeId(matchingOfferingType.id);
        setStep(2);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (error: any) {
      console.error('Appointment creation failed:', error);
      
      let displayMessage = error.message || 'Unbekannter Fehler';
      
      if (error.details && error.details.start_datetime) {
        let validationMessage = Array.isArray(error.details.start_datetime) 
          ? error.details.start_datetime[0] 
          : error.details.start_datetime;
        
        const timePattern = /(\d{2}:\d{2})/g;
        validationMessage = validationMessage.replace(timePattern, (match: string) => {
          try {
            // Orele din mesajul DRF sunt UTC → le afișăm pe ceasul Vienei,
            // nu pe fusul vizitatorului
            const [hours, minutes] = match.split(':').map(Number);
            const utcDate = new Date();
            utcDate.setUTCHours(hours, minutes, 0, 0);
            return formatViennaTime(utcDate, 'de-AT', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            });
          } catch {
            return match;
          }
        });
        
        toast.custom((t) => (
          <div className="w-full max-w-105 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-orange-200 overflow-hidden relative pointer-events-auto p-5 flex gap-4 animate-in slide-in-from-top-2 fade-in duration-300">
              <button 
                  onClick={() => toast.dismiss(t)}
                  className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors p-1"
              >
                  <X className="w-4 h-4" />
              </button>
              <div className="shrink-0">
                  <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white text-xl font-bold shadow-sm">
                      ⚠
                  </div>
              </div>
              <div className="flex-1 pt-0.5">
                  <h3 className="text-base font-bold text-[#1a1a1a] mb-1 leading-tight">
                      Bestehender Termin
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed mb-3">
                      {validationMessage}
                  </p>
                  <button 
                      onClick={() => {
                          toast.dismiss(t);
                          setIsModalOpen(true);
                      }}
                      className="text-sm font-semibold text-orange-600 hover:text-orange-700 hover:bg-orange-50 px-2 py-1 -ml-2 rounded transition-colors"
                  >
                      Andere Uhrzeit wählen &rarr;
                  </button>
              </div>
          </div>
        ), {
          duration: 8000,
          position: 'top-center'
        });
        
      } else if (
          displayMessage.includes("Lawyer already has an appointment") || 
          displayMessage.includes("already booked")
      ) {
          toast.custom((t) => (
            <div className="w-full max-w-100 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 overflow-hidden relative pointer-events-auto p-5 flex gap-4 animate-in slide-in-from-top-2 fade-in duration-300">
                <button 
                    onClick={() => toast.dismiss(t)}
                    className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors p-1"
                >
                    <X className="w-4 h-4" />
                </button>
                <div className="shrink-0">
                    <div className="w-10 h-10 rounded-full bg-[#c3281e] flex items-center justify-center text-white text-xl font-bold shadow-sm">
                        !
                    </div>
                </div>
                <div className="flex-1 pt-0.5">
                    <h3 className="text-base font-bold text-[#1a1a1a] mb-1 leading-tight">
                        Versuchen wir es noch einmal
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed mb-3">
                        Bei der Verarbeitung der Buchung ist ein Fehler aufgetreten. Dieses Zeitfenster wurde gerade belegt.
                    </p>
                    <button 
                        onClick={() => {
                            toast.dismiss(t);
                            setIsModalOpen(true);
                        }}
                        className="text-sm font-semibold text-[#c3281e] hover:text-[#a62219] hover:bg-red-50 px-2 py-1 -ml-2 rounded transition-colors"
                    >
                        Andere Uhrzeit wählen &rarr;
                    </button>
                </div>
            </div>
          ), {
            duration: 8000,
            position: 'top-center'
          });
      } else {
          toast.error('Buchung fehlgeschlagen', { description: displayMessage });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentDataCreated = (data: { appointmentId: string; clientSecret: string; expiresAt: Date; stripeAccountId?: string }) => {
    setRestoredPaymentData(data);
    // State will be auto-saved by useEffect
  };

  const handlePaymentSuccess = () => {
    // Clear state on successful payment
    clearState();
  };

  if (authLoading || offeringTypesLoading) return <LoadingOverlay />;
  if (!user) return <LoadingOverlay />;
  
  if (offeringTypes.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-100">
         <p className="text-error">Fehler beim Laden der Angebote.</p>
      </div>
    );
  }

  const userForComponents = {
    id: user.id,
    firstName: user.first_name || '',
    lastName: user.last_name || '',
    email: user.email || '',
    phone: user.phone_number || '',
  };

  return (
    <>
      {isLoading && (
        <LoadingOverlay 
          title={serviceType === 'physical' ? 'Wird verarbeitet...' : 'Details werden geprüft...'}
          message={serviceType === 'physical' ? 'Wir bestätigen Ihren Termin' : 'Einen Moment – wir bereiten Ihre Auswahl vor'}
        />
      )}
      
      <div className="flex flex-col lg:flex-row gap-8 items-start relative z-10">
          <div className="w-full lg:flex-1 order-2 lg:order-1">
              {step === 1 ? (
                  <Step1Details
                    user={userForComponents}
                    serviceType={serviceType}
                    setServiceType={setServiceType}
                    bookingNotes={bookingNotes}
                    setBookingNotes={setBookingNotes}
                    videoPrice={bookingDetails.basePrice}
                    videoDisabled={!canReceivePayments}
                    onNext={handleNext}
                  />
              ) : (
                  <Step2Payment 
                    onBack={() => {
                      setStep(1);
                      setRestoredPaymentData(null);
                      clearState();
                    }}
                    price={currentPrice}
                    lawyerSlug={lawyer.slug}
                    appointmentData={{
                      lawyerId: bookingDetails.lawyerId,
                      offeringTypeId: selectedOfferingTypeId!,
                      date: selectedDate,
                      time: selectedTime,
                      durationMinutes: bookingDetails.durationMinutes,
                      notes: bookingNotes,
                      userId: String(user!.id),
                    }}
                    restoredPaymentData={restoredPaymentData}
                    onPaymentDataCreated={handlePaymentDataCreated}
                    onPaymentSuccess={handlePaymentSuccess}
                    // --- NOU PENTRU VOUCHER ---
                    onDiscountApplied={(amount, final, code) => setDiscountData({ amount, final, code })}
                  />
              )}
          </div>
          <div className="w-full lg:w-95 order-1 lg:order-2">
               <BookingSummaryCard 
                  lawyer={lawyer}
                  details={{
                      date: selectedDate,
                      time: selectedTime,
                      price: currentPrice,
                      originalPrice: basePrice, // --- NOU PENTRU VOUCHER ---
                      discountAmount: discountData?.amount, // --- NOU PENTRU VOUCHER ---
                      serviceType: serviceType,
                  }}
               />
          </div>
      </div>

      <DateSelectionModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentDate={selectedDate}
        currentTime={selectedTime}
        lawyerId={bookingDetails.lawyerId}
        onConfirm={handleDateChange}
      />
    </>
  );
}
