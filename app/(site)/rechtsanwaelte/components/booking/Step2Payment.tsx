'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Clock, AlertCircle, ArrowLeft, Tag, CheckCircle2 } from 'lucide-react';
import { BusyIndicator } from '@/components/ui/busy-indicator';
import { toast } from 'sonner';
import {
  createAppointment,
  generateIdempotencyKey,
  formatStartDateTime,
} from '@/lib/services/lawyers/appointment';

// Importăm funcția pentru aplicarea voucherului creată anterior
import { applyVoucher } from '@/lib/services/lawyers';

// Cheia publishable a platformei. NU apelăm loadStripe la nivel de modul:
// Stripe se inițializează scoped pe contul conectat al avocatului (Connect
// Direct Charge) abia după ce avem stripe_account_id din răspunsul backend-ului.
const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

interface Step2Props {
  onBack: () => void;
  price: number;
  appointmentData: {
    lawyerId: string;
    offeringTypeId: string;
    date: string;
    time: string;
    durationMinutes: number;
    notes?: string;
    userId: string;
  };
  lawyerSlug?: string;
  restoredPaymentData?: {
    appointmentId: string;
    clientSecret: string;
    expiresAt: Date;
    stripeAccountId?: string;
  } | null;
  onPaymentDataCreated?: (data: { appointmentId: string; clientSecret: string; expiresAt: Date; stripeAccountId?: string }) => void;
  onPaymentSuccess?: () => void;
  // --- NOU PENTRU VOUCHER ---
  onDiscountApplied?: (amount: number, finalAmount: number, code: string) => void;
}

// Expiry Dialog Component
function ExpiryDialog({ lawyerSlug, onBack }: { lawyerSlug?: string; onBack: () => void }) {
  const router = useRouter();

  const handleGoBack = () => {
    if (lawyerSlug) {
      router.push(`/anwalt/${lawyerSlug}`);
    } else {
      onBack();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-9999 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-sm shadow-2xl max-w-md w-full p-6 animate-in zoom-in-95 duration-300">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill='#d4111e' viewBox="0 0 24 24" width="28px"><path d="M12 15.75A1.125 1.125 0 1 0 12 18a1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5m.75-2.25V5.25a.75.75 0 0 0-1.5 0v8.25a.75.75 0 0 0 1.5 0M22.5 12c0 5.799-4.701 10.5-10.5 10.5S1.5 17.799 1.5 12 6.201 1.5 12 1.5 22.5 6.201 22.5 12m1.5 0c0-6.627-5.373-12-12-12S0 5.373 0 12s5.373 12 12 12 12-5.373 12-12"></path>
            </svg>
          </div>
        </div>
        <h3 className="text-lg font-bold text-center text-text-primary mb-3">
          Die Buchung ist abgelaufen
        </h3>
        <p className="text-center text-sm text-text-primary mb-6">
          Leider ist die für den Abschluss der Buchung vorgesehene Zeit abgelaufen.
          Die Zahlung kann nicht mehr verarbeitet werden. Bitte starten Sie den Buchungsvorgang erneut.
        </p>
        <button
          onClick={handleGoBack}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-sm transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          Zurück zum Anwalt
        </button>
        <div className='flex items-center gap-1.5 mt-4'>
          <svg className="bk-icon -streamline-lock_closed" fill='#595959' height="16" role="presentation" width="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19.5 16.5v5.25a.75.75 0 0 1-.75.75H5.25a.75.75 0 0 1-.75-.75v-10.5a.75.75 0 0 1 .75-.75h13.5a.75.75 0 0 1 .75.75v5.25zm1.5 0v-5.25A2.25 2.25 0 0 0 18.75 9H5.25A2.25 2.25 0 0 0 3 11.25v10.5A2.25 2.25 0 0 0 5.25 24h13.5A2.25 2.25 0 0 0 21 21.75V16.5zM7.5 9.75V6a4.5 4.5 0 0 1 9 0v3.75a.75.75 0 0 0 1.5 0V6A6 6 0 0 0 6 6v3.75a.75.75 0 0 0 1.5 0zM12 15a1.125 1.125 0 1 0 .004 0h-.006a.75.75 0 0 0 .004 1.5H12a.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5z"></path>
          </svg>
          <p className="text-xs mt-0.5 text-placeholder text-center">
            Der Buchungsvorgang ist schnell und sicher
          </p>
        </div>
      </div>
    </div>
  );
}

// Countdown Timer Component
function CountdownTimer({ expiresAt, onExpire }: { expiresAt: Date; onExpire: () => void }) {
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const expiry = expiresAt.getTime();
      const remaining = Math.max(0, expiry - now);
      return Math.floor(remaining / 1000);
    };

    setTimeLeft(calculateTimeLeft());

    const interval = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        onExpire();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  
  const isWarning = timeLeft <= 120;
  const isCritical = timeLeft <= 60;

  return (
    <div className={`
      rounded-lg p-4 border-2 transition-colors
      ${isCritical ? 'bg-red-50 border-red-200' : 
        isWarning ? 'bg-orange-50 border-orange-200' : 
        'bg-white border-blue-200'}
      `}>
      <div className="flex items-center gap-3">
        <Clock className={`
          w-5 h-5
          ${isCritical ? 'text-red-600' : 
            isWarning ? 'text-orange-600' : 
            'text-blue-600'}
        `} />
        <div className="flex-1">
          <p className={`
            text-sm font-semibold
            ${isCritical ? 'text-red-900' : 
              isWarning ? 'text-orange-900' : 
              'text-blue-900'}
          `}>
            {isCritical ? 'Schnell! Die Zeit läuft ab!' : 
             isWarning ? 'Begrenzte Zeit!' : 
             'Ihr Termin ist reserviert'}
          </p>
          <p className={`
            text-xs
            ${isCritical ? 'text-red-700' : 
              isWarning ? 'text-orange-700' : 
              'text-blue-700'}
          `}>
            {isCritical ? 'Sie haben nur noch wenige Sekunden!' : 
             isWarning ? 'Bitte schließen Sie den Vorgang rasch ab' : 
             'Schließen Sie die Zahlung in den nächsten'}
          </p>
        </div>
        <div className="text-right">
          <div className={`
            text-2xl font-mono font-bold tabular-nums
            ${isCritical ? 'text-red-600' : 
              isWarning ? 'text-orange-600' : 
              'text-blue-600'}
          `}>
            {minutes}:{seconds.toString().padStart(2, '0')}
          </div>
          <p className={`
            text-xs font-medium
            ${isCritical ? 'text-red-600' : 
              isWarning ? 'text-orange-600' : 
              'text-blue-600'}
          `}>
            Minuten
          </p>
        </div>
      </div>
    </div>
  );
}

