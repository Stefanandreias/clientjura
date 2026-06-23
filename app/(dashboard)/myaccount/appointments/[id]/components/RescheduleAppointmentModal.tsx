'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Calendar as CalendarIcon, Clock, Loader2, AlertCircle, CheckCircle, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { rescheduleAppointment, formatStartDateTime } from '@/lib/services/lawyers/appointment';
import { getLawyerAvailability, isTimeSlotBooked } from '@/lib/services/lawyers/availability';
import type { AppointmentDetail } from '@/lib/services/lawyers/appointment';
import { de } from 'date-fns/locale';
import { format, addDays, startOfDay, isSameDay } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

interface RescheduleAppointmentModalProps {
  appointment: AppointmentDetail;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface TimeSlot {
  time: string;
  isBooked: boolean;
}

// Helper functions
function generateTimeGrid(startStr: string, endStr: string): string[] {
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

function generateDateRange(startDate: Date, days: number) {
  return Array.from({ length: days }, (_, i) => addDays(startDate, i));
}

export default function RescheduleAppointmentModal({
  appointment,
  isOpen,
  onClose,
  onSuccess,
}: RescheduleAppointmentModalProps) {
  const [step, setStep] = useState<'date' | 'time' | 'confirm'>('date');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [rescheduleReason, setRescheduleReason] = useState('');
  
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [direction, setDirection] = useState(0);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => startOfDay(new Date()), []);
  const dateRange = useMemo(() => generateDateRange(today, 60), [today]);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setStep('date');
      setSelectedDate(undefined);
      setSelectedTime('');
      setRescheduleReason('');
      setAvailableSlots([]);
      setError(null);
      setSuccessMessage(null);
    }
  }, [isOpen]);

  // Fetch available slots
  useEffect(() => {
    if (!selectedDate || !appointment?.lawyer_id) return;

    const fetchSlots = async () => {
      setIsLoadingSlots(true);
      setAvailableSlots([]);
      setError(null);

      const dateStr = format(selectedDate, 'yyyy-MM-dd');

      try {
        const data = await getLawyerAvailability(appointment.lawyer_id, dateStr);

        const hasOfferings = data.offerings_with_availability && data.offerings_with_availability.length > 0;
        
        if (!hasOfferings) {
          console.log('❌ [DEBUG] No offerings available at all');
          setAvailableSlots([]);
          setIsLoadingSlots(false);
          return;
        }

        const allSlots: TimeSlot[] = [];

        // Process ALL offerings - same as booking flow
        data.offerings_with_availability.forEach((offering) => {
          if (offering.availability_slots && offering.availability_slots.length > 0) {
            offering.availability_slots.forEach((slot) => {
              const timeSlots = generateTimeGrid(slot.start_time, slot.end_time);
              
              timeSlots.forEach(timeStr => {
                const time = timeStr.substring(0, 5);
                const booked = isTimeSlotBooked(
                  time,
                  dateStr,
                  data.booked_appointments,
                  offering.offering_id
                );
                allSlots.push({ 
                  time: timeStr, 
                  isBooked: booked
                });
              });
            });
          }
        });

        // Remove duplicates - if ANY instance is booked, mark as booked
        const slotMap = new Map<string, boolean>();
        allSlots.forEach(slot => {
          const existing = slotMap.get(slot.time);
          if (existing === undefined) {
            slotMap.set(slot.time, slot.isBooked);
          } else {
            // If any instance is booked, mark as booked
            if (slot.isBooked) {
              slotMap.set(slot.time, true);
            }
          }
        });

        let uniqueSlots: TimeSlot[] = Array.from(slotMap.entries()).map(([time, isBooked]) => ({
          time,
          isBooked
        }));

        // Filter out past times if today
        const now = new Date();
        const isToday = isSameDay(selectedDate, now);

        if (isToday) {
          uniqueSlots = uniqueSlots.filter(slot => {
            const [hours, minutes] = slot.time.split(':').map(Number);
            const slotDate = new Date(selectedDate);
            slotDate.setHours(hours, minutes, 0, 0);
            return slotDate > now;
          });
        }
        
        uniqueSlots.sort((a, b) => a.time.localeCompare(b.time));
        setAvailableSlots(uniqueSlots);

      } catch (err: any) {
        console.error('❌ [DEBUG] Error fetching slots:', err);
        
        // Improved error handling
        if (err.response?.status === 404) {
          setError('Der Anwalt hat an diesem Datum keine verfügbaren Zeiten.');
        } else if (err.response?.status === 403) {
          setError('Sie haben keine Berechtigung, diesen Kalender anzuzeigen.');
        } else if (!navigator.onLine) {
          setError('Bitte überprüfen Sie Ihre Internetverbindung.');
        } else {
          setError('Die verfügbaren Zeiten konnten nicht geladen werden. Bitte versuchen Sie es erneut.');
        }
      } finally {
        setIsLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [selectedDate, appointment]);

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime('');
    setError(null);
    setStep('time');
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep('confirm');
  };

  const handleSubmit = async () => {
    if (!selectedDate || !selectedTime) {
      setError('Bitte wählen Sie ein Datum und eine Uhrzeit.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const timeStr = selectedTime.substring(0, 5);
      // Trimitem datetime cu offset-ul Vienei (la fel ca în fluxul de booking),
      // altfel backend-ul interpretează ora naivă greșit (decalaj de 1-2h DST).
      const newStartDatetime = formatStartDateTime(dateStr, timeStr);

      await rescheduleAppointment(appointment.id, {
        new_start_datetime: newStartDatetime,
        reschedule_reason: rescheduleReason.trim() || undefined,
      });

      setSuccessMessage('Der Termin wurde erfolgreich verschoben!');

      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);

    } catch (err: any) {
      console.error('[RescheduleModal] Error:', err);
      
      const serverError = err.response?.data?.non_field_errors?.[0] 
        || err.response?.data?.detail
        || err.message
        || 'Beim Verschieben ist ein Fehler aufgetreten.';
      
      setError(serverError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimeDisplay = (timeStr: string): string => {
    return timeStr.substring(0, 5);
  };

  const goToStep = (newStep: 'date' | 'time' | 'confirm') => {
    const steps = ['date', 'time', 'confirm'];
    const currentIndex = steps.indexOf(step);
    const newIndex = steps.indexOf(newStep);
    setDirection(newIndex > currentIndex ? 1 : -1);
    setStep(newStep);
  };

  const stepVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 50 : -50,
      opacity: 0,
    }),
  };

  const currentStepNumber = step === 'date' ? 1 : step === 'time' ? 2 : 3;

  if (successMessage) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md w-full sm:w-auto p-6">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center justify-center py-8 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4"
            >
              <CheckCircle className="w-8 h-8 text-green-600" />
            </motion.div>
            <h3 className="text-base font-bold text-gray-900 mb-2">Verschiebung erfolgreich</h3>
            <p className="text-sm text-gray-600">{successMessage}</p>
          </motion.div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="
        w-screen h-screen max-w-none m-0 p-0 rounded-none border-0 
        md:w-full md:max-w-3xl md:h-150 md:max-h-[90vh] md:rounded-xl md:border md:m-auto
        flex flex-col gap-0 bg-white overflow-hidden
      ">
        
        {/* Header Section */}
        <div className="shrink-0 bg-white z-20">
          {/* Mobile Close Bar */}
          <div className="md:hidden sticky top-0 border-b px-4 py-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Termin verschieben</h2>
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Schließen"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Desktop Header */}
          <div className="hidden md:block px-6 pt-6 pb-4">
            <DialogTitle className="flex items-center gap-2 mb-1 text-xl font-bold">
              <CalendarIcon className="w-7 h-7 text-blue-600" />
              Termin verschieben
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              Wählen Sie ein neues Datum und eine neue Uhrzeit für Ihren Termin
            </DialogDescription>
          </div>

          {/* Progress Steps */}
          <div className="w-full bg-gray-50/80 border-y border-gray-100 py-3 px-4 md:px-8">
            <div className="flex items-center justify-between max-w-2xl mx-auto w-full">
              {[1, 2, 3].map((num) => (
                <div key={num} className="flex items-center flex-1 last:flex-none">
                  <div className="flex items-center gap-2 md:gap-3">
                    <div className="relative">
                      <motion.div
                        animate={{
                          scale: currentStepNumber === num ? 1.1 : 1,
                          backgroundColor: currentStepNumber >= num ? '#3b82f6' : '#e5e7eb',
                        }}
                        className="w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center font-bold text-white shadow-xs text-xs md:text-sm transition-colors duration-300 z-10 relative"
                      >
                        {currentStepNumber > num ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 md:w-4 md:h-4" viewBox="0 0 128 128" fill="currentColor">
                            <path d="M56.33 102a6 6 0 0 1-4.24-1.75L19.27 67.54A6.014 6.014 0 1 1 27.74 59l27.94 27.88 44-58.49a6 6 0 1 1 9.58 7.22l-48.17 64a6 6 0 0 1-4.34 2.39z"/>
                          </svg>
                        ) : (
                          <div className={`rounded-full ${currentStepNumber === num ? 'bg-white w-2 h-2' : 'bg-gray-400 w-1.5 h-1.5'}`} />
                        )}
                      </motion.div>
                    </div>
                    <span className={`text-xs md:text-sm font-semibold hidden sm:block ${currentStepNumber >= num ? 'text-gray-900' : 'text-gray-400'}`}>
                      {num === 1 ? 'Datum' : num === 2 ? 'Uhrzeit' : 'Bestätigung'}
                    </span>
                  </div>
                  
                  {/* Connecting Line */}
                  {num < 3 && (
                    <div className="flex-1 mx-3 md:mx-4 h-0.5 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-blue-500"
                        initial={{ width: "0%" }}
                        animate={{ width: currentStepNumber > num ? "100%" : "0%" }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 px-4 md:px-8 py-6 overflow-y-auto relative bg-white">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="w-full max-w-2xl mx-auto"
            >
              {/* Step 1: Date Selection */}
              {step === 'date' && (
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-gray-900">Datum wählen</h3>
                  
                  <div className="relative group">
                    <div
                      ref={scrollContainerRef}
                      className="flex gap-2 md:gap-3 overflow-x-auto pb-4 px-1 snap-x snap-mandatory hide-scrollbar"
                      style={{ scrollBehavior: 'smooth' }}
                    >
                      {dateRange.map((date, idx) => {
                        const isSelected = selectedDate && isSameDay(date, selectedDate);
                        const isToday = isSameDay(date, today);
                        const dayName = format(date, 'EEE', { locale: de });
                        const dayNumber = format(date, 'd');
                        const monthName = format(date, 'MMM', { locale: de });

                        return (
                          <motion.button
                            key={idx}
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => handleDateSelect(date)}
                            className={`shrink-0 w-16 h-20 md:w-20 md:h-24 rounded-xl border flex flex-col items-center justify-center gap-0.5 md:gap-1 transition-colors snap-start ${
                              isSelected
                                ? 'border-blue-600 bg-blue-50/80 ring-1 ring-blue-600 shadow-xs'
                                : isToday 
                                  ? 'border-blue-200 bg-blue-50/30'
                                  : 'border-gray-200 bg-white hover:border-gray-300'
                            }`}
                            aria-label={`Datum auswählen: ${format(date, 'dd MMMM yyyy', { locale: de })}`}
                            aria-pressed={isSelected}
                          >
                            <span className={`text-[10px] md:text-xs font-medium uppercase ${isSelected ? 'text-blue-700' : 'text-gray-500'}`}>
                              {isToday ? 'Heute' : dayName}
                            </span>
                            <span className={`text-xl md:text-2xl font-bold ${isSelected ? 'text-blue-700' : 'text-gray-900'}`}>
                              {dayNumber}
                            </span>
                            <span className={`text-[10px] md:text-xs ${isSelected ? 'text-blue-700' : 'text-gray-500'}`}>
                              {monthName}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                    
                    {/* Desktop scroll arrows */}
                    <button
                      type="button"
                      onClick={() => scrollContainerRef.current?.scrollBy({ left: -300, behavior: 'smooth' })}
                      className="hidden md:flex absolute -left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-gray-100 shadow-md items-center justify-center text-gray-600 hover:text-blue-600 hover:border-blue-200 z-10 transition-colors"
                      aria-label="Nach links scrollen"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollContainerRef.current?.scrollBy({ left: 300, behavior: 'smooth' })}
                      className="hidden md:flex absolute -right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-gray-100 shadow-md items-center justify-center text-gray-600 hover:text-blue-600 hover:border-blue-200 z-10 transition-colors"
                      aria-label="Nach rechts scrollen"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <p className="text-sm text-gray-500 text-center mt-2">
                    Wählen Sie ein Datum, um die verfügbaren Zeiten anzuzeigen.
                  </p>
                </div>
              )}

              {/* Step 2: Time Selection */}
              {step === 'time' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-gray-900">
                      Uhrzeit wählen
                    </h3>
                    <button
                      type="button"
                      onClick={() => goToStep('date')}
                      className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 font-medium"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Datum ändern
                    </button>
                  </div>

                  <div className="text-sm text-gray-700 bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-blue-600" />
                    <span className="font-medium">{selectedDate && format(selectedDate, 'EEEE, dd MMMM yyyy', { locale: de })}</span>
                  </div>

                  {isLoadingSlots ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                      <span className="text-sm text-gray-500">Verfügbarkeit wird geprüft …</span>
                    </div>
                  ) : availableSlots.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                      <Clock className="w-12 h-12 mb-3 opacity-30" />
                      <p className="text-base font-medium text-gray-900">Keine Zeiten verfügbar</p>
                      <p className="text-sm">Bitte wählen Sie einen anderen Tag.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 md:gap-3">
                      {availableSlots.map((slot, idx) => {
                        const displayTime = formatTimeDisplay(slot.time);
                        if (slot.isBooked) {
                          return (
                            <div 
                              key={idx} 
                              className="py-2.5 px-2 rounded-lg text-center text-sm font-medium border border-red-100 bg-red-50 text-red-300 cursor-not-allowed"
                              aria-label={`${displayTime} – belegt`}
                            >
                              <span className="line-through">{displayTime}</span>
                            </div>
                          );
                        }
                        return (
                          <motion.button
                            key={idx}
                            type="button"
                            onClick={() => handleTimeSelect(slot.time)}
                            whileHover={{ scale: 1.02, backgroundColor: "#eff6ff", borderColor: "#60a5fa" }}
                            whileTap={{ scale: 0.98 }}
                            className="py-2.5 px-2 rounded-lg border border-gray-200 bg-white text-gray-900 font-semibold text-sm transition-colors shadow-xs hover:shadow-sm"
                            aria-label={`Uhrzeit auswählen: ${displayTime}`}
                          >
                            {displayTime}
                          </motion.button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: Confirmation */}
              {step === 'confirm' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-gray-900">Verschiebung bestätigen</h3>
                    <button
                      type="button"
                      onClick={() => goToStep('time')}
                      className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 font-medium"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Uhrzeit ändern
                    </button>
                  </div>

                  {/* Summary Card */}
                  <motion.div
                    initial={{ scale: 0.98, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white border border-blue-100 rounded-xl p-5 shadow-xs relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                        <CalendarIcon className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Neue Details</p>
                        <p className="text-base font-bold text-gray-900">
                          {selectedDate && format(selectedDate, 'EEEE, dd MMMM yyyy', { locale: de })}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-base font-bold text-blue-600">
                            {formatTimeDisplay(selectedTime)} Uhr
                          </span>
                          <span className="text-gray-300">|</span>
                          <span className="text-sm text-gray-600">
                            {appointment.duration_minutes} Min.
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Reschedule Reason */}
                  <div>
                    <label htmlFor="reschedule-reason" className="block text-sm font-medium text-gray-700 mb-2">
                      Grund der Verschiebung (optional)
                    </label>
                    <Textarea
                      id="reschedule-reason"
                      value={rescheduleReason}
                      onChange={(e) => setRescheduleReason(e.target.value)}
                      placeholder="z. B. Geänderte Arbeitszeiten, gesundheitliche Gründe …"
                      className="min-h-30 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500 resize-none"
                      maxLength={500}
                      disabled={isSubmitting}
                    />
                    <p className="text-xs text-gray-500 mt-2 text-right">
                      {rescheduleReason.length}/500 Zeichen
                    </p>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl"
                  role="alert"
                >
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                    <p className="text-sm text-red-700 font-medium">{error}</p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <DialogFooter className="px-4 md:px-6 py-4 border-t bg-gray-50 gap-3 flex-row shrink-0 mt-auto">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl flex-1 h-11 border-gray-300 hover:bg-gray-100 hover:text-gray-900 font-medium"
          >
            Abbrechen
          </Button>
          
          {step === 'confirm' && (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !selectedDate || !selectedTime}
              className="gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex-1 h-11 font-semibold shadow-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Wird verarbeitet …
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Bestätigen
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </Dialog>
  );
}