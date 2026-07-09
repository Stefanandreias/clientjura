'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, ChevronRight, CalendarX, AlertCircle } from 'lucide-react';
import { getLawyerAvailability, isTimeSlotBooked } from '@/lib/services/lawyers/availability';

interface Offering {
  id: string;
  duration_minutes: number;
  price: number;
}

interface MobileBookingWidgetProps {
  lawyerId: string;
  offerings: Offering[];
  onContinue: (date: string, time: string, offeringId: string) => void;
}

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

interface DayData {
  dayName: string;
  dayNumber: string;
  fullDate: string;
  monthName: string;
  year: number;
  isToday: boolean;
  isTomorrow: boolean;
}

const getNext30Days = (): DayData[] => {
  const days: DayData[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dayNameFormatter = new Intl.DateTimeFormat('de-AT', { weekday: 'short' });
  const monthFormatter = new Intl.DateTimeFormat('de-AT', { month: 'short' });

  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const fullDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    
    let dayName = dayNameFormatter.format(date).replace('.', '');
    dayName = dayName.charAt(0).toUpperCase() + dayName.slice(1);
    
    let monthName = monthFormatter.format(date).replace('.', '');
    monthName = monthName.charAt(0).toUpperCase() + monthName.slice(1);

    days.push({
      dayName,
      dayNumber: String(date.getDate()).padStart(2, '0'),
      fullDate,
      monthName,
      year: date.getFullYear(),
      isToday: i === 0,
      isTomorrow: i === 1,
    });
  }
  return days;
};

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

function formatTimeDisplay(timeStr: string): string {
  if (!timeStr) return '';
  return timeStr.substring(0, 5);
}