// Payment Form Component
function PaymentForm({
  appointmentId,
  appointmentData,
  onBack,
  price,
  expiresAt,
  lawyerSlug,
}: {
  appointmentId: string;
  appointmentData: { date: string; time: string };
  onBack: () => void;
  price: number;
  expiresAt: Date;
  lawyerSlug?: string;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const [isProcessing, setIsProcessing] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  const handleExpire = () => {
    setIsExpired(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isExpired || new Date() >= expiresAt) {
      setIsExpired(true);
      return;
    }

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      // Confirmation/success params — identical shape to the previous card flow.
      // They ride along on return_url so that redirect methods (EPS) come back to
      // the SAME confirmation page with the SAME context that card payments use.
      const successParams = new URLSearchParams({
        type: 'online',
        date: appointmentData.date,
        time: appointmentData.time,
        appointment_id: appointmentId,
      });
      const returnUrl = `${window.location.origin}/beratung/bestaetigung?${successParams.toString()}`;

      // PaymentElement + confirmPayment supports every method the PaymentIntent
      // enables (card, EPS, …). redirect:'if_required' lets card complete inline
      // (we continue below exactly like the old card flow) while EPS and other
      // redirect methods leave to the bank and return to return_url.
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: returnUrl,
        },
        redirect: 'if_required',
      });

      if (error) {
        toast.error('Zahlung fehlgeschlagen', { description: error.message });
        setIsProcessing(false);
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        toast.success('Zahlung erfolgreich verarbeitet!');

        const params = new URLSearchParams({
          payment_intent: paymentIntent.id,
          type: 'online',
          date: appointmentData.date,
          time: appointmentData.time,
          appointment_id: appointmentId,
        });
        router.push(`/beratung/bestaetigung?${params.toString()}`);
      } else if (paymentIntent) {
        // Non-redirect method that didn't reach 'succeeded' synchronously (e.g.
        // 'processing'). The booking is submitted; the backend webhook settles
        // the final state. Continue to the same success page as the card flow.
        const params = new URLSearchParams({
          payment_intent: paymentIntent.id,
          type: 'online',
          date: appointmentData.date,
          time: appointmentData.time,
          appointment_id: appointmentId,
        });
        router.push(`/beratung/bestaetigung?${params.toString()}`);
      }
    } catch (err: any) {
      console.error('Payment error:', err);
      toast.error('Fehler', { description: err.message });
      setIsProcessing(false);
    }
  };

  if (isExpired) {
    return <ExpiryDialog lawyerSlug={lawyerSlug} onBack={onBack} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      {/* Countdown Timer */}
      <CountdownTimer expiresAt={expiresAt} onExpire={handleExpire} />

      {/* Payment Section Title */}
      <div className="border-b border-gray-200 pb-4">
        <h3 className="text-2xl font-bold text-text-primary">Wie möchten Sie bezahlen?</h3>
      </div>

      {/* Stripe Payment Element — renders every method the PaymentIntent
          enables (card, EPS, …) and owns its own inputs/validation. Replaces
          the former CardElement + manual card fields and the Google Pay /
          Revolut Pay visual placeholders (those were never wired to Stripe). */}
      <PaymentElement options={{ layout: 'tabs' }} />

      {/* Submit Button - Always show since 'new' is default */}
      <div className="pt-4">
          <button
            type="submit"
            disabled={!stripe || !elements || isProcessing}
            className="w-full bg-btn-search hover:bg-btn-search-border border border-btn-search-border disabled:bg-gray-300 disabled:border-gray-300 disabled:cursor-not-allowed text-text-primary font-semibold py-3 px-6 rounded-sm transition-colors flex items-center justify-center gap-2 text-base"
          >
            {isProcessing ? (
              <>
                <BusyIndicator delay={0} size="S" />
                Wird verarbeitet...
              </>
            ) : (
              <>
                <svg className="bk-icon -streamline-lock_closed" height="20" role="presentation" width="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19.5 16.5v5.25a.75.75 0 0 1-.75.75H5.25a.75.75 0 0 1-.75-.75v-10.5a.75.75 0 0 1 .75-.75h13.5a.75.75 0 0 1 .75.75v5.25zm1.5 0v-5.25A2.25 2.25 0 0 0 18.75 9H5.25A2.25 2.25 0 0 0 3 11.25v10.5A2.25 2.25 0 0 0 5.25 24h13.5A2.25 2.25 0 0 0 21 21.75V16.5zM7.5 9.75V6a4.5 4.5 0 0 1 9 0v3.75a.75.75 0 0 0 1.5 0V6A6 6 0 0 0 6 6v3.75a.75.75 0 0 0 1.5 0zM12 15a1.125 1.125 0 1 0 .004 0h-.006a.75.75 0 0 0 .004 1.5H12a.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5z"></path>
                </svg>
                Zahlung über {price.toFixed(2)} EUR abschließen
              </>
            )}
          </button>
        </div>
    </form>
  );
}

