'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Loader2, Clock, AlertCircle, ArrowLeft, Tag, CheckCircle2 } from 'lucide-react';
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

// Card Element Options
const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '16px',
      color: '#1a1a1a',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      '::placeholder': {
        color: '#9ca3af',
      },
      iconColor: '#6b7280',
    },
    invalid: {
      color: '#ef4444',
      iconColor: '#ef4444',
    },
  },
  hidePostalCode: true,
};

// Payment Form Component
function PaymentForm({ 
  clientSecret,
  appointmentId,
  appointmentData,
  onBack,
  price,
  expiresAt,
  lawyerSlug,
}: {
  clientSecret: string;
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
  const [cardholderName, setCardholderName] = useState('');
  const [cardComplete, setCardComplete] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);
  
  // Selected payment method - 'new' by default (Card nou checked)
  const [selectedMethod, setSelectedMethod] = useState<'new' | 'google' | 'revolut'>('new');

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

    if (!cardholderName.trim()) {
      toast.error('Der Name des Karteninhabers ist erforderlich');
      return;
    }

    if (!cardComplete) {
      toast.error('Bitte vervollständigen Sie die Kartendaten');
      return;
    }

    setIsProcessing(true);

    try {
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) throw new Error('Card element not found');

      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: cardholderName,
          },
        },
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

      {/* Payment Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Card nou */}
        <button
          type="button"
          onClick={() => setSelectedMethod('new')}
          className={`
            relative rounded-lg p-4 transition-all flex flex-col items-center justify-center shadow-sm w-full max-w-35.5 h-24
            ${selectedMethod === 'new' 
              ? 'border border-focus bg-white' 
              : 'border border-gray-200 bg-white hover:bg-gray-200'}
          `}
        >
          {/* Custom Checkbox - 1px border */}
          <div className={`
            absolute top-3 left-3 w-5 h-5 rounded-[2px] flex items-center justify-center transition-all
            ${selectedMethod === 'new'
              ? 'bg-focus'
              : 'bg-white'}
          `}
          style={{
            border: selectedMethod === 'new' ? '1px solid #006ce4' : '1px solid #868686'
          }}
          >
            {selectedMethod === 'new' && (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="currentColor">
                <path d="m5.387 13.655 2.45 3.477a1.795 1.795 0 0 0 2.917.073l7.834-9.912a.75.75 0 0 0-1.176-.93l-7.843 9.923a.3.3 0 0 1-.495-.003l-2.46-3.492a.75.75 0 1 0-1.227.864M22.5 11.999v9.75a.75.75 0 0 1-.75.75H2.25a.75.75 0 0 1-.75-.75V5.25a.75.75 0 0 1 .75.75h19.5a.75.75 0 0 1 .75.75zm1.5 0v-9.75a2.25 2.25 0 0 0-2.25-2.25H2.25A2.25 2.25 0 0 0 0 2.249v19.5a2.25 2.25 0 0 0 2.25 2.25h19.5a2.25 2.25 0 0 0 2.25-2.25z"></path>
              </svg>
            )}
          </div>
          
          <svg xmlns="http://www.w3.org/2000/svg" width="24" fill='#006ce4' viewBox="0 0 128 128"><path d="M116 112H12c-6.627 0-12-5.373-12-12V28c0-6.627 5.373-12 12-12h104c6.627 0 12 5.373 12 12v72c0 6.627-5.373 12-12 12M12 24a4 4 0 0 0-4 4v72a4 4 0 0 0 4 4h104a4 4 0 0 0 4-4V28a4 4 0 0 0-4-4zm50.67 49.33a4 4 0 0 0-4-4h-36a4 4 0 0 0 0 8h36a4 4 0 0 0 4-4m-8 16a4 4 0 0 0-4-4h-28a4 4 0 0 0 0 8h28a4 4 0 0 0 4-4m49.52-32.92h-23a5.88 5.88 0 0 1-6.09-5.63V38.55a5.88 5.88 0 0 1 6.09-5.63h23a5.88 5.88 0 0 1 6.09 5.63v12.23a5.88 5.88 0 0 1-6.09 5.63m-21.14-8h19.23v-7.49H83.05zm21.14-7.49"/>
          </svg>
          <span className="text-sm font-semibold text-text-primary">Neue Karte</span>
        </button>

        {/* Google Pay (Disabled) */}
        <button
          type="button"
          disabled
          className="relative border border-gray-200 rounded-lg p-4 bg-white transition-all opacity-60 cursor-not-allowed flex flex-col items-center justify-center shadow-sticky w-full max-w-35.5 h-24"
        >
          <div 
            className="absolute top-3 left-3 w-5 h-5 rounded-[2px] bg-white flex items-center justify-center"
            style={{ border: '1px solid #868686' }}
          ></div>
          <svg width="40" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M29.128 1.63H10.872C5.168 1.63.5 6.296.5 11.998c0 5.703 4.668 10.368 10.372 10.368h18.256c5.704 0 10.372-4.665 10.372-10.368 0-5.702-4.668-10.368-10.372-10.368z" fill="#fff"/><path d="M29.128 2.47c1.28 0 2.525.254 3.697.751a9.615 9.615 0 015.083 5.08 9.402 9.402 0 01.752 3.697c0 1.28-.254 2.525-.752 3.696a9.61 9.61 0 01-5.083 5.08 9.414 9.414 0 01-3.697.752H10.872a9.414 9.414 0 01-3.697-.751 9.617 9.617 0 01-5.083-5.08 9.402 9.402 0 01-.752-3.697c0-1.28.254-2.525.752-3.696a9.611 9.611 0 015.083-5.08 9.413 9.413 0 013.697-.752h18.256zm0-.84H10.872C5.168 1.63.5 6.296.5 11.998c0 5.703 4.668 10.368 10.372 10.368h18.256c5.704 0 10.372-4.665 10.372-10.368 0-5.702-4.668-10.368-10.372-10.368z" fill="#3C4043"/><path d="M19.098 12.734v3.137h-.996V8.126h2.64c.669 0 1.24.223 1.706.668.477.446.716.99.716 1.633a2.14 2.14 0 01-.716 1.644c-.462.44-1.032.658-1.706.658h-1.644v.005zm0-3.655v2.701h1.664c.395 0 .726-.134.986-.399.264-.264.4-.586.4-.949a1.29 1.29 0 00-.4-.938c-.26-.275-.586-.41-.986-.41h-1.664V9.08zM25.767 10.396c.737 0 1.317.197 1.743.591.425.394.638.933.638 1.618v3.265h-.95v-.736h-.04c-.41.607-.96.908-1.645.908-.586 0-1.073-.172-1.468-.519a1.655 1.655 0 01-.59-1.296c0-.55.207-.985.622-1.306.414-.327.97-.487 1.66-.487.59 0 1.078.108 1.457.326v-.228a1.13 1.13 0 00-.41-.881 1.406 1.406 0 00-.965-.363c-.555 0-.996.233-1.317.705l-.877-.55c.483-.7 1.198-1.047 2.142-1.047zm-1.286 3.847c0 .259.109.477.332.648.218.17.477.259.773.259.42 0 .793-.156 1.12-.467.327-.31.493-.674.493-1.093-.312-.244-.742-.368-1.297-.368-.404 0-.742.098-1.011.29-.275.202-.41.446-.41.73zM33.562 10.567l-3.32 7.631h-1.026l1.234-2.67-2.188-4.96h1.084l1.576 3.804h.021l1.535-3.805h1.084z" fill="#3C4043"/><path d="M15.137 12.102c0-.325-.03-.635-.083-.934H10.88v1.71l2.404.001a2.058 2.058 0 01-.892 1.378v1.11h1.43c.836-.773 1.315-1.915 1.315-3.265z" fill="#4285F4"/><path d="M12.392 14.257c-.398.269-.91.426-1.51.426-1.16 0-2.143-.78-2.495-1.833H6.91v1.145a4.443 4.443 0 003.97 2.445c1.2 0 2.208-.394 2.942-1.073l-1.43-1.11z" fill="#34A853"/><path d="M8.248 12c0-.295.05-.58.139-.849v-1.145H6.91a4.416 4.416 0 00-.473 1.995c0 .717.171 1.394.473 1.994l1.476-1.145a2.676 2.676 0 01-.14-.85z" fill="#FABB05"/><path d="M10.881 9.318c.655 0 1.242.225 1.705.666l1.268-1.266A4.27 4.27 0 0010.88 7.56c-1.736 0-3.24.995-3.97 2.445l1.476 1.145c.352-1.052 1.335-1.833 2.494-1.833z" fill="#E94235"/>
          </svg>
          <span className="text-xs font-medium text-text-primary mt-1">Google Pay</span>
        </button>

        {/* Revolut Pay (Disabled) */}
        <button
          type="button"
          disabled
          className="relative border border-gray-200 rounded-lg p-4 bg-white transition-all opacity-60 cursor-not-allowed flex flex-col items-center justify-center shadow-sticky w-full max-w-35.5 h-24"
        >
          <div 
            className="absolute top-3 left-3 w-5 h-5 rounded-[2px] bg-white flex items-center justify-center"
            style={{ border: '1px solid #868686' }}
          ></div>
          <svg width="60" height="36" viewBox="0 0 60 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g clipPath="url(#clip0_6525_577)">
            <rect x="9" y="4" width="42" height="28" rx="14" fill="#191C1F"/>
            <path d="M47.5 4H12.5C10.567 4 9 5.567 9 7.5V28.5C9 30.433 10.567 32 12.5 32H47.5C49.433 32 51 30.433 51 28.5V7.5C51 5.567 49.433 4 47.5 4Z" fill="#191C1F"/>
            <path d="M37.2294 14.5H35.9469V21.4412H37.2294V14.5Z" fill="white"/>
            <path d="M46.3327 16.3472V17.4244H45.0066V19.847C45.0066 20.049 45.0511 20.2244 45.1199 20.2939C45.1947 20.3698 45.324 20.4082 45.5042 20.4082H46.3327V21.4853H45.2005C44.7019 21.4853 44.3271 21.3652 44.0866 21.1284C43.846 20.8917 43.7241 20.5332 43.7241 20.0628V14.9429H45.0066V16.3472H46.3327Z" fill="white"/>
            <path d="M27.2353 20.0901L28.5614 16.3471H29.9087L27.9944 21.4413H26.4762L24.562 16.3471H25.9093L27.2353 20.0901Z" fill="white"/>
            <path d="M41.484 19.7329C41.5833 19.5021 41.6337 19.2215 41.6337 18.899V16.3472H42.9162V21.4412H41.7906L41.6757 20.8473C41.524 21.0142 41.3305 21.163 41.0995 21.2903C40.8463 21.4295 40.5144 21.5 40.1133 21.5C39.8351 21.5 39.5683 21.4616 39.3201 21.3859C39.0707 21.3097 38.8472 21.1804 38.6558 21.0013C38.4643 20.822 38.3104 20.5805 38.1983 20.2836C38.0863 19.9876 38.0295 19.6142 38.0295 19.1741V16.3472H39.3121V19.0365C39.3121 19.4997 39.4037 19.8527 39.5845 20.0855C39.7635 20.316 40.0402 20.4329 40.4069 20.4329C40.6631 20.4329 40.8843 20.3733 41.0643 20.2559C41.2442 20.1385 41.3854 19.9625 41.484 19.7329Z" fill="white"/>
            <path fillRule="evenodd" clipRule="evenodd" d="M33.9864 16.6158C33.5822 16.3985 33.1023 16.2883 32.5601 16.2883C32.0246 16.2883 31.5465 16.3985 31.139 16.6158C30.731 16.8336 30.4104 17.1413 30.1861 17.5302C29.9622 17.9188 29.8487 18.3793 29.8487 18.899C29.8487 19.4124 29.9622 19.8697 30.1861 20.2583C30.4103 20.647 30.7309 20.9546 31.139 21.1725C31.5465 21.3898 32.0246 21.4999 32.5601 21.4999C33.1023 21.4999 33.5822 21.3898 33.9864 21.1724C34.391 20.9547 34.7098 20.6471 34.9341 20.2583C35.1581 19.8695 35.2717 19.4121 35.2717 18.899C35.2717 18.3795 35.1581 17.919 34.9341 17.5302C34.7097 17.1412 34.3909 16.8336 33.9864 16.6158ZM33.3088 20.2556C33.1022 20.3862 32.8503 20.4524 32.5602 20.4524C32.2767 20.4524 32.0264 20.3862 31.8164 20.2556C31.6059 20.1249 31.4409 19.9404 31.3258 19.7071C31.2101 19.4737 31.1514 19.2018 31.1514 18.899C31.1514 18.59 31.21 18.3166 31.3258 18.0863C31.4408 17.8562 31.606 17.6716 31.8166 17.5376C32.0266 17.4038 32.2768 17.3359 32.5602 17.3359C32.8502 17.3359 33.1019 17.4038 33.3086 17.5375C33.5159 17.6716 33.6794 17.8562 33.7948 18.0864C33.9103 18.3172 33.969 18.5906 33.969 18.8991C33.969 19.2012 33.9103 19.4731 33.7948 19.7071C33.6794 19.9404 33.5159 20.1249 33.3088 20.2556Z" fill="white"/>
            <path d="M13.6667 16.2131H14.9995V21.4413H13.6667V16.2131Z" fill="white"/>
            <path d="M19.1792 16.512C19.1792 15.4026 18.2479 14.5001 17.1032 14.5001H13.6667V15.6166H16.9398C17.4578 15.6166 17.887 16.0114 17.8965 16.4967C17.9012 16.7396 17.8072 16.9689 17.6318 17.1423C17.4563 17.3158 17.2218 17.4114 16.9715 17.4114H15.6965C15.6512 17.4114 15.6144 17.4471 15.6144 17.491V18.4833C15.6144 18.5002 15.6198 18.5163 15.6299 18.5299L17.7932 21.4413H19.3768L17.2084 18.5219C18.3004 18.4687 19.1792 17.5787 19.1792 16.512Z" fill="white"/>
            <path fillRule="evenodd" clipRule="evenodd" d="M21.9226 16.2883C22.4377 16.2883 22.8936 16.3885 23.2775 16.5862C23.6614 16.7839 23.9667 17.0683 24.1849 17.4315C24.4022 17.7943 24.516 18.2284 24.5228 18.722C24.5228 18.795 24.521 18.8673 24.5178 18.9397C24.5141 19.014 24.5054 19.0879 24.492 19.1596L24.4877 19.1824H20.6352V19.2233C20.6484 19.485 20.7103 19.7154 20.8189 19.907C20.9271 20.0979 21.0834 20.2478 21.2832 20.3525C21.484 20.4579 21.7162 20.5114 21.9733 20.5114C22.2767 20.5114 22.5386 20.4403 22.7518 20.3002C22.9504 20.1699 23.0866 19.9857 23.1568 19.7525L23.1629 19.7325H24.4382L24.4312 19.7658C24.3662 20.0784 24.2332 20.3658 24.0361 20.6199C23.8285 20.8872 23.5509 21.1031 23.2108 21.2617C22.8708 21.4199 22.4748 21.5 22.0339 21.5C21.4781 21.5 20.9898 21.3915 20.5827 21.1775C20.1749 20.9635 19.8559 20.6575 19.6347 20.2679C19.414 19.8793 19.3022 19.4221 19.3022 18.909C19.3022 18.3825 19.4123 17.9187 19.6296 17.5305C19.8471 17.1414 20.1574 16.8336 20.5518 16.616C20.9456 16.3985 21.4068 16.2883 21.9226 16.2883ZM23.2156 18.3016C23.1656 17.9786 23.0293 17.7244 22.8102 17.5455C22.5838 17.3608 22.2885 17.2671 21.9327 17.2672C21.7222 17.2672 21.5238 17.3109 21.343 17.397C21.1625 17.4828 21.0111 17.6055 20.8929 17.7617C20.7802 17.9106 20.7085 18.0921 20.6795 18.3016H23.2156Z" fill="white"/>
            <path fillRule="evenodd" clipRule="evenodd" d="M47.5 5.16667H12.5C11.2113 5.16667 10.1667 6.21134 10.1667 7.5V28.5C10.1667 29.7887 11.2113 30.8333 12.5 30.8333H47.5C48.7887 30.8333 49.8333 29.7887 49.8333 28.5V7.5C49.8333 6.21134 48.7887 5.16667 47.5 5.16667ZM12.5 4H47.5C49.433 4 51 5.567 51 7.5V28.5C51 30.433 49.433 32 47.5 32H12.5C10.567 32 9 30.433 9 28.5V7.5C9 5.567 10.567 4 12.5 4Z" fill="black" fillOpacity="0.07"/>
            </g>
            <defs>
            <clipPath id="clip0_6525_577">
            <rect width="60" height="36" fill="white"/>
            </clipPath>
            </defs>
          </svg>

          <span className="text-xs font-medium text-text-primary mt-1">Revolut Pay</span>
        </button>
      </div>

      {/* Card nou section - Always show since 'new' is default */}
      {selectedMethod === 'new' && (
        <div className="border-t border-gray-200 pt-6">
          <h4 className="text-lg font-bold text-text-primary mb-4">Neue Karte</h4>
          
          {/* Card Logos - Small 32x20 */}
          <div className="flex gap-2 mb-6">
            {/* Mastercard */}
            <div className="w-10 h-6 bg-white rounded flex items-center justify-center p-0.5">
              <svg width="40" height="24" xmlns="http://www.w3.org/2000/svg"><g fill="none" fillRule="nonzero"><path d="M2.243 0h35.514C38.996 0 40 .992 40 2.215v19.57C40 23.008 38.996 24 37.757 24H2.243C1.004 24 0 23.008 0 21.785V2.215C0 .992 1.004 0 2.243 0z" fill="#FFF"/><path d="M.5 2.005v19.99A1.5 1.5 0 0 0 1.997 23.5h36.006a1.5 1.5 0 0 0 1.497-1.505V2.005A1.5 1.5 0 0 0 38.003.5H1.997A1.5 1.5 0 0 0 .5 2.005zm-.5 0A2 2 0 0 1 1.997 0h36.006A2 2 0 0 1 40 2.005v19.99A2 2 0 0 1 38.003 24H1.997A2 2 0 0 1 0 21.995V2.005z" fill="#BEC8D2"/><path d="M12.828 20.899v-1.193a.71.71 0 0 0-.745-.755.732.732 0 0 0-.666.338.695.695 0 0 0-.626-.338.625.625 0 0 0-.555.282v-.235h-.412V20.9h.416v-1.046a.446.446 0 0 1 .464-.505c.273 0 .412.18.412.501v1.058h.416v-1.054a.448.448 0 0 1 .464-.505c.28 0 .416.18.416.501v1.058l.416-.008zm6.154-1.9h-.677v-.577h-.416v.576h-.376v.378h.384v.875c0 .441.17.704.658.704.182 0 .36-.05.515-.147l-.12-.354a.759.759 0 0 1-.364.107c-.198 0-.273-.127-.273-.318v-.867h.673l-.004-.378zm3.515-.048a.558.558 0 0 0-.5.278v-.23h-.408v1.9h.413v-1.066c0-.314.134-.489.396-.489a.67.67 0 0 1 .257.048l.127-.398a.879.879 0 0 0-.293-.051l.008.008zm-5.313.198a1.412 1.412 0 0 0-.773-.198c-.48 0-.792.23-.792.608 0 .31.23.501.653.56l.199.029c.225.031.332.091.332.198 0 .147-.15.23-.431.23a1.006 1.006 0 0 1-.63-.198l-.199.322c.24.168.528.255.82.247.547 0 .864-.259.864-.62 0-.362-.25-.51-.661-.57l-.198-.027c-.179-.024-.321-.06-.321-.187s.134-.223.36-.223c.209.003.414.059.594.163l.183-.334zm11.036-.198a.558.558 0 0 0-.5.278v-.23h-.407v1.9h.412v-1.066c0-.314.134-.489.396-.489a.67.67 0 0 1 .257.048l.127-.398a.879.879 0 0 0-.293-.051l.008.008zm-5.31.994a.962.962 0 0 0 1.011.994.988.988 0 0 0 .682-.227l-.199-.334a.83.83 0 0 1-.495.171.61.61 0 0 1 0-1.217.83.83 0 0 1 .495.171l.199-.334a.988.988 0 0 0-.682-.226.955.955 0 0 0-1.01.994v.008zm3.86 0v-.947h-.412v.231a.718.718 0 0 0-.595-.278.992.992 0 0 0-.99.994c0 .549.443.994.99.994a.718.718 0 0 0 .595-.279v.231h.412v-.946zm-1.534 0a.573.573 0 0 1 1.144.043.574.574 0 1 1-1.144-.043zm-4.972-.994a.993.993 0 0 0-.976 1.008.992.992 0 0 0 1.004.98c.285.014.565-.078.786-.259l-.198-.306a.9.9 0 0 1-.55.199.525.525 0 0 1-.567-.465h1.406v-.16c0-.596-.368-.993-.899-.993l-.006-.004zm0 .37a.469.469 0 0 1 .48.46h-.99a.488.488 0 0 1 .502-.46h.008zm10.323.628v-1.714h-.396v.994a.718.718 0 0 0-.594-.278.992.992 0 0 0-.99.994c0 .549.443.994.99.994a.718.718 0 0 0 .594-.279v.231h.396v-.942zm-1.523 0a.573.573 0 0 1 1.144.043.574.574 0 1 1-1.144-.043zm-13.913 0v-.95h-.412v.23a.718.718 0 0 0-.594-.278.992.992 0 0 0-.99.994c0 .549.443.994.99.994a.718.718 0 0 0 .594-.279v.231h.412v-.942zm-1.533 0a.573.573 0 0 1 1.144.043.574.574 0 0 1-.57.565.568.568 0 0 1-.578-.608h.004z" fill="#231F20"/><path fill="#FF5F00" d="M17.047 4.515h6.24V15.77h-6.24z"/><path d="M17.443 10.143a7.155 7.155 0 0 1 2.724-5.628 7.113 7.113 0 0 0-9.646.771 7.176 7.176 0 0 0 0 9.712 7.113 7.113 0 0 0 9.646.772 7.155 7.155 0 0 1-2.724-5.627z" fill="#EB001B"/><path d="M31.706 10.143a7.16 7.16 0 0 1-4.015 6.438 7.11 7.11 0 0 1-7.524-.811 7.167 7.167 0 0 0 2.725-5.628 7.167 7.167 0 0 0-2.725-5.627 7.11 7.11 0 0 1 7.524-.812 7.16 7.16 0 0 1 4.015 6.438v.002z" fill="#F79E1B"/></g>
              </svg>
            </div>
            {/* Visa */}
            <div className="w-10 h-6 bg-white rounded flex items-center justify-center">
              <svg width="40" height="24" viewBox="0 0 40 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2.24299 0H37.757C38.9958 0 40 0.991862 40 2.21538V21.7846C40 23.0081 38.9958 24 37.757 24H2.24299C1.00422 24 0 23.0081 0 21.7846V2.21538C0 0.991862 1.00422 0 2.24299 0Z" fill="white"/>
                <path fillRule="evenodd" clipRule="evenodd" d="M1.99729 0C0.89154 0 0 0.897645 0 2.00495V21.9951C0 23.103 0.894218 24 1.99729 24H38.0027C39.1085 24 40 23.1024 40 21.9951V2.00495C40 0.897026 39.1058 0 38.0027 0H1.99729ZM0.500066 21.9951V2.00495C0.500066 1.17233 1.16921 0.5 1.99736 0.5H38.0028C38.8295 0.5 39.5001 1.17298 39.5001 2.00495V21.9951C39.5001 22.8277 38.8309 23.5 38.0028 23.5H1.99736C1.17062 23.5 0.500066 22.827 0.500066 21.9951Z" fill="#BDBDBD"/>
                <path fillRule="evenodd" clipRule="evenodd" d="M19.7742 10.55C19.7601 11.661 20.7644 12.2811 21.5209 12.6497C22.2983 13.028 22.5593 13.2705 22.5564 13.6088C22.5504 14.1265 21.9363 14.3549 21.3615 14.3638C20.3587 14.3793 19.7757 14.0931 19.3121 13.8765L18.951 15.5668C19.416 15.7812 20.2771 15.9681 21.1701 15.9762C23.2662 15.9762 24.6375 14.9416 24.645 13.3373C24.6532 11.3013 21.8288 11.1886 21.848 10.2785C21.8547 10.0026 22.118 9.70813 22.6951 9.63323C22.9806 9.59543 23.769 9.56647 24.6628 9.9781L25.0136 8.34271C24.533 8.16765 23.9151 8 23.146 8C21.1731 8 19.7854 9.04876 19.7742 10.55V10.55ZM28.3846 8.14091C28.0019 8.14091 27.6793 8.3642 27.5354 8.70685L24.5411 15.8561H26.6357L27.0525 14.7042H29.6121L29.8539 15.8561H31.7L30.089 8.14091H28.3846ZM28.6776 10.2251L29.2821 13.1222H27.6266L28.6776 10.2251ZM17.2347 8.14091L15.5837 15.8561H17.5796L19.2298 8.14091H17.2347ZM14.282 8.14091L12.2045 13.3921L11.3641 8.92711C11.2655 8.42873 10.8761 8.14091 10.4437 8.14091H7.04749L7 8.36494C7.69722 8.51623 8.48935 8.76027 8.96921 9.02135C9.26289 9.18078 9.34675 9.32022 9.44314 9.69924L11.0348 15.8561H13.1442L16.378 8.14091H14.282Z" fill="#1A1F71"/>
              </svg>

            </div>
          </div>

          {/* Card Holder Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Name des Karteninhabers <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={cardholderName}
              onChange={(e) => setCardholderName(e.target.value)}
              className="w-full px-3 py-1.75 border border-input-border rounded-sm focus:ring-[1.5px] focus:ring-focus focus:border-focus outline-none text-text-primary text-sm"
              disabled={isProcessing}
            />
          </div>

          {/* Card Number */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Kartennummer <span className="text-error">*</span>
            </label>
            <div className="px-3 py-2 border border-input-border rounded-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
              <CardElement
                options={CARD_ELEMENT_OPTIONS}
                onChange={(e) => {
                  setCardComplete(e.complete);
                  setCardError(e.error?.message || null);
                }}
              />
            </div>
            {cardError && (
              <p className="text-sm text-error mt-1.5">{cardError}</p>
            )}
          </div>
        </div>
      )}

      {/* Submit Button - Always show since 'new' is default */}
      <div className="pt-4">
          <button
            type="submit"
            disabled={
              !stripe || 
              isProcessing || 
              selectedMethod !== 'new' ||
              !cardholderName || 
              !cardComplete
            }
            className="w-full bg-btn-search hover:bg-btn-search-border border border-btn-search-border disabled:bg-gray-300 disabled:border-gray-300 disabled:cursor-not-allowed text-text-primary font-semibold py-3 px-6 rounded-sm transition-colors flex items-center justify-center gap-2 text-base"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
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
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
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
                  {isApplyingVoucher ? <Loader2 className="w-5 h-5 animate-spin" /> : (appliedCode ? 'Angewendet' : 'Anwenden')}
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
              stripe={stripePromise}
              options={{
                  clientSecret: clientSecret!,
                  appearance: {
                      theme: 'stripe',
                  },
              }}
          >
              <PaymentForm
                  clientSecret={clientSecret!}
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
