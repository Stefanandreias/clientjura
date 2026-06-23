'use client';

import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Inter } from 'next/font/google';
import useSWR from 'swr';
import { 
  Clock, MapPin, Video, ArrowUpRight, CheckCircle2,
  XCircle, AlertCircle, Timer, RefreshCw, AlertOctagon, FileCheck, LucideIcon
} from 'lucide-react';
import { getClientAppointments } from '@/lib/services/lawyers/appointment';
import { formatViennaDate, formatViennaTime } from '@/lib/services/lawyers/vienna-time';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

// --- INTERFEȚE ---
interface Appointment {
  id: string;
  lawyer_name: string;
  start_datetime: string;
  end_datetime: string;
  status: string;
  is_physical_appointment: boolean;
  total_price: string | number;
}

// --- HELPER FUNCTIONS ---
// Anzeige nach Wiener Zeit (Geschäftszeit), unabhängig von der Zeitzone des Besuchers
const getDateParts = (datetime: string) => {
  return {
    dayName: formatViennaDate(datetime, 'de-AT', { weekday: 'short' }).toUpperCase().replace('.', ''),
    dayNum: Number(formatViennaDate(datetime, 'de-AT', { day: 'numeric' })),
    monthName: formatViennaDate(datetime, 'de-AT', { month: 'short' }).toUpperCase().replace('.', ''),
  };
};

const getTimeInterval = (start: string, end: string) => {
  const s = formatViennaTime(start, 'de-AT');
  const e = formatViennaTime(end, 'de-AT');
  return `${s} - ${e}`;
};

// --- STATUS COMPONENT ---
type StatusConfig = { label: string; style: string; icon: LucideIcon; };
const STATUS_CONFIGS: Record<string, StatusConfig> = {
  confirmed: { label: 'Bestätigt', style: 'text-emerald-700 bg-emerald-50 border-emerald-100', icon: CheckCircle2 },
  pending: { label: 'Ausstehend', style: 'text-amber-700 bg-amber-50 border-amber-100', icon: Timer },
  cancelled: { label: 'Storniert', style: 'text-rose-700 bg-rose-50 border-rose-100', icon: XCircle },
  completed: { label: 'Abgeschlossen', style: 'text-blue-700 bg-blue-50 border-blue-100', icon: FileCheck },
  rescheduled: { label: 'Verschoben', style: 'text-purple-700 bg-purple-50 border-purple-100', icon: RefreshCw },
  interrupted: { label: 'Unterbrochen', style: 'text-orange-700 bg-orange-50 border-orange-100', icon: AlertCircle },
  failed: { label: 'Fehlgeschlagen', style: 'text-slate-600 bg-slate-100 border-slate-200', icon: AlertOctagon }
};

