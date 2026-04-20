'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CreditCard, CheckCircle2, Lock, ArrowLeft, Video, MapPin } from 'lucide-react';

interface BookingFormProps {
  serviceType: 'physical' | 'online';
  setServiceType: (type: 'physical' | 'online') => void;
  price: number;
  user: { // Datele userului logat
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
}

export default function BookingForm({ serviceType, setServiceType, price, user }: BookingFormProps) {
  const [step, setStep] = useState(1);
  const isFree = serviceType === 'physical';

  // Handler pentru a trece la pasul 2
  const handleNextStep = () => {
    if (isFree) {
        // Dacă e gratuit, finalizăm direct (nu există pasul 2 de plată)
        // AICI AR VENI APELUL API DE CREATE
        alert("Die kostenlose Buchung wird abgeschlossen...");
    } else {
        setStep(2);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="h-full flex flex-col">
      
      {/* Step Indicator */}
      <div className="mb-4 text-xs font-medium text-[#1a1a1a]">
        Schritt {step} von {isFree ? 1 : 2}
      </div>

      <h1 className="text-2xl font-bold text-[#1a1a1a] mb-6">
        {step === 1 ? 'Ihre Angaben' : 'Prüfen und bezahlen'}
      </h1>

      {/* ================= PASUL 1: DETALII ================= */}
      {step === 1 && (
        <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
            
            {/* Card 1: Tip Serviciu */}
            <div className="bg-white border border-border-light rounded-md p-5">
                <h3 className="font-bold text-lg text-[#1a1a1a] mb-4">Wählen Sie die Art des Termins</h3>
                <RadioGroup 
                    value={serviceType} 
                    onValueChange={(val) => setServiceType(val as 'physical' | 'online')}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                    <div className="relative">
                        <RadioGroupItem value="online" id="online" className="peer sr-only" />
                        <Label htmlFor="online" className="flex flex-col p-4 border rounded-md cursor-pointer hover:border-[#00e060] peer-data-[state=checked]:border-[#00e060] peer-data-[state=checked]:bg-[#f2fcf5] peer-data-[state=checked]:ring-1 peer-data-[state=checked]:ring-[#00e060]">
                            <div className="flex justify-between mb-2">
                                <Video className="w-5 h-5 text-[#1a1a1a]" />
                                <span className="font-bold text-sm">{price} €</span>
                            </div>
                            <span className="font-bold text-sm text-[#1a1a1a]">Online-Video</span>
                            <span className="text-xs text-gray-500">Sichere Sitzung</span>
                        </Label>
                    </div>

                    <div className="relative">
                        <RadioGroupItem value="physical" id="physical" className="peer sr-only" />
                        <Label htmlFor="physical" className="flex flex-col p-4 border rounded-md cursor-pointer hover:border-[#00e060] peer-data-[state=checked]:border-[#00e060] peer-data-[state=checked]:bg-[#f2fcf5] peer-data-[state=checked]:ring-1 peer-data-[state=checked]:ring-[#00e060]">
                            <div className="flex justify-between mb-2">
                                <MapPin className="w-5 h-5 text-[#1a1a1a]" />
                                <span className="font-bold text-sm text-green-700">Kostenlos*</span>
                            </div>
                            <span className="font-bold text-sm text-[#1a1a1a]">In der Kanzlei</span>
                            <span className="text-xs text-gray-500">*Die Zahlung erfolgt vor Ort</span>
                        </Label>
                    </div>
                </RadioGroup>
            </div>

            {/* Card 2: Date Personale (Read-only styled as inputs) */}
            <div className="bg-white border border-border-light rounded-md p-5">
                <h3 className="font-bold text-lg text-[#1a1a1a] mb-4">Geben Sie Ihre Daten ein</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="space-y-1">
                        <Label className="text-sm font-bold text-[#1a1a1a]">Vorname <span className="text-red-600">*</span></Label>
                        <div className="relative">
                            <Input value={user.firstName} readOnly className="bg-gray-50 border-gray-300 focus-visible:ring-0 text-[#1a1a1a]" />
                            <CheckCircle2 className="w-4 h-4 text-green-600 absolute right-3 top-3" />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-sm font-bold text-[#1a1a1a]">Nachname <span className="text-red-600">*</span></Label>
                        <div className="relative">
                            <Input value={user.lastName} readOnly className="bg-gray-50 border-gray-300 focus-visible:ring-0 text-[#1a1a1a]" />
                            <CheckCircle2 className="w-4 h-4 text-green-600 absolute right-3 top-3" />
                        </div>
                    </div>
                </div>

                <div className="space-y-1 mb-4">
                    <Label className="text-sm font-bold text-[#1a1a1a]">E-Mail-Adresse <span className="text-red-600">*</span></Label>
                    <div className="relative">
                        <Input value={user.email} readOnly className="bg-gray-50 border-gray-300 focus-visible:ring-0 text-[#1a1a1a]" />
                        <CheckCircle2 className="w-4 h-4 text-green-600 absolute right-3 top-3" />
                    </div>
                    <p className="text-xs text-gray-500">Wir senden eine Bestätigungs-E-Mail an diese Adresse.</p>
                </div>

                <div className="space-y-1">
                    <Label className="text-sm font-bold text-[#1a1a1a]">Telefon <span className="text-red-600">*</span></Label>
                    <div className="relative">
                        <Input value={user.phone} readOnly className="bg-gray-50 border-gray-300 focus-visible:ring-0 text-[#1a1a1a]" />
                        <CheckCircle2 className="w-4 h-4 text-green-600 absolute right-3 top-3" />
                    </div>
                </div>
            </div>

            {/* Card 3: Detalii Suplimentare */}
            <div className="bg-white border border-border-light rounded-md p-5">
                <h3 className="font-bold text-lg text-[#1a1a1a] mb-4">Buchungsdetails</h3>
                <p className="text-sm text-gray-700 mb-2">
                    Bitte beschreiben Sie Ihr rechtliches Anliegen kurz, damit sich der Anwalt vorbereiten kann.
                </p>
                <div className="space-y-1">
                    <Label className="text-sm font-bold text-[#1a1a1a]">Haben Sie besondere Wünsche?</Label>
                    <Textarea 
                        className="min-h-25 border-gray-400 focus:border-[#00e060] focus:ring-1 focus:ring-[#00e060] rounded-md"
                    />
                </div>
            </div>

            {/* Buton Next */}
            <div className="flex justify-end pt-4">
                <Button 
                    onClick={handleNextStep}
                    className="w-full md:w-auto h-12 px-8 bg-[#0057b8] hover:bg-[#004494] text-white font-bold text-base rounded-md"
                    // Nota: Am folosit albastrul Booking.com (#003580) sau varianta mai deschisă.
                    // Daca vrei verdele tau: bg-[#00e060] hover:bg-[#00c455] text-black
                    style={{ backgroundColor: '#0057b8' }} 
                >
                    {isFree ? 'Buchung abschließen' : 'Weiter: Letzte Details'}
                </Button>
            </div>
        </div>
      )}

      {/* ================= PASUL 2: PLATĂ ================= */}
      {step === 2 && !isFree && (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
            
            {/* Payment Card */}
            <div className="bg-white border border-border-light rounded-md p-5">
                <h3 className="font-bold text-lg text-[#1a1a1a] mb-6">Wie möchten Sie bezahlen?</h3>
                
                {/* Selector Metoda (Visual Only for Stripe) */}
                <div className="flex gap-4 mb-6 overflow-x-auto">
                    <div className="border-2 border-[#00e060] bg-[#f2fcf5] rounded-md p-3 px-6 flex flex-col items-center min-w-30 cursor-pointer">
                        <CreditCard className="w-6 h-6 mb-2 text-[#00e060]" />
                        <span className="text-sm font-bold">Neue Karte</span>
                    </div>
                    <div className="border border-gray-200 rounded-md p-3 px-6 flex flex-col items-center min-w-30 opacity-50 cursor-not-allowed grayscale">
                        {/* Fake Google Pay icon */}
                        <div className="w-6 h-6 mb-2 bg-black rounded-full"></div> 
                        <span className="text-sm font-medium">Google Pay</span>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex gap-2 mb-2">
                        {/* Card Logos */}
                        <div className="h-6 w-10 bg-gray-200 rounded"></div>
                        <div className="h-6 w-10 bg-gray-200 rounded"></div>
                        <div className="h-6 w-10 bg-gray-200 rounded"></div>
                    </div>

                    {/* STRIPE ELEMENT PLACEHOLDER - Aici va fi <PaymentElement /> */}
                    <div className="p-6 border border-gray-300 rounded-md bg-gray-50 flex items-center justify-center min-h-50">
                        <p className="text-sm text-gray-500">Das Stripe Payment Element wird hier geladen</p>
                    </div>

                    <div className="flex items-center gap-2 mt-4">
                        <input type="checkbox" id="save-card" className="w-4 h-4 rounded border-gray-300 text-[#00e060] focus:ring-[#00e060]" />
                        <label htmlFor="save-card" className="text-sm text-[#1a1a1a]">Karte für zukünftige Käufe speichern</label>
                    </div>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center pt-4">
                <Button 
                    variant="ghost" 
                    onClick={() => setStep(1)}
                    className="text-[#0057b8] hover:text-[#003580] hover:bg-transparent font-medium p-0 h-auto flex items-center gap-1"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Ihre Angaben prüfen
                </Button>

                <Button 
                    className="w-full md:w-auto h-12 px-8 bg-[#0057b8] hover:bg-[#004494] text-white font-bold text-base rounded-md flex items-center gap-2"
                    style={{ backgroundColor: '#0057b8' }}
                >
                    <Lock className="w-4 h-4" />
                    Buchung abschließen
                </Button>
            </div>
            
            <p className="text-xs text-gray-500 text-center md:text-right">
                Mit Abschluss der Buchung akzeptieren Sie unsere Allgemeinen Geschäftsbedingungen.
            </p>
        </div>
      )}

    </div>
  );
}