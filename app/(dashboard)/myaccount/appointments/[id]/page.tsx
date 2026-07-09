'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, Video, MapPin, Clock, Calendar as CalendarIcon, 
  Mail, Phone, FileText, CheckCircle, XCircle, AlertCircle, 
  Loader2, AlertOctagon, LucideIcon, Tag
} from 'lucide-react';
import Link from 'next/link';
import useSWR, { useSWRConfig } from 'swr';
import { getAppointmentDetail } from '@/lib/services/lawyers/appointment';
import { formatViennaDate, formatViennaTime } from '@/lib/services/lawyers/vienna-time';
import CancelAppointmentModal from './components/CancelAppointmentModal';
import RescheduleAppointmentModal from './components/RescheduleAppointmentModal';
import AppointmentJoinButton from './components/AppointmentJoinButton';
import AppointmentDocumentsSection from '@/components/appointments/AppointmentDocumentsSection';

// --- HELPER FUNCTIONS & CONFIGS ---

// Anzeige nach Wiener Zeit (Geschäftszeit), unabhängig von der Zeitzone des Besuchers
const formatDate = (datetime: string) =>
  formatViennaDate(datetime, 'de-AT', { day: '2-digit', month: 'short', year: 'numeric' });

const formatTime = (datetime: string) =>
  formatViennaTime(datetime, 'de-AT');

const generateReference = (id: string) => {
  return `APT-${id.substring(0, 6).toUpperCase()}`;
};

// Configurare Status
type StatusConfig = { label: string; classes: string; icon: LucideIcon };

const STATUS_CONFIGS: Record<string, StatusConfig> = {
  confirmed: {
    label: 'Bestätigt',
    classes: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    icon: CheckCircle
  },
  pending: {
    label: 'Ausstehend',
    classes: 'text-amber-700 bg-amber-50 border-amber-200',
    icon: Clock
  },
  cancelled: {
    label: 'Storniert',
    classes: 'text-rose-700 bg-rose-50 border-rose-200',
    icon: XCircle
  },
  completed: {
    label: 'Abgeschlossen',
    classes: 'text-blue-700 bg-blue-50 border-blue-200',
    icon: CheckCircle
  },
  rescheduled: {
    label: 'Verschoben',
    classes: 'text-purple-700 bg-purple-50 border-purple-200',
    icon: CalendarIcon
  },
  failed: { label: 'Fehlgeschlagen', classes: 'text-slate-600 bg-slate-100 border-slate-200', icon: AlertOctagon },
  interrupted: { label: 'Unterbrochen', classes: 'text-orange-700 bg-orange-50 border-orange-100', icon: AlertCircle }
};

