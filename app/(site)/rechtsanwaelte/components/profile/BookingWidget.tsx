'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BusyIndicator } from '@/components/ui/busy-indicator';
import { ChevronLeft, ChevronRight, CalendarX, ShieldCheck, AlertCircle } from 'lucide-react';
import { getLawyerAvailability, isTimeSlotBooked } from '@/lib/services/lawyers/availability';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

// ==========================================
// 1. HELPERS
// ==========================================

const getNext30Days = () => {
  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dayNameFormatter = new Intl.DateTimeFormat('de-AT', { weekday: 'short' });
  const monthFormatter = new Intl.DateTimeFormat('de-AT', { month: 'long' });

  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const fullDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    
    let dayName = dayNameFormatter.format(date).replace('.', '');
    dayName = dayName.charAt(0).toUpperCase() + dayName.slice(1);
    
    let monthName = monthFormatter.format(date);
    monthName = monthName.charAt(0).toUpperCase() + monthName.slice(1);

    days.push({
      dayName,
      dayNumber: String(date.getDate()).padStart(2, '0'),
      fullDate,
      monthName,
      year: date.getFullYear(),
      isWeekend: [0, 6].includes(date.getDay()),
    });
  }
  return days;
};

function formatTimeDisplay(timeStr: string): string {
  if (!timeStr) return '';
  return timeStr.substring(0, 5);
}

function generateTimeGrid(startStr: string, endStr: string) {
    const slots = [];
    const [startH, startM] = startStr.split(':').map(Number);
    const [endH, endM] = endStr.split(':').map(Number);
    
    let currentMins = startH * 60 + startM;
    const endMins = endH * 60 + endM;

    while (currentMins < endMins) { 
        const h = Math.floor(currentMins / 60);
        const m = currentMins % 60;
        const timeString = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
        slots.push(timeString);
        currentMins += 30;
    }
    return slots;
}

// ==========================================
// 2. TYPES & COMPONENT
// ==========================================

interface AvailabilitySlot {
  id: string;
  start_time: string;
  end_time: string;
  offering: {
    id: string;
    name: string;
    price_per_30min: number;
  };
  duration_minutes: number;
}

interface BookingWidgetProps {
  lawyerId: string;
  className?: string;
  pricePerSession?: string;
  onBookingStart?: (date: string, time: string) => void;
}

