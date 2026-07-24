'use client';

import { useState, useEffect } from 'react';
import {
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogClose 
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { BusyIndicator } from '@/components/ui/busy-indicator';
import { ChevronLeft, ChevronRight, Clock, X } from 'lucide-react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  isToday, 
  startOfToday,
  addDays,
  isAfter,
  isBefore,
  getDay,
  addMonths,
  isSameMonth
} from 'date-fns';
import { de } from 'date-fns/locale';
import { getLawyerAvailability } from '@/lib/services/lawyers';

// --- LOGICĂ SLOTURI ---
function generateSlotsFromInterval(startStr: string, endStr: string): string[] {
  const slots: string[] = [];
  const startDate = new Date(`1970-01-01T${startStr}`);
  const endDate = new Date(`1970-01-01T${endStr}`);

  while (startDate < endDate) {
    const timeString = startDate.toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit', hour12: false });
    const formattedTime = timeString.length === 4 ? `0${timeString}` : timeString;
    if (startDate.getTime() < endDate.getTime()) slots.push(formattedTime);
    startDate.setMinutes(startDate.getMinutes() + 30);
  }
  return slots;
}

interface DateSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDate: string; 
  currentTime: string; 
  lawyerId: string;    
  onConfirm: (dateStr: string, timeStr: string) => void;
}