const getStatusConfig = (status: string) => {
  return STATUS_CONFIGS[status] || STATUS_CONFIGS.pending;
};

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default function AppointmentDetailsPage({ params }: PageProps) {
  const [appointmentId, setAppointmentId] = useState<string | null>(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  const { mutate: globalMutate } = useSWRConfig();

  // Detectare dimensiune ecran pentru randare condiționată eficientă
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    params.then(p => setAppointmentId(p.id));
  }, [params]);

  const { 
    data: appointment, 
    error, 
    isLoading, 
    mutate 
  } = useSWR(
    appointmentId ? `appointment-${appointmentId}` : null,
    () => getAppointmentDetail(appointmentId!),
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
    }
  );

  // Revalidează atât detaliul curent, cât și lista. Lista folosește o cheie de
  // tip array (['client-appointments', userId]), deci o invalidăm cu un matcher,
  // nu cu un string exact (care nu s-ar potrivi și ar lăsa lista stale).
  const refreshAfterMutation = useCallback(() => {
    mutate();
    globalMutate(
      (key) => Array.isArray(key) && key[0] === 'client-appointments',
      undefined,
      { revalidate: true }
    );
  }, [mutate, globalMutate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-sm text-gray-600">Details werden geladen …</p>
        </div>
      </div>
    );
  }

  if (error || (!isLoading && !appointment)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Fehler</h2>
          <p className="text-sm text-text-primary mb-4">{error?.message || 'Termin nicht gefunden'}</p>
          <Link
            href="/myaccount/appointments"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <ArrowLeft className="w-4 h-4" />
            Zurück zu den Terminen
          </Link>
        </div>
      </div>
    );
  }

  const statusConfig = getStatusConfig(appointment!.status);
  const StatusIcon = statusConfig.icon;
  
  // Calcule pentru afișarea voucherului
  const hasDiscount = appointment!.voucher_code && parseFloat(appointment!.discount_amount || '0') > 0;
  // Dacă backend-ul nu trimite base_price, îl deducem matematic
  const basePrice = hasDiscount
    ? (appointment!.base_price ? parseFloat(appointment!.base_price) : parseFloat(appointment!.total_price || '0') + parseFloat(appointment!.discount_amount || '0'))
    : parseFloat(appointment!.total_price || '0');

  // Zahlungsstatus NICHT aus funds_status ableiten: funds_status ist schon bei der
  // Erstellung "escrow" (PaymentIntent erstellt, aber NOCH NICHT erfolgreich) und
  // wechselt erst beim Abschluss zu "available" — er kippt NICHT bei erfolgreicher
  // Zahlung. Das echte Signal ist der Terminstatus: der payment_intent.succeeded-
  // Webhook setzt status -> CONFIRMED (später COMPLETED/RESCHEDULED). Bei "pending"
  // (unbezahlt) oder "cancelled" gilt die Zahlung als nicht bestätigt -> "-".
  const isPaymentConfirmed = ['confirmed', 'completed', 'rescheduled'].includes(
    appointment!.status
  );

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Compact Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            <Link 
              href="/myaccount/appointments"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-text-primary hover:text-gray-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Zurück
            </Link>
            <span className="text-xs text-gray-500 font-mono">{generateReference(appointment!.id)}</span>
          </div>
        </div>
      </div>

      {/* Page Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        
        {/* Status Bar Adaptiv */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-text-primary">Termindetails</h1>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-semibold border ${statusConfig.classes}`}>
              <StatusIcon className="w-3 h-3" />
              {statusConfig.label}
            </span>
            {!appointment!.is_physical_appointment ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
                <Video className="w-3 h-3" />
                Online-Video
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                <MapPin className="w-3 h-3" />
                In der Kanzlei
              </span>
            )}
          </div>
        </div>

        {/* RANDARE CONDIȚIONATĂ MOBIL: Buton sus */}
        {isMobile && (
          <div className="mb-6">
            <AppointmentJoinButton appointment={appointment!} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6"> 
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4">
            {/* Appointment Info */}
            <div className="bg-white rounded-lg border border-gray-200 p-5">
              <h2 className="text-base font-semibold text-text-primary mb-4">Termininformationen</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" fill='#595959' viewBox="0 0 24 24"><path d="M22.502 13.5v8.25a.75.75 0 0 1-.75.75h-19.5a.75.75 0 0 1-.75-.75V5.25a.75.75 0 0 1 .75-.75h19.5a.75.75 0 0 1 .75.75zm1.5 0V5.25A2.25 2.25 0 0 0 21.752 3h-19.5a2.25 2.25 0 0 0-2.25 2.25v16.5A2.25 2.25 0 0 0 2.252 24h19.5a2.25 2.25 0 0 0 2.25-2.25zm-23.25-3h22.5a.75.75 0 0 0 0-1.5H.752a.75.75 0 0 0 0 1.5M7.502 6V.75a.75.75 0 0 0-1.5 0V6a.75.75 0 0 0 1.5 0m10.5 0V.75a.75.75 0 0 0-1.5 0V6a.75.75 0 0 0 1.5 0"/>
                      </svg>
                      <span className="text-sm md:mt-0.5 md:text-xs font-medium text-placeholder">Datum</span>
                    </div>
                    <p className="text-sm font-semibold text-text-primary">{formatDate(appointment!.start_datetime)}</p>
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill='#595959' width="16px"><path d="M21.75 12c0 5.385-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12 6.615 2.25 12 2.25s9.75 4.365 9.75 9.75m1.5 0C23.25 5.787 18.213.75 12 .75S.75 5.787.75 12 5.787 23.25 12 23.25 23.25 18.213 23.25 12m-10.5 0V8.25a.75.75 0 0 0-1.5 0V12a.75.75 0 0 0 1.5 0m-1.28.53 4.687 4.688a.75.75 0 0 0 1.06-1.06L12.53 11.47a.75.75 0 0 0-1.06 1.06"></path>
                      </svg>
                      <span className="text-sm md:mt-0.5 md:text-xs font-medium text-placeholder">Uhrzeit</span>
                    </div>
                    <p className="text-sm font-semibold text-text-primary">
                      {formatTime(appointment!.start_datetime)} - {formatTime(appointment!.end_datetime)}
                    </p>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-2 mb-1">
                    {appointment!.is_physical_appointment ? <MapPin className="w-4 h-4 text-placeholder" /> : <Video className="w-4 h-4 text-placeholder" />}
                    <span className="text-xs font-medium text-placeholder">Art der Beratung</span>
                  </div>
                  <p className="text-sm font-semibold text-text-primary mb-1">
                    {appointment!.is_physical_appointment ? 'In der Kanzlei' : 'Online-Video'}
                  </p>
                  <p className="text-xs text-placeholder">
                    {appointment!.is_physical_appointment ? 'In der Kanzlei des Anwalts' : 'Sichere Verbindung über Juravia'}
                  </p>
                </div>

                {appointment!.notes && (
                  <div className="border-t border-gray-100 pt-4">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="w-4 h-4 text-gray-400" />
                      <span className="text-xs font-medium text-gray-500">Notizen</span>
                    </div>
                    <p className="text-sm text-gray-700">{appointment!.notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Azure appointment documents — list existing + add/download/delete. */}
            {appointmentId && (
              <AppointmentDocumentsSection
                appointmentId={appointmentId}
                title="Dokumente"
              />
            )}

            {/* Payment Info */}
            <div className="bg-white rounded-lg border border-gray-200 p-5">
              <h2 className="text-base font-semibold text-text-primary mb-4">Zahlungsdetails</h2>

              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-placeholder">Dauer der Beratung</span>
                  <span className="font-semibold text-text-primary">{appointment!.duration_minutes} Minuten</span>
                </div>

                <div className="flex justify-between items-center text-sm">
                  <span className="text-placeholder">Zahlungsstatus</span>
                  {appointment!.is_physical_appointment ? (
                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-teal-100 text-teal-700">
                      Kostenlos
                    </span>
                  ) : isPaymentConfirmed ? (
                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-700">
                      Bezahlt
                    </span>
                  ) : (
                    <span className="text-sm font-semibold text-placeholder">-</span>
                  )}
                </div>

                {appointment!.payment_transaction_id && (
                  <div className="flex justify-between items-start text-xs">
                    <span className="text-placeholder">Transaktions-ID</span>
                    <span className="font-mono text-placeholder break-all text-right max-w-50">
                      {appointment!.payment_transaction_id}
                    </span>
                  </div>
                )}
                
                {/* --- SECȚIUNE NOUĂ PENTRU VOUCHER --- */}
                {hasDiscount && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-placeholder flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      Rabatt angewendet ({appointment!.voucher_code})
                    </span>
                    <span className="font-semibold text-green-600">
                      -{parseFloat(appointment!.discount_amount || '0').toFixed(2)} EUR
                    </span>
                  </div>
                )}
                
                <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between items-center">
                  <span className="flex gap-2 text-sm font-semibold text-text-primary items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px"><path d="M.311 2.56v6.257a3.75 3.75 0 0 0 1.098 2.651l11.56 11.562a2.25 2.25 0 0 0 3.182 0l6.88-6.88a2.25 2.25 0 0 0 0-3.181L11.468 1.408A3.75 3.75 0 0 0 8.818.31H2.56A2.25 2.25 0 0 0 .31 2.56zm1.5 0a.75.75 0 0 1 .75-.75h6.257a2.25 2.25 0 0 1 1.59.659l11.562 11.56a.75.75 0 0 1 0 1.06l-6.88 6.88a.75.75 0 0 1-1.06 0L2.47 10.409a2.25 2.25 0 0 1-.659-1.59zm5.25 3.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0m1.5 0a2.25 2.25 0 1 0-4.5 0 2.25 2.25 0 0 0 4.5 0"></path>
                  </svg>Gesamtpreis: </span>

                  {/* Endpreis-Anzeige, angepasst für Rabatte */}
                  <div className="text-right">
                    {hasDiscount && (
                       <span className="text-xs text-placeholder line-through mr-2">
                         {basePrice.toFixed(2)} EUR
                       </span>
                    )}
                    <span className="text-lg font-bold text-text-primary">
                       {parseFloat(appointment!.total_price).toFixed(2)} EUR
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Section */}
            {(appointment!.can_be_cancelled || appointment!.can_be_rescheduled) && appointment!.status !== 'cancelled' && (
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <h2 className="text-sm font-semibold text-text-primary mb-3">Aktionen</h2>
                <div className="space-y-2">
                  {appointment!.can_be_rescheduled && (
                    <button
                      onClick={() => setIsRescheduleModalOpen(true)}
                      className="w-full px-4 py-3 rounded-lg border-2 border-blue-300 text-blue-700 font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <CalendarIcon className="w-4 h-4" />
                      Termin verschieben
                    </button>
                  )}

                  {appointment!.can_be_cancelled && (
                    <button
                      onClick={() => setIsCancelModalOpen(true)}
                      className="w-full px-4 py-3 rounded-lg border-2 border-red-300 text-red-700 font-semibold hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      Termin stornieren
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Refund Info */}
            {appointment!.status === 'cancelled' && appointment!.refund_status !== 'none' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-blue-900 mb-1">Erstattungsstatus</h3>
                    <p className="text-sm text-blue-700">
                      {appointment!.refund_status_display}
                    </p>
                    {appointment!.refund_requested_at && (
                      <p className="text-xs text-blue-600 mt-1">
                        Beantragt am {formatDate(appointment!.refund_requested_at)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            
            {/* Lawyer Card */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="bg-blue-600 px-5 py-4">
                <div className="flex items-center gap-3">
                  <img 
                    src={appointment!.lawyer_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(appointment!.lawyer_name)}&background=3b82f6&color=fff`}
                    alt={appointment!.lawyer_name}
                    className="w-12 h-12 rounded-lg border-2 border-white/20"
                  />
                  <div>
                    <p className="text-sm font-bold text-white">{appointment!.lawyer_name}</p>
                    <p className="text-xs text-blue-100">Anwalt</p>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gray-200 px-4 py-3 bg-gray-50 space-y-2">
                {appointment!.lawyer_email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-xs text-gray-600">{appointment!.lawyer_email}</span>
                  </div>
                )}
                {appointment!.lawyer_phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-xs text-gray-600">{appointment!.lawyer_phone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* RANDARE CONDIȚIONATĂ DESKTOP: Buton în Sidebar */}
            {!isMobile && (
              <AppointmentJoinButton appointment={appointment!} />
            )}
          </div>
        </div>
      </div>

      <CancelAppointmentModal
        appointment={appointment!}
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onSuccess={refreshAfterMutation}
      />

      <RescheduleAppointmentModal
        appointment={appointment!}
        isOpen={isRescheduleModalOpen}
        onClose={() => setIsRescheduleModalOpen(false)}
        onSuccess={refreshAfterMutation}
      />
    </div>
  );
}