// Main Component
export default function Step2Payment({ 
  onBack, 
  price, 
  appointmentData, 
  lawyerSlug,
  restoredPaymentData,
  onPaymentDataCreated,
  onPaymentSuccess,
  onDiscountApplied 
}: Step2Props) {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(!restoredPaymentData);
  const [clientSecret, setClientSecret] = useState<string | null>(restoredPaymentData?.clientSecret || null);
  const [appointmentId, setAppointmentId] = useState<string | null>(restoredPaymentData?.appointmentId || null);
  const [expiresAt, setExpiresAt] = useState<Date | null>(restoredPaymentData?.expiresAt || null);
  // Contul conectat al avocatului (Stripe Connect) — necesar pentru confirmarea
  // Direct Charge. Vine din răspunsul backend-ului (sau din datele restaurate).
  const [stripeAccountId, setStripeAccountId] = useState<string | null>(restoredPaymentData?.stripeAccountId || null);
  const [error, setError] = useState<string | null>(null);
  const hasCreated = useRef(false);

  // --- STATE-URI VOUCHER ---
  const [voucherCode, setVoucherCode] = useState('');
  const [isApplyingVoucher, setIsApplyingVoucher] = useState(false);
  const [appliedCode, setAppliedCode] = useState<string | null>(null);

  // Stripe.js scoped pe contul conectat al avocatului (Connect Direct Charge).
  // Fără cheie publishable sau fără cont conectat → null → UI de eroare controlat
  // (în loc de crash sau „No such payment_intent" la confirmare).
  const stripePromise = useMemo(() => {
    if (!STRIPE_PUBLISHABLE_KEY || !stripeAccountId) return null;
    return loadStripe(STRIPE_PUBLISHABLE_KEY, { stripeAccount: stripeAccountId });
  }, [stripeAccountId]);

  useEffect(() => {
    if (restoredPaymentData) {
      console.log('[Step2Payment] Using restored payment data from sessionStorage');
      return;
    }
    
    if (hasCreated.current) return;
    hasCreated.current = true;
    createAppointmentAndIntent();
  }, [restoredPaymentData]);

  const createAppointmentAndIntent = async () => {
    try {
      setIsCreating(true);
      setError(null);

      const idempotencyKey = generateIdempotencyKey(
        appointmentData.userId,
        appointmentData.lawyerId
      );
      const startDateTime = formatStartDateTime(
        appointmentData.date,
        appointmentData.time
      );

      const response = await createAppointment({
        lawyer_id: appointmentData.lawyerId,
        offering_type_id: appointmentData.offeringTypeId,
        start_datetime: startDateTime,
        duration_minutes: appointmentData.durationMinutes as 30 | 60,
        notes: appointmentData.notes || undefined,
        idempotency_key: idempotencyKey,
      });

      if (!response.client_secret) {
        throw new Error('Die Zahlung konnte nicht initialisiert werden');
      }

      setClientSecret(response.client_secret);
      setAppointmentId(response.appointment.id);
      // Cont conectat pentru confirmarea Direct Charge (poate lipsi dacă backend-ul
      // nu îl trimite → render-ul afișează eroare controlată de inițializare).
      setStripeAccountId(response.stripe_account_id || null);

      // Fallback-ul de 10 minute oglindește APPOINTMENT_EXPIRATION_MINUTES din backend.
      let expiry: Date;
      const deadline = response.payment_deadline ? new Date(response.payment_deadline) : null;
      if (deadline && !isNaN(deadline.getTime())) {
        expiry = deadline;
      } else {
        expiry = new Date();
        expiry.setMinutes(expiry.getMinutes() + 10);
      }
      setExpiresAt(expiry);
      
      if (onPaymentDataCreated) {
        onPaymentDataCreated({
          appointmentId: response.appointment.id,
          clientSecret: response.client_secret,
          expiresAt: expiry,
          stripeAccountId: response.stripe_account_id,
        });
      }
      
    } catch (err: any) {
      console.error('Failed to create appointment:', err);
      
      let errorMessage = err.message || 'Die Zahlung konnte nicht initialisiert werden';
      
      if (err.details) {
        if (err.details.start_datetime) {
          const startDatetimeError = Array.isArray(err.details.start_datetime)
            ? err.details.start_datetime[0]
            : err.details.start_datetime;
          errorMessage = startDatetimeError;
        } else if (err.details.non_field_errors) {
          const nonFieldError = Array.isArray(err.details.non_field_errors)
            ? err.details.non_field_errors[0]
            : err.details.non_field_errors;
          errorMessage = nonFieldError;
        } else {
          const firstKey = Object.keys(err.details)[0];
          const firstError = Array.isArray(err.details[firstKey])
            ? err.details[firstKey][0]
            : err.details[firstKey];
          errorMessage = firstError;
        }
      }
      
      setError(errorMessage);
      toast.error('Fehler bei der Buchung', { description: errorMessage });
    } finally {
      setIsCreating(false);
    }
  };

  // --- LOGICĂ APLICARE VOUCHER ---
  const handleApplyVoucher = async () => {
    if (!voucherCode.trim() || !appointmentId) return;
    
    setIsApplyingVoucher(true);
    try {
      const response = await applyVoucher({
        appointment_id: appointmentId,
        code: voucherCode.trim()
      });

      setAppliedCode(response.voucher_code);
      
      if (response.client_secret) {
         setClientSecret(response.client_secret);
      }

      if (onDiscountApplied) {
         onDiscountApplied(
            parseFloat(response.discount_amount), 
            parseFloat(response.final_amount), 
            response.voucher_code
         );
      }

      toast.success('Der Rabattcode wurde erfolgreich angewendet!');
    } catch (err: any) {
      toast.error(err.message || 'Fehler. Bitte prüfen Sie, ob der Code korrekt ist.');
    } finally {
      setIsApplyingVoucher(false);
    }
  };

  if (isCreating) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <div className="flex flex-col items-center justify-center py-12">
          <BusyIndicator className="mb-4" delay={0} size="M" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Wir bereiten die Zahlung vor...
          </h3>
          <p className="text-sm text-gray-600">Einen Moment bitte</p>
        </div>
      </div>
    );
  }

  const needsStripe = price > 0;
  // Plată necesară dar Stripe nu s-a putut inițializa (cheie publishable lipsă
  // sau cont conectat lipsă) → eroare controlată, nu crash.
  const stripeInitFailed = needsStripe && !stripePromise;
  if (error || !appointmentId || !expiresAt || (needsStripe && !clientSecret) || stripeInitFailed) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <div className="flex flex-col items-center text-center py-12">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-error" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {error?.includes('at least 1 hour in advance') 
              ? 'Zeitfenster nicht verfügbar'
              : 'Initialisierungsfehler'
            }
          </h3>
          <p className="text-sm text-gray-600 mb-6 max-w-md">
            {error || 'Das Zahlungssystem konnte nicht initialisiert werden'}
          </p>
          
          {error?.includes('at least 1 hour in advance') ? (
            <button
              onClick={onBack}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-lg transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Anderes Zeitfenster wählen
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={onBack}
                className="border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2.5 px-6 rounded-lg transition-colors"
              >
                Zurück
              </button>
              <button
                onClick={createAppointmentAndIntent}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-lg transition-colors"
              >
                Erneut versuchen
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
      {/* --- SECȚIUNEA NOUĂ PENTRU VOUCHER --- */}
      <div className="mb-8 pb-8 border-b border-gray-200">
          <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
              <Tag className="w-5 h-5 text-blue-600" />
              Haben Sie einen Rabattcode?
          </h3>
          <div className="flex flex-col sm:flex-row gap-3">
              <input
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  disabled={isApplyingVoucher || !!appliedCode}
                  placeholder="Code eingeben"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none uppercase font-semibold text-sm disabled:bg-gray-50 disabled:text-gray-400"
              />
              <button
                  onClick={handleApplyVoucher}
                  disabled={!voucherCode.trim() || isApplyingVoucher || !!appliedCode}
                  className="bg-gray-900 hover:bg-black text-white px-6 py-3 rounded-lg text-sm font-bold disabled:opacity-50 transition-colors flex items-center justify-center min-w-30"
              >
                  {isApplyingVoucher ? <BusyIndicator delay={0} size="S" /> : (appliedCode ? 'Angewendet' : 'Anwenden')}
              </button>
          </div>
          {appliedCode && (
              <div className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-green-700 bg-green-50 border border-green-100 px-3 py-2 rounded-md w-fit">
                  <CheckCircle2 className="w-4 h-4" /> 
                  Der Code {appliedCode} wurde erfolgreich angewendet.
              </div>
          )}
      </div>

      {/* LOGICĂ DE BYPASS: Dacă voucherul oferă 100% reducere (0 lei finali) */}
      {!needsStripe && appliedCode ? (
          <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Kostenlose Buchung</h3>
              <p className="text-sm text-gray-600 mb-8 max-w-md mx-auto">
                  Dank des angewendeten Rabattcodes ist keine Zahlung erforderlich. Sie können den Termin direkt bestätigen.
              </p>
              <button
                  onClick={() => {
                      toast.success('Buchung erfolgreich bestätigt!');
                      const params = new URLSearchParams({
                          type: 'online',
                          date: appointmentData.date,
                          time: appointmentData.time,
                          appointment_id: appointmentId,
                      });
                      router.push(`/beratung/bestaetigung?${params.toString()}`);
                  }}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                  Buchung bestätigen <ArrowLeft className="w-5 h-5 rotate-180" />
              </button>
          </div>
      ) : (
          <Elements
              // Remount when clientSecret changes (e.g. a voucher lowers the
              // amount → backend returns a new PaymentIntent). PaymentElement
              // needs a fresh Elements instance bound to the new clientSecret.
              key={clientSecret}
              stripe={stripePromise}
              options={{
                  clientSecret: clientSecret!,
                  locale: 'de',
                  appearance: {
                      theme: 'stripe',
                  },
              }}
          >
              <PaymentForm
                  appointmentId={appointmentId}
                  appointmentData={{
                      date: appointmentData.date,
                      time: appointmentData.time,
                  }}
                  onBack={onBack}
                  price={price}
                  expiresAt={expiresAt}
                  lawyerSlug={lawyerSlug}
              />
          </Elements>
      )}
    </div>
  );
}
