'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Video, AlertTriangle, Clock, Lock, ShieldCheck, LucideIcon } from 'lucide-react';

// Tipuri (adaptează după fișierul tău de tipuri)
type AppointmentDetail = {
  id: string;
  start_datetime: string;
  end_datetime: string;
  status: string;
  is_physical_appointment: boolean;
};

type ButtonState = 'active' | 'warning' | 'disabled';

type Props = {
  appointment: AppointmentDetail;
};

export default function AppointmentJoinButton({ appointment }: Props) {
  const router = useRouter();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!now) return null;

  if (appointment.is_physical_appointment) return null;
  if (['cancelled', 'failed', 'completed'].includes(appointment.status)) return null;

  const start = new Date(appointment.start_datetime);
  const end = new Date(appointment.end_datetime);
  const BUFFER_MS = 10 * 60 * 1000; // 10 minute buffer

  const earliestJoinTime = new Date(start.getTime() - BUFFER_MS);
  const hardStopTime = new Date(end.getTime() + BUFFER_MS);

  const formatTimeLeft = (targetDate: Date) => {
    const diff = targetDate.getTime() - now.getTime();
    if (diff <= 0) return "00:00";
    const hours = Math.floor(diff / (60 * 60 * 1000));
    const minutes = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
    const seconds = Math.floor((diff % (60 * 1000)) / 1000);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleJoin = () => {
    // ✅ FIX: Ruta ta existentă din folderul "app/session/[id]"
    router.push(`/session/${appointment.id}`);
  };

  // --- LOGICA STARE ---
  let state: ButtonState = 'disabled';
  let title = '';
  let subtitle = '';
  let Icon: LucideIcon = Video;

  if (now < earliestJoinTime) {
    state = 'disabled';
    title = 'Videositzung';
    subtitle = `Verfügbar in: ${formatTimeLeft(earliestJoinTime)}`;
    Icon = Lock;
  }
  else if (now >= earliestJoinTime && now < start) {
    state = 'active';
    title = 'Anruf beitreten (früh)';
    subtitle = `Beginnt offiziell in ${formatTimeLeft(start)}`;
  }
  else if (now >= start && now < end) {
    state = 'active';
    title = 'Anruf beitreten';
    subtitle = 'Der Anwalt erwartet Sie';
  }
  else if (now >= end && now < hardStopTime) {
    state = 'warning';
    title = 'Letzte Möglichkeit – Jetzt beitreten';
    subtitle = `Schließt in: ${formatTimeLeft(hardStopTime)}`;
    Icon = AlertTriangle;
  }
  else {
    state = 'disabled';
    title = 'Sitzung abgelaufen';
    subtitle = 'Die vorgesehene Zeit ist abgelaufen';
    Icon = Clock;
  }

  // --- STILURI ---
  const getStyles = () => {
    switch (state) {
      case 'active':
        return 'bg-[#008234] text-white border border-[#006e2c] cursor-pointer shadow-md hover:bg-[#006e2c] hover:shadow-lg';
      case 'warning':
        return 'bg-[#d4111e] text-white border-2 border-[#d4111e] hover:bg-[#b20e18] cursor-pointer shadow-md';
      case 'disabled':
      default:
        return 'bg-gray-50 text-gray-400 border-2 border-dashed border-gray-300 cursor-not-allowed';
    }
  };

  const getBadgeStyles = () => {
     if (state === 'disabled') return 'bg-gray-200 text-gray-500';
     if (state === 'active' || state === 'warning') return 'bg-white/20 text-white';
     return 'bg-gray-100 text-gray-800';
  }

  return (
    <div className="mb-6 w-full">
      <button
        onClick={state === 'disabled' ? undefined : handleJoin}
        disabled={state === 'disabled'}
        className={`w-full px-6 py-5 rounded-lg transition-all duration-200 flex flex-col items-center justify-center gap-1 ${getStyles()}`}
      >
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5" />
          <span className="font-bold text-base md:text-lg tracking-tight">
            {title}
          </span>
        </div>
        
        {subtitle && (
          <div className={`text-xs font-semibold px-2 py-0.5 rounded ${getBadgeStyles()}`}>
            {subtitle}
          </div>
        )}
      </button>

      <div className="hidden lg:flex mt-4 p-3 bg-gray-50 rounded-sm border border-gray-100 items-start gap-3">
        <div className="bg-emerald-100 p-1.5 rounded-full shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
        </div>
        <div className="flex flex-col">
          <span className="text-[11px] font-bold text-gray-800 uppercase tracking-tight">
            Sichere Verbindung
          </span>
          <p className="text-[10px] text-gray-600 leading-relaxed mt-0.5">
            Privater, Ende-zu-Ende-verschlüsselter virtueller Raum.
          </p>
        </div>
      </div>
    </div>
  );
}