export default function BookingWidget({ lawyerId, className = '', pricePerSession, onBookingStart }: BookingWidgetProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  
  const [daysData] = useState(() => getNext30Days());
  const [currentDay, setCurrentDay] = useState(daysData[0]);
  
  const [displaySlots, setDisplaySlots] = useState<{time: string, isBooked: boolean, originalSlot?: AvailabilitySlot}[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  // Fehler beim Laden der Verfügbarkeit bleibt LOKAL im Widget (kein globaler
  // Toast). Unterscheidet einen Netzwerk-/Serverfehler vom normalen Fall
  // "keine Slots" (Nimmt keine Termine an).
  const [hasAvailabilityError, setHasAvailabilityError] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // --- FETCH & GENERATE LOGIC (UPDATED) ---
  useEffect(() => {
    let isMounted = true;
    
    const fetchSlots = async () => {
      if (!lawyerId || !currentDay) return;
      
      setIsLoading(true);
      setSelectedSlot(null);
      setDisplaySlots([]);
      setHasAvailabilityError(false);

      try {
        // NEW: Fetch availability with booked appointments
        const data = await getLawyerAvailability(lawyerId, currentDay.fullDate);
        
        if (!isMounted) return;
        
        // Check if lawyer has no offerings or availability
        const hasOfferings = data.offerings_with_availability && data.offerings_with_availability.length > 0;
        const hasAnySlots = hasOfferings && data.offerings_with_availability.some(
          offering => offering.availability_slots && offering.availability_slots.length > 0
        );
        
        if (!hasOfferings || !hasAnySlots) {
          setDisplaySlots([]);
          setIsLoading(false);
          return;
        }
        
        const allSlots: {time: string, isBooked: boolean, originalSlot?: AvailabilitySlot}[] = [];

        // Process each offering
        data.offerings_with_availability.forEach(offering => {
          offering.availability_slots.forEach(slot => {
            // Generate all 30-min time slots from availability range
            const timeSlots = generateTimeGrid(slot.start_time, slot.end_time);

            timeSlots.forEach(timeStr => {
              const time = timeStr.substring(0, 5); // HH:MM
              
              // NEW: Check if this slot is booked
              const booked = isTimeSlotBooked(
                time,
                currentDay.fullDate,
                data.booked_appointments,
                offering.offering_id
              );

              // Create slot object
              const slotObj: AvailabilitySlot = {
                id: `${slot.id}_${timeStr}`,
                start_time: timeStr,
                end_time: '',
                offering: {
                  id: offering.offering_id,
                  name: offering.offering_name,
                  price_per_30min: offering.offering_price_per_30min,
                },
                duration_minutes: 30,
              };

              allSlots.push({
                time: timeStr,
                isBooked: booked,
                originalSlot: booked ? undefined : slotObj,
              });
            });
          });
        });

        // Filter past slots (1 hour buffer)
        const now = new Date();
        const minBookingTime = new Date(now.getTime() + 60 * 60 * 1000);
        
        const futureSlots = allSlots.filter(slot => {
          const slotDateTime = new Date(`${currentDay.fullDate}T${slot.time}`);
          return slotDateTime > minBookingTime;
        });

        futureSlots.sort((a, b) => a.time.localeCompare(b.time));
        setDisplaySlots(futureSlots);

      } catch (error: any) {
        if (!isMounted) return;
        console.error("Error fetching slots:", error);
        // Kein globaler Toast: der Fehler wird inline im Slot-Bereich angezeigt,
        // damit der Besucher auf der öffentlichen Profilseite nicht durch eine
        // globale Fehlermeldung unterbrochen wird.
        setHasAvailabilityError(true);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    
    fetchSlots();
    return () => { isMounted = false; };
  }, [currentDay?.fullDate, lawyerId]);

  // --- UI HANDLERS ---
  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: direction === 'left' ? -150 : 150, behavior: 'smooth' });
    }
  };

  const handleBookingClick = () => {
    if (!selectedSlot || !currentDay) return;

    if (!isAuthenticated) {
      toast.error('Anmeldung erforderlich', {
        description: 'Sie müssen angemeldet sein, um eine Buchung vorzunehmen.'
      });
      return;
    }

    if (onBookingStart) {
      onBookingStart(currentDay.fullDate, formatTimeDisplay(selectedSlot.start_time));
    }

    const params = new URLSearchParams({
      date: currentDay.fullDate,
      time: formatTimeDisplay(selectedSlot.start_time),
      offering_id: selectedSlot.offering.id,
      duration_minutes: String(selectedSlot.duration_minutes),
      price_per_30min: String(selectedSlot.offering.price_per_30min),
    });
    
    router.push(`/beratung/${lawyerId}?${params.toString()}`);
  };

  const displayMonthTitle = `${currentDay.monthName} ${currentDay.year}`;

  return (
    <div className={`w-full max-w-75 ${className}`}>
        <Card className="rounded-xl border border-gray-200 shadow-xs overflow-hidden bg-white">
        
        {/* HEADER */}
        <div className="p-4 pb-2 border-b border-gray-100">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <div className="text-lg font-bold text-text-primary leading-none">
                        {pricePerSession ? `${pricePerSession} EUR` : 'Termin'}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1.5">
                        {hasAvailabilityError ? (
                          <>
                            <span className="relative flex h-2 w-2">
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-gray-400"></span>
                            </span>
                            <span className="text-xs font-semibold text-gray-500 tracking-tight">
                                Zurzeit nicht abrufbar
                            </span>
                          </>
                        ) : displaySlots.length > 0 ? (
                          <>
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            <span className="text-[10px] font-semibold text-green-700 uppercase tracking-tight">
                                Verfügbar
                            </span>
                          </>
                        ) : (
                          <>
                            <svg xmlns="http://www.w3.org/2000/svg" fill='#d4111e' viewBox="0 0 24 24" width="16px"><path d="M14.25 15.75h-.75a.75.75 0 0 1-.75-.75v-3.75a1.5 1.5 0 0 0-1.5-1.5h-.75a.75.75 0 0 0 0 1.5h.75V15a2.25 2.25 0 0 0 2.25 2.25h.75a.75.75 0 0 0 0-1.5M11.625 6a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5M22.5 12c0 5.799-4.701 10.5-10.5 10.5S1.5 17.799 1.5 12 6.201 1.5 12 1.5 22.5 6.201 22.5 12m1.5 0c0-6.627-5.373-12-12-12S0 5.373 0 12s5.373 12 12 12 12-5.373 12-12"></path>
                              </svg>
                            <span className="text-xs font-semibold text-error tracking-tight">
                            Nimmt keine Termine an
                            </span>
                          </>
                        )}
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-gray-800 capitalize">
                        {displayMonthTitle}
                    </span>
                    <div className="flex gap-1">
                        <button onClick={() => handleScroll('left')} className="p-1 rounded-md border border-gray-100 hover:bg-gray-50 text-gray-600 active:scale-95 transition-transform"><ChevronLeft className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleScroll('right')} className="p-1 rounded-md border border-gray-100 hover:bg-gray-50 text-gray-600 active:scale-95 transition-transform"><ChevronRight className="w-3.5 h-3.5" /></button>
                    </div>
                </div>

                <div className="relative group">
                    <div 
                        ref={scrollContainerRef}
                        className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1"
                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    >
                    {daysData.map((item) => {
                        const isSelected = item.fullDate === currentDay?.fullDate;
                        return (
                        <button
                            key={item.fullDate}
                            onClick={() => setCurrentDay(item)}
                            className={`
                            shrink-0 flex flex-col items-center justify-center w-11 h-14.5 
                            rounded-lg border transition-all duration-200
                            ${isSelected 
                                ? 'bg-[#222222] border-[#222222] text-white shadow-md transform scale-[1.02]' 
                                : 'bg-white border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-800'
                            }
                            `}
                        >
                            <span className="text-[9px] uppercase font-semibold mb-0.5 opacity-90">{item.dayName}</span>
                            <span className="text-base font-bold">{item.dayNumber}</span>
                        </button>
                        );
                    })}
                    </div>
                </div>
            </div>
        </div>

        {/* BODY (SLOTS) */}
        <div className="h-50 relative bg-white">
            <ScrollArea className="h-full w-full p-3">
                {isLoading && (
                    <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center">
                        <BusyIndicator delay={0} size="M" />
                    </div>
                )}

                {!isLoading && hasAvailabilityError && (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 py-6 px-3 text-center">
                    <AlertCircle className="w-8 h-8 mb-2 text-gray-300" />
                    <p className="text-xs font-medium">Verfügbarkeit konnte nicht geladen werden.</p>
                    <p className="text-[10px] opacity-70 mt-0.5">Bitte versuchen Sie es später erneut.</p>
                </div>
                )}

                {!isLoading && !hasAvailabilityError && displaySlots.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 py-6">
                    <CalendarX className="w-8 h-8 mb-2 opacity-30" />
                    <p className="text-xs font-medium">Nicht verfügbar</p>
                    <p className="text-[10px] opacity-70">an diesem Tag</p>
                </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                {!isLoading && displaySlots.map((item, idx) => {
                    const displayTime = formatTimeDisplay(item.time);
                    
                    if (item.isBooked) {
                        return (
                            <button
                                key={`booked-${idx}`}
                                disabled
                                className="py-1.5 px-1 rounded-md text-xs font-semibold border border-red-100 bg-red-50 text-red-300 cursor-not-allowed flex items-center justify-center gap-1 opacity-70 select-none"
                                title="Zeitfenster nicht verfügbar"
                            >
                                <span className="line-through decoration-red-300">{displayTime}</span>
                            </button>
                        );
                    }

                    const isSelected = selectedSlot?.start_time === item.time;
                    return (
                        <button
                            key={item.originalSlot?.id}
                            onClick={() => setSelectedSlot(prev => prev?.id === item.originalSlot?.id ? null : item.originalSlot!)}
                            className={`
                            py-1.5 px-1 rounded-md text-xs font-semibold border transition-all duration-200
                            ${isSelected
                                ? 'bg-[#222222] text-white border-[#222222] shadow-sm transform scale-[1.02]' 
                                : 'bg-white text-gray-700 border-gray-200 hover:border-black hover:text-black'
                            }
                            `}
                        >
                            {displayTime}
                        </button>
                    );
                })}
                </div>
            </ScrollArea>
        </div>

        {/* FOOTER */}
        <div className="p-3 border-t border-gray-100 bg-gray-50/50">
            <Button 
                onClick={handleBookingClick}
                disabled={!selectedSlot}
                className={`
                    w-full h-10 text-sm font-semibold rounded-sm transition-all duration-200
                    ${selectedSlot 
                        ? 'bg-btn-search hover:bg-btn-search-border border border-btn-search-border text-txt-btn shadow-sm transform active:scale-[0.98]' 
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }
                `}
            >
                {selectedSlot ? 'Zeitfenster buchen' : 'Uhrzeit wählen'}
            </Button>
            
            <div className={`
                overflow-hidden transition-all duration-300 ease-in-out
                ${selectedSlot && currentDay ? 'max-h-20 opacity-100 mt-3' : 'max-h-0 opacity-0'}
            `}>
                <div className="bg-white border border-green-100 rounded-md p-2 flex flex-col items-center text-center shadow-sm">
                    <p className="text-[11px] font-semibold text-text-primary">
                        {currentDay?.dayName}, {currentDay?.dayNumber} {currentDay?.monthName} • <span className="text-green-600">{selectedSlot ? formatTimeDisplay(selectedSlot.start_time) : ''}</span>
                    </p>
                    <div className="flex items-center gap-1 mt-1 text-[10px] text-placeholder">
                        <ShieldCheck className="w-3 h-3 text-green-600" />
                        <span>Ihnen wird in diesem Schritt nichts berechnet</span>
                    </div>
                    <div className="flex items-center justify-center gap-1 mt-2">
                      <span className="text-[10px] text-gray-400">
                          Alle Zeiten in Österreichischer Zeit (CET/CEST)
                      </span>
                  </div>
                </div>
                
            </div>
        </div>
        </Card>
    </div>
  );
}
