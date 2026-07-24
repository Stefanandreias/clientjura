'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { BusyIndicator } from '@/components/ui/busy-indicator';
import { User, Mail, Phone, Video, MapPin, Check, ArrowRight, X } from 'lucide-react';
import { toast } from 'sonner';

interface Step1Props {
  user: any;
  serviceType: 'physical' | 'online';
  setServiceType: (t: 'physical' | 'online') => void;
  bookingNotes: string;
  setBookingNotes: (notes: string) => void;
  /** Prețul propriu al consultației online (stabil, independent de tipul selectat) */
  videoPrice: number;
  /** Dezactivează opțiunea Online-Video (avocatul nu poate primi plăți) */
  videoDisabled?: boolean;
  onNext: () => void;
}

export default function Step1Details({
  user,
  serviceType,
  setServiceType,
  bookingNotes,
  setBookingNotes,
  videoPrice,
  videoDisabled = false,
  onNext
}: Step1Props) {
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = async () => {
    setIsSubmitting(true);
    
    try {
      // Call parent's onNext which will create appointment
      await onNext();
    } catch (error: any) {
      // Errors are handled in parent (BookingFlowClient)
      // This catch is just to stop loading state
      console.error('Step1 error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        
        {/* === TITLU GENERAL === */}
        <div className="mb-4 md:mb-6">
            <h2 className="text-xl font-bold text-text-primary tracking-tight">Buchungsdetails</h2>
            <p className="text-sm text-placeholder mt-0.5 md:block">Prüfen Sie die Informationen und wählen Sie die Art des Termins.</p>
        </div>

        {/* ========================================================= */}
        {/* LAYOUT DESKTOP (Rămâne neschimbat - Carduri separate)     */}
        {/* ========================================================= */}
        <div className="hidden md:flex flex-col gap-6">
            
            {/* 1. Card User Desktop */}
            <div className="border border-gray-200 rounded-lg p-3.5 flex flex-row gap-3 items-center bg-gray-50/30">
                <div className="h-9 w-9 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0 text-placeholder">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" viewBox="0 0 24 24"><path d="M16.5 6a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0M18 6A6 6 0 1 0 6 6a6 6 0 0 0 12 0M3 23.25a9 9 0 1 1 18 0 .75.75 0 0 0 1.5 0c0-5.799-4.701-10.5-10.5-10.5S1.5 17.451 1.5 23.25a.75.75 0 0 0 1.5 0"/>
                    </svg>
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-text-primary">{user.firstName} {user.lastName}</p>
                        <span className="bg-[#f0f6ff] text-placeholder text-xs px-1.5 py-0.5 rounded flex items-center gap-1">
                            <svg xmlns="http://www.w3.org/2000/svg" fill='#595959' viewBox="0 0 128 128" width="16px"><path d="M56.33 100a4 4 0 0 1-2.82-1.16L20.68 66.12a4 4 0 1 1 5.64-5.65l29.57 29.46 45.42-60.33a4 4 0 1 1 6.38 4.8l-48.17 64a4 4 0 0 1-2.91 1.6z"></path>
                            </svg> Verifiziert
                        </span>
                    </div>
                    <div className="flex gap-3 text-xs text-placeholder mt-0.5">
                        <span>{user.email}</span>
                        <span className="text-gray-300">|</span>
                        <span>{user.phone}</span>
                    </div>
                </div>
            </div>

            {/* 2. Selector Serviciu Desktop */}
            <div className="space-y-2">
                <Label className="text-sm font-bold text-text-primary">Ort des Termins</Label>
                <RadioGroup 
                    value={serviceType} 
                    onValueChange={(val) => setServiceType(val as 'physical' | 'online')}
                    className="grid grid-cols-2 gap-0"
                >
                    {/* Online Option Desktop */}
                    <div className="relative mr-3">
                        <RadioGroupItem value="online" id="online-desktop" disabled={videoDisabled} className="peer sr-only" />
                        <Label
                            htmlFor="online-desktop"
                            aria-disabled={videoDisabled}
                            className={`flex items-start h-full p-3.5 border border-gray-200 rounded-lg bg-white
                            transition-all duration-200 ${videoDisabled
                              ? 'opacity-50 cursor-not-allowed pointer-events-none'
                              : 'cursor-pointer peer-data-[state=checked]:border-[#00e060] peer-data-[state=checked]:bg-gray-50/50'}`}
                        >
                            <div className="mt-0.5 mr-3 shrink-0">
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${serviceType === 'online' && !videoDisabled ? 'border-[#00e060]' : 'border-gray-300'}`}>
                                    {serviceType === 'online' && !videoDisabled && <div className="w-2 h-2 rounded-full bg-[#00e060]" />}
                                </div>
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <Video className="w-4 h-4" />
                                        <span className="font-semibold text-sm text-text-primary">Online-Video</span>
                                    </div>
                                    {!videoDisabled && <span className="font-bold text-sm text-text-primary">{videoPrice} EUR</span>}
                                </div>
                                {videoDisabled ? (
                                    <p className="text-xs text-placeholder leading-tight">Für diesen Anwalt nicht verfügbar</p>
                                ) : (
                                    <p className="text-xs text-placeholder leading-tight">Sitzung per sicherem Videoanruf.</p>
                                )}
                            </div>
                        </Label>
                    </div>

                    {/* Physical Option Desktop */}
                    <div className="relative">
                        <RadioGroupItem value="physical" id="physical-desktop" className="peer sr-only" />
                        <Label 
                            htmlFor="physical-desktop" 
                            className="flex items-start h-full p-3.5 border border-gray-200 rounded-lg cursor-pointer bg-white 
                            transition-all duration-200
                            peer-data-[state=checked]:border-[#00e060] 
                            peer-data-[state=checked]:bg-gray-50/50"
                        >
                            <div className="mt-0.5 mr-3 shrink-0">
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${serviceType === 'physical' ? 'border-[#00e060]' : 'border-gray-300'}`}>
                                    {serviceType === 'physical' && <div className="w-2 h-2 rounded-full bg-[#00e060]" />}
                                </div>
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <MapPin className="w-4 h-4" />
                                        <span className="font-semibold text-sm text-text-primary">In der Kanzlei</span>
                                    </div>
                                    <span className="font-bold text-sm text-success">Kostenlos</span>
                                </div>
                                <p className="text-xs text-placeholder leading-tight">Persönliches Treffen in der Kanzlei des Anwalts.</p>
                            </div>
                        </Label>
                    </div>
                </RadioGroup>
            </div>

            {/* 3. NOTE Desktop */}
            <div className="space-y-2">
                <Label className="text-sm font-bold text-text-primary">Zusätzliche Details (optional)</Label>
                <Textarea 
                    placeholder="Fügen Sie eine Notiz für den Anwalt hinzu..." 
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    className="min-h-20 text-sm resize-none rounded-lg border-gray-200 focus:border-black bg-white p-3 placeholder:text-placeholder"
                />
            </div>

        </div>

        {/* ========================================================= */}
        {/* LAYOUT MOBILE (Card Complet)                               */}
        {/* ========================================================= */}
        <div className="md:hidden border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
            
            {/* 1. HEADER USER (Compact Strip) */}
            <div className="bg-gray-50/50 p-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                    <p className="text-sm font-bold text-text-primary flex items-center gap-1">
                        {user.firstName} {user.lastName} 
                        <Check className="w-4 h-4" />
                    </p>
                </div>
                <div className="text-right">
                    <p className="text-xs text-placeholder">{user.email}</p>
                    <p className="text-xs text-placeholder">{user.phone}</p>
                </div>
            </div>

            <div className="p-4 space-y-6">
                
                {/* 2. SELECTOR SERVICIU Mobile */}
                <div className="space-y-3">
                    <Label className="text-xs font-semibold text-text-primary uppercase tracking-wide">Art des Termins</Label>
                    <RadioGroup 
                        value={serviceType} 
                        onValueChange={(val) => setServiceType(val as 'physical' | 'online')}
                        className="flex flex-col gap-2"
                    >
                        {/* Mobile Option: Online */}
                        <div className="relative">
                            <RadioGroupItem value="online" id="online-mobile" disabled={videoDisabled} className="peer sr-only" />
                            <Label
                                htmlFor="online-mobile"
                                aria-disabled={videoDisabled}
                                className={`flex items-center p-4 border rounded-lg bg-white transition-all ${videoDisabled
                                  ? 'opacity-50 cursor-not-allowed pointer-events-none'
                                  : 'cursor-pointer peer-data-[state=checked]:border-[#00e060] peer-data-[state=checked]:bg-[#fafffc]'}`}
                            >
                                <div className={`w-4 h-4 rounded-full border mr-3 flex items-center justify-center shrink-0 ${serviceType === 'online' && !videoDisabled ? 'border-[#00e060]' : 'border-gray-300'}`}>
                                    {serviceType === 'online' && !videoDisabled && <div className="w-2 h-2 rounded-full bg-[#00e060]" />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-semibold text-text-primary flex items-center gap-2">
                                            <Video className="w-4 h-4" /> Online-Video
                                        </span>
                                        {videoDisabled ? (
                                            <span className="text-xs text-placeholder">Nicht verfügbar</span>
                                        ) : (
                                            <span className="text-sm font-bold text-text-primary">{videoPrice} EUR</span>
                                        )}
                                    </div>
                                    {videoDisabled && (
                                        <p className="text-xs text-placeholder mt-0.5">Für diesen Anwalt nicht verfügbar</p>
                                    )}
                                </div>
                            </Label>
                        </div>

                        {/* Mobile Option: Physical */}
                        <div className="relative">
                            <RadioGroupItem value="physical" id="physical-mobile" className="peer sr-only" />
                            <Label 
                                htmlFor="physical-mobile" 
                                className="flex items-center p-4 border rounded-lg cursor-pointer bg-white transition-all
                                peer-data-[state=checked]:border-[#00e060] peer-data-[state=checked]:bg-[#fafffc]"
                            >
                                <div className={`w-4 h-4 rounded-full border mr-3 flex items-center justify-center shrink-0 ${serviceType === 'physical' ? 'border-[#00e060]' : 'border-gray-300'}`}>
                                    {serviceType === 'physical' && <div className="w-2 h-2 rounded-full bg-[#00e060]" />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-bold text-text-primary flex items-center gap-2">
                                            <MapPin className="w-4 h-4" /> In der Kanzlei
                                        </span>
                                        <span className="text-sm font-bold text-success">Kostenlos</span>
                                    </div>
                                </div>
                            </Label>
                        </div>
                    </RadioGroup>
                </div>

                {/* 3. NOTE Mobile */}
                <div className="space-y-2">
                    <Label className="text-xs font-bold text-text-primary uppercase tracking-wide">Details (optional)</Label>
                    <Textarea 
                        placeholder="Notiz hinzufügen..." 
                        value={bookingNotes}
                        onChange={(e) => setBookingNotes(e.target.value)}
                        className="min-h-15 text-base resize-none rounded-lg border-gray-200 focus:border-black bg-gray-50/30 p-3 placeholder:text-placeholder"
                    />
                </div>

            </div>
        </div>


        {/* FOOTER ACTION */}
        <div className="pt-2 md:pt-4 flex justify-end md:border-t md:border-gray-100">
            <Button 
                onClick={handleNext}
                disabled={isSubmitting}
                className="w-full md:w-auto bg-btn-search hover:bg-btn-primary-hover text-txt-btn font-bold px-6 h-12 md:h-12 rounded-sm text-base md:text-sm flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isSubmitting ? (
                  <>
                    <BusyIndicator delay={0} size="S" />
                    Wird verarbeitet...
                  </>
                ) : (
                  <>
                    {serviceType === 'physical' ? 'Bestätigen' : 'Weiter zur Zahlung'}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
            </Button>
        </div>

    </div>
  );
}