export default function MobileBookingWidget({
  lawyerId,
  offerings,
  onContinue,
}: MobileBookingWidgetProps) {
  const [daysData] = useState<DayData[]>(() => getNext30Days());
  const [currentDay, setCurrentDay] = useState<DayData>(daysData[0]);
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
  
  const [displaySlots, setDisplaySlots] = useState<{time: string, isBooked: boolean, originalSlot?: AvailabilitySlot}[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // Netzwerk-/Serverfehler bleibt lokal im Widget (kein globaler Toast) und wird
  // inline angezeigt, getrennt vom normalen "keine Slots"-Zustand.
  const [hasAvailabilityError, setHasAvailabilityError] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchSlots = async () => {
      if (!lawyerId || !currentDay) return;
      
      setIsLoading(true);
      setSelectedSlot(null);
      setDisplaySlots([]);
      setHasAvailabilityError(false);

      try {
        const data = await getLawyerAvailability(lawyerId, currentDay.fullDate);
        
        if (!isMounted) return;
        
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

        data.offerings_with_availability.forEach(offering => {
          offering.availability_slots.forEach(slot => {
            const timeSlots = generateTimeGrid(slot.start_time, slot.end_time);

            timeSlots.forEach(timeStr => {
              const time = timeStr.substring(0, 5);
              
              const booked = isTimeSlotBooked(
                time,
                currentDay.fullDate,
                data.booked_appointments,
                offering.offering_id
              );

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
        setHasAvailabilityError(true);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    
    fetchSlots();
    return () => { isMounted = false; };
  }, [currentDay?.fullDate, lawyerId]);

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 150, behavior: 'smooth' });
    }
  };

  const handleContinue = () => {
    if (currentDay && selectedSlot) {
      const timeStr = formatTimeDisplay(selectedSlot.start_time);
      const offeringId = selectedSlot.offering.id;
      
      onContinue(currentDay.fullDate, timeStr, offeringId);
    }
  };

  const canContinue = currentDay && selectedSlot;

  return (
    <div className="pb-28">
      {/* Header */}
      <div className="mb-5">
        <h3 className="text-base font-semibold text-text-primary mb-1">
          Datum und Uhrzeit wählen
        </h3>
        <p className="text-sm text-placeholder">
          Wählen Sie ein verfügbares Zeitfenster für den Termin
        </p>
      </div>

      {/* Days Horizontal Scroll */}
      <div className="relative -mx-4 px-4 mb-6">
        <div 
          ref={scrollContainerRef}
          className="flex gap-2.5 overflow-x-auto pb-3 scrollbar-hide"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {daysData.map((day) => {
            const isSelected = day.fullDate === currentDay?.fullDate;
            return (
              <button
                key={day.fullDate}
                onClick={() => setCurrentDay(day)}
                className={`
                  relative shrink-0 flex flex-col items-center justify-center w-18 h-22 
                  rounded-2xl border transition-all duration-200
                  ${isSelected 
                    ? 'bg-btn-search border-btn-search-border text-txt-btn' 
                    : 'bg-white border-border-light text-text-primary hover:border-blue-300 hover:bg-blue-50/50 active:scale-95'
                  }
                `}
              >
                <span className={`text-[11px] font-medium uppercase tracking-wide ${isSelected ? 'text-txt-btn' : 'text-gray-400'}`}>
                  {day.dayName}
                </span>
                <span className="text-2xl font-bold my-0.5">
                  {parseInt(day.dayNumber)}
                </span>
                <span className={`text-xs font-medium ${isSelected ? 'text-txt-btn' : 'text-placeholder'}`}>
                  {day.monthName}
                </span>
                
                {/* Only show "Astăzi" badge for today */}
                {day.isToday && (
                  <div className={`
                    absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-semibold
                    ${isSelected ? 'bg-white text-txt-btn' : 'bg-btn-search text-txt-btn'}
                  `}>
                    Heute
                  </div>
                )}
              </button>
            );
          })}
          
          {/* Scroll indicator */}
          <button
            onClick={handleScroll}
            className="shrink-0 flex items-center justify-center w-10 h-22 bg-gray-50 border border-gray-200 rounded-2xl hover:bg-gray-100 active:scale-95 transition-all"
          >
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Time Slots */}
      <div>
        <h4 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-txt-btn"></span>
          Verfügbare Uhrzeiten
        </h4>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
              <span className="text-sm text-gray-400">Wird geladen...</span>
            </div>
          </div>
        ) : hasAvailabilityError ? (
          <div className="flex flex-col items-center justify-center py-16 bg-gray-50 rounded-2xl px-4 text-center">
            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-3">
              <AlertCircle className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-placeholder">Verfügbarkeit konnte nicht geladen werden</p>
            <p className="text-xs text-placeholder mt-1">Bitte versuchen Sie es später erneut</p>
          </div>
        ) : displaySlots.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-gray-50 rounded-2xl">
            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" fill='#595959' viewBox="0 0 24 24"><path d="M22.502 13.5v8.25a.75.75 0 0 1-.75.75h-19.5a.75.75 0 0 1-.75-.75V5.25a.75.75 0 0 1 .75-.75h19.5a.75.75 0 0 1 .75.75zm1.5 0V5.25A2.25 2.25 0 0 0 21.752 3h-19.5a2.25 2.25 0 0 0-2.25 2.25v16.5A2.25 2.25 0 0 0 2.252 24h19.5a2.25 2.25 0 0 0 2.25-2.25zm-23.25-3h22.5a.75.75 0 0 0 0-1.5H.752a.75.75 0 0 0 0 1.5M7.502 6V.75a.75.75 0 0 0-1.5 0V6a.75.75 0 0 0 1.5 0m10.5 0V.75a.75.75 0 0 0-1.5 0V6a.75.75 0 0 0 1.5 0"/>
              </svg>
            </div>
            <p className="text-sm font-medium text-placeholder">Keine verfügbaren Zeitfenster</p>
            <p className="text-xs text-placeholder mt-1">Versuchen Sie einen anderen Tag</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {displaySlots.map((item, idx) => {
              const displayTime = formatTimeDisplay(item.time);
              
              if (item.isBooked) {
                return (
                  <button
                    key={`booked-${idx}`}
                    disabled
                    className="h-11 rounded-full text-sm bg-gray-100 text-gray-300 cursor-not-allowed"
                  >
                    <span className="line-through">{displayTime}</span>
                  </button>
                );
              }

              const isSelected = selectedSlot?.id === item.originalSlot?.id;
              return (
                <button
                  key={item.originalSlot?.id}
                  onClick={() => setSelectedSlot(item.originalSlot!)}
                  className={`
                    h-11 rounded-full transition-all text-sm active:scale-95
                    ${isSelected
                      ? 'bg-[#f0f6fd] border border-focus text-text-primary'
                      : 'bg-white border border-input-border text-text-primary'
                    }
                  `}
                >
                  {displayTime}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Fixed Bottom Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 pb-6 bg-white border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <Button
          onClick={handleContinue}
          disabled={!canContinue}
          className={`
            w-full h-14 text-base font-semibold rounded-sm transition-all
            ${canContinue 
              ? 'bg-btn-search border border-border-search hover:bg-btn-primary-hover text-txt-btn active:scale-[0.98]' 
              : 'bg-gray-100 text-gray-400'
            }
          `}
          size="lg"
        >
          {canContinue ? 'Weiter' : 'Wählen Sie eine Uhrzeit'}
        </Button>
      </div>
    </div>
  );
}