const StatusBadge = ({ status }: { status: string }) => {
  const normalizedStatus = status?.toLowerCase() || 'pending';
  const config = STATUS_CONFIGS[normalizedStatus] || STATUS_CONFIGS.pending;
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] sm:text-xs font-bold uppercase tracking-wide border ${config.style}`}>
      <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
      {config.label}
    </span>
  );
};

const fetcher = async () => {
  const response = await getClientAppointments();
  return response.results;
};

export default function ProgramariPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  const { data: appointments = [], error, isLoading } = useSWR<Appointment[]>(
    user ? ['client-appointments', user?.id] : null, 
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
    }
  );

  const displayedAppointments = useMemo(() => {
    if (!appointments || !Array.isArray(appointments)) return [];

    const now = new Date();
    
    return appointments
      .filter((apt) => {
        const aptDate = new Date(apt.start_datetime);
        return activeTab === 'upcoming' ? aptDate >= now : aptDate < now;
      })
      .sort((a, b) => {
        const dateA = new Date(a.start_datetime).getTime();
        const dateB = new Date(b.start_datetime).getTime();
        return activeTab === 'upcoming' ? dateA - dateB : dateB - dateA;
      });
  }, [appointments, activeTab]);

  // --- MODIFICAREA AICI ---
  useEffect(() => {
    // Dacă nu se mai încarcă datele de auth și userul este null (logout sau neautentificat)
    if (!authLoading && !user) {
      router.push('/'); // <--- Te trimite pe Home Page, nu pe /login
    }
  }, [authLoading, user, router]);

  // Dacă userul nu este autentificat, nu randăm nimic până nu se face redirect-ul
  // Asta previne "flash"-ul de conținut gol
  if (!authLoading && !user) return null;

  if (authLoading || (isLoading && !appointments.length)) {
    return (
      <div className={`min-h-[60vh] flex items-center justify-center bg-slate-50/50 ${inter.className}`}>
        <div className="w-12 h-12 rounded-full border-4 border-violet-100 border-t-violet-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-slate-50/50 text-slate-700 pb-20 ${inter.className}`}>
      
      {/* Header */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-12 md:pt-0 pb-8">
        <h1 className="text-2xl font-extrabold text-text-primary tracking-tight mb-1">
          Termine
        </h1>
        <p className="text-sm text-text-primary mb-8">Verwalten Sie Ihre Termine.</p>

        <div className="bg-rect border border-border-light p-1 rounded-full inline-flex relative w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`flex-1 sm:flex-none text-center relative z-10 rounded-full px-6 py-2.5 text-sm font-medium transition-all duration-300 ${
              activeTab === 'upcoming' ? 'bg-white text-text-primary border border-text-primary' : 'text-text-primary'
            }`}
          >
            Bevorstehend
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`flex-1 sm:flex-none text-center relative z-10 rounded-full px-6 py-2.5 text-sm medium transition-all duration-300 ${
              activeTab === 'past' ? 'bg-white text-text-primary border border-text-primary' : 'text-text-primary'
            }`}
          >
            Vergangen
          </button>
        </div>
      </div>

      {/* Content List */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {error && (
          <div className="bg-rose-50 text-rose-600 px-4 py-3 rounded-2xl mb-6 font-medium text-sm border border-rose-100">
            Beim Laden der Daten ist ein Fehler aufgetreten.
          </div>
        )}

        {displayedAppointments.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-sm px-6">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-2">
             <Clock className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-text-primary mb-0.5">
              {activeTab === 'upcoming' ? 'Keine bevorstehenden Termine' : 'Keine vergangenen Termine'}
            </h3>
            <p className="text-text-primary text-sm mb-8 max-w-xs mx-auto">
              {activeTab === 'upcoming' ? 'Ihr Kalender ist frei.' : 'Sie haben bisher keine Beratung abgeschlossen.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedAppointments.map((apt) => {
              const dateParts = getDateParts(apt.start_datetime);
              return (
                <Link
                  key={apt.id}
                  href={`/myaccount/appointments/${apt.id}`}
                  className="group relative bg-white rounded-sm p-3 sm:p-4 flex gap-4 items-stretch transition-all cursor-pointer border border-border-light hover:border-violet-100 overflow-hidden"
                >
                  <div className="shrink-0 w-16 sm:w-20 bg-white border border-border-light text-text-primary rounded-sm flex flex-col items-center justify-center py-2 transition-colors">
                    <span className="text-[10px] sm:text-xs font-medium uppercase tracking-wider opacity-70">{dateParts.dayName}</span>
                    <span className="text-xl sm:text-2xl font-black leading-none my-0.5">{dateParts.dayNum}</span>
                    <span className="text-[10px] sm:text-xs font-medium uppercase tracking-wider opacity-70">{dateParts.monthName}</span>
                  </div>

                  <div className="flex-1 flex flex-col justify-center py-1 min-w-0">
                    <div className="mb-1.5"><StatusBadge status={apt.status} /></div>
                    <h3 className="text-base font-bold text-text-primary truncate mb-1">{apt.lawyer_name}</h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-placeholder font-medium">
                      <div className="flex items-center gap-1.5">
                        {apt.is_physical_appointment ? <MapPin className="w-4 h-4 text-text-primary" /> : <Video className="w-4 h-4 text-placeholder" />}
                        <span>{apt.is_physical_appointment ? 'In der Kanzlei' : 'Online-Video'}</span>
                      </div>
                      <span className="text-slate-300 hidden sm:inline">•</span>
                      <div className="flex items-center gap-1.5">
                         <Clock className="w-4 h-4 text-placeholder" />
                         <span>{getTimeInterval(apt.start_datetime, apt.end_datetime)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end justify-between py-1 shrink-0 text-right pl-2">
                    <div className="text-sm font-bold">
                      {apt.is_physical_appointment ? (
                        <span className="text-teal-600">Kostenlos</span>
                      ) : (
                        <span className="text-text-primary">
                          {Number(apt.total_price).toFixed(0)} <span className="text-placeholder font-medium text-xs">EUR</span>
                        </span>
                      )}
                    </div>
                    <div className="w-10 h-10 rounded-full bg-slate-50 text-placeholder flex items-center justify-center group-hover:bg-blue-700 group-hover:text-white transition-all scale-90 group-hover:scale-100">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}