export default function DateSelectionModal({ 
  isOpen, 
  onClose, 
  currentDate, 
  currentTime, 
  lawyerId, 
  onConfirm 
}: DateSelectionModalProps) {
  
  // 1. Definim "AZI" curat (fără oră)
  const today = startOfToday();
  const maxDate = addDays(today, 30);

  // 2. State-uri
  const [viewMonth, setViewMonth] = useState(today);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  // 3. Resetare la deschidere (CRITIC)
  useEffect(() => {
      if (isOpen) {
          // Parsăm data primită sau folosim Azi ca fallback
          let initial = currentDate ? new Date(currentDate) : today;
          
          // Dacă data primită e invalidă sau din trecut, folosim Azi
          if (isNaN(initial.getTime()) || isBefore(initial, today)) {
              initial = today;
          }

          setSelectedDate(initial);
          setViewMonth(startOfMonth(initial)); // Centrăm calendarul pe luna datei selectate
          setSelectedTime(currentTime);
      }
  }, [isOpen, currentDate, currentTime]);

  // 4. Fetch Slots
  useEffect(() => {
    const fetchSlots = async () => {
      if (!isOpen || !selectedDate || !lawyerId) return;

      // Dacă data e în afara intervalului permis, nu căutăm
      if (isBefore(selectedDate, today) || isAfter(selectedDate, maxDate)) {
          setAvailableSlots([]);
          return;
      }
      
      setIsLoadingSlots(true);
      
      // Resetăm ora dacă am schimbat ziua
      if (format(selectedDate, 'yyyy-MM-dd') !== currentDate) {
          setSelectedTime(null);
      }
      setAvailableSlots([]);

      try {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const data = await getLawyerAvailability(lawyerId, dateStr);

        const allGeneratedSlots: string[] = [];

        if (data && Array.isArray(data.offerings_with_availability)) {
        data.offerings_with_availability.forEach((offering) => {
            if (Array.isArray(offering.availability_slots)) {
            offering.availability_slots.forEach((slot) => {
                allGeneratedSlots.push(
                ...generateSlotsFromInterval(slot.start_time, slot.end_time)
                );
            });
            }
        });
        }

        // Filtru pentru ziua de azi (+1h buffer)
        const now = new Date();
        let validSlots = allGeneratedSlots;
        
        if (isSameDay(selectedDate, now)) {
            const minBookingTime = new Date(now.getTime() + 60 * 60 * 1000); 
            validSlots = allGeneratedSlots.filter(timeStr => {
                const slotDateTime = new Date(`${dateStr}T${timeStr}:00`);
                return slotDateTime > minBookingTime;
            });
        }

        setAvailableSlots([...new Set(validSlots)].sort());

      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [selectedDate, lawyerId, isOpen]);

  // 5. Render Calendar Grid
  const renderCalendarGrid = () => {
    const start = startOfMonth(viewMonth);
    const end = endOfMonth(viewMonth);
    const days = eachDayOfInterval({ start, end });
    const startDayIndex = getDay(start); 
    const emptyDaysCount = startDayIndex === 0 ? 6 : startDayIndex - 1;

    // Stabilizare înălțime (6 rânduri)
    const totalCells = 42;
    const currentCells = emptyDaysCount + days.length;
    const extraEmptyCells = totalCells - currentCells;

    return (
      <div className="mb-2 select-none">
        <div className="grid grid-cols-7 mb-2">
            {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => (
                <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">{d}</div>
            ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: emptyDaysCount }).map((_, i) => <div key={`empty-start-${i}`} className="h-9" />)}
            
            {days.map((day) => {
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                
                // CRITIC: Comparație curată fără ore
                // Dezactivăm DOAR dacă e strict înainte de azi sau strict după maxDate
                const isDisabled = isBefore(day, today) || isAfter(day, maxDate);
                
                return (
                    <button
                        key={day.toISOString()}
                        disabled={isDisabled}
                        onClick={() => setSelectedDate(day)}
                        className={`
                            h-9 w-full rounded-lg text-sm flex items-center justify-center transition-all relative
                            ${isDisabled 
                                ? 'text-gray-300 cursor-not-allowed bg-transparent' 
                                : 'hover:bg-[#f0f6fd] text-[#1a1a1a] font-medium cursor-pointer'
                            }
                            ${isSelected 
                                ? 'bg-black text-white hover:bg-black font-bold shadow-md' 
                                : ''
                            }
                            ${!isDisabled && isToday(day) && !isSelected ? 'border border-gray-200 text-black font-bold' : ''}
                        `}
                    >
                        {format(day, 'd')}
                    </button>
                );
            })}

            {Array.from({ length: Math.max(0, extraEmptyCells) }).map((_, i) => (
                <div key={`empty-end-${i}`} className="h-9" />
            ))}
        </div>
      </div>
    );
  };

  const handleSave = () => {
      if (selectedDate && selectedTime) {
          onConfirm(format(selectedDate, 'yyyy-MM-dd'), selectedTime);
          onClose();
      }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-105 bg-white p-0 overflow-hidden rounded-xl gap-0 border-0 shadow-2xl flex flex-col max-h-[85vh]">
        
        <DialogHeader className="p-4 border-b border-gray-100 flex flex-col items-start bg-white shrink-0">
            <DialogTitle className="text-base font-bold text-gray-900">
                Neues Datum wählen
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-500 mt-0.5">
                Verfügbarkeit für die nächsten 30 Tage.
            </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-5">
            
            {/* NAVIGARE LUNI */}
            <div className="flex items-center justify-between mb-4">
                <button 
                    onClick={() => setViewMonth(prev => addMonths(prev, -1))}
                    disabled={isSameMonth(viewMonth, today)}
                    className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                
                <span className="font-bold text-gray-900 capitalize text-sm">
                    {format(viewMonth, 'MMMM yyyy', { locale: de })}
                </span>

                <button 
                    onClick={() => setViewMonth(prev => addMonths(prev, 1))}
                    // Dezactivăm next doar dacă luna următoare e complet în afara intervalului
                    disabled={isSameMonth(viewMonth, maxDate) || isAfter(startOfMonth(addMonths(viewMonth, 1)), maxDate)}
                    className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
            </div>

            {/* CALENDAR */}
            {renderCalendarGrid()}

            {/* SLOTURI */}
            <div className="pt-4 border-t border-gray-100 min-h-55">
                <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                        Zeitfenster für {selectedDate ? format(selectedDate, 'd MMMM', { locale: de }) : '-'}
                    </span>
                </div>

                {isLoadingSlots ? (
                    <div className="flex justify-center items-center h-35">
                        <BusyIndicator delay={0} size="M" />
                    </div>
                ) : availableSlots.length > 0 ? (
                    <div className="grid grid-cols-4 gap-2 content-start">
                        {availableSlots.map((time) => (
                            <button
                                key={time}
                                onClick={() => setSelectedTime(time)}
                                className={`
                                    py-2 rounded-md text-xs font-semibold border transition-all
                                    ${selectedTime === time
                                        ? 'bg-black text-white border-black ring-2 ring-gray-200 ring-offset-1' 
                                        : 'bg-white text-gray-700 border-gray-200 hover:border-black hover:text-black'
                                    }
                                `}
                            >
                                {time}
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-35 bg-gray-50 rounded-lg border border-gray-100 border-dashed">
                        <div className="text-center">
                            <p className="text-xs text-gray-500 font-medium">Keine freien Termine.</p>
                            <p className="text-[10px] text-gray-400 mt-1">Versuchen Sie einen anderen Tag.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end shrink-0">
            <Button 
                onClick={handleSave}
                disabled={!selectedDate || !selectedTime}
                className="w-full bg-black hover:bg-gray-800 text-white font-bold h-10 text-sm"
            >
                Änderung bestätigen
            </Button>
        </div>

      </DialogContent>
    </Dialog>
  );
}
