'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  CheckCircle2, 
  MapPin, 
  Video, 
  Loader2, 
  FileText,  
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPlainDate } from '@/lib/services/lawyers/vienna-time';
import AppointmentDocumentsSection from '@/components/appointments/AppointmentDocumentsSection';

export default function ConfirmationPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const type = searchParams.get('type');
  const date = searchParams.get('date');
  const time = searchParams.get('time');
  const paymentIntent = searchParams.get('payment_intent');
  const appointmentId = searchParams.get('appointment_id');

  useEffect(() => {
    // Simulate loading/verification
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-blue-700 animate-spin" />
          <p className="text-slate-600 font-medium text-sm">Die Verarbeitung wird abgeschlossen...</p>
        </div>
      </div>
    );
  }

  const isPhysical = type === 'physical';
  const isOnline = type === 'online';

  // Formatare dată stil enterprise (ex: 12 OCT 2024)
  // formatPlainDate: "YYYY-MM-DD" fără deplasare de zi pe alte fusuri orare
  const formattedDate = date ? formatPlainDate(date, 'de-AT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).toUpperCase() : '-';

  return (
    <div className=" py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Breadcrumb / Top Navigation Hint */}
        <div className="flex items-center text-xs text-slate-500 mb-2">
          <span>Termine</span>
          <ChevronRight className="w-3 h-3 mx-1" />
          <span>Bestätigung</span>
          <ChevronRight className="w-3 h-3 mx-1" />
          <span className="font-semibold text-slate-700">Transaktionsübersicht</span>
        </div>

        {/* Main Enterprise Card */}
        <div className="bg-white rounded-sm border border-border-light overflow-hidden">
          
          {/* Status Bar */}
          <div className="bg-emerald-50 border-b border-emerald-100 px-6 py-4 flex items-center gap-3">
            <div className="bg-emerald-100 p-1.5 rounded-full">
              <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h1 className="text-emerald-900 font-semibold text-sm uppercase tracking-wide">
                {isPhysical ? 'Termin bestätigt' : 'Transaktion genehmigt'}
              </h1>
            </div>
          </div>

          <div className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row gap-8">
              
              {/* Left Column: Key Data Grid */}
              <div className="flex-1 space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-text-primary mb-1">Sitzungsdetails</h2>
                  <p className="text-text-primary text-sm">Die Informationen wurden im System gespeichert.</p>
                </div>

                <div className="grid grid-cols-2 gap-y-6 gap-x-4 border-t border-border-light pt-6">
                  {/* Data Point 1 */}
                  <div>
                    <label className="block text-xs font-semibold text-placeholder tracking-wider mb-1">
                      Datum
                    </label>
                    <div className="flex items-center gap-2 text-text-primary text-sm font-medium">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" viewBox="0 0 24 24"><path d="M22.502 13.5v8.25a.75.75 0 0 1-.75.75h-19.5a.75.75 0 0 1-.75-.75V5.25a.75.75 0 0 1 .75-.75h19.5a.75.75 0 0 1 .75.75zm1.5 0V5.25A2.25 2.25 0 0 0 21.752 3h-19.5a2.25 2.25 0 0 0-2.25 2.25v16.5A2.25 2.25 0 0 0 2.252 24h19.5a2.25 2.25 0 0 0 2.25-2.25zm-23.25-3h22.5a.75.75 0 0 0 0-1.5H.752a.75.75 0 0 0 0 1.5M7.502 6V.75a.75.75 0 0 0-1.5 0V6a.75.75 0 0 0 1.5 0m10.5 0V.75a.75.75 0 0 0-1.5 0V6a.75.75 0 0 0 1.5 0"/>
                      </svg>
                      {formattedDate}
                    </div>
                  </div>

                  {/* Data Point 2 */}
                  <div>
                    <label className="block text-xs font-semibold text-placeholder tracking-wider mb-1">
                      Uhrzeit
                    </label>
                    <div className="flex items-center gap-2 text-text-primary text-sm font-medium">
                      <svg className="bk-icon -streamline-alarm" height="18" role="presentation" width="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.25 12.75a8.25 8.25 0 1 1-16.5 0 8.25 8.25 0 0 1 16.5 0zm1.5 0C21.75 7.365 17.385 3 12 3s-9.75 4.365-9.75 9.75S6.615 22.5 12 22.5s9.75-4.365 9.75-9.75zM6.67 23.585l1.387-2.77a.75.75 0 1 0-1.342-.672L5.33 22.915a.75.75 0 1 0 1.342.671zM12 12H8.609a.75.75 0 0 0 0 1.5H12a.75.75 0 0 0 0-1.5zm-.75-4.5v5.25a.75.75 0 0 0 1.5 0V7.5a.75.75 0 0 0-1.5 0zM1.969 4.336l3.75-3A.75.75 0 1 0 4.78.164l-3.75 3a.75.75 0 1 0 .938 1.172zM18.67 22.915l-1.386-2.772a.75.75 0 1 0-1.342.67l1.386 2.772a.75.75 0 1 0 1.342-.67zm4.297-19.75l-3.75-3a.75.75 0 0 0-.936 1.17l3.75 3a.75.75 0 1 0 .936-1.17z"></path>
                      </svg>
                      {time}
                    </div>
                  </div>

                  {/* Data Point 3 */}
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
                      Ort / Typ
                    </label>
                    <div className="flex items-start gap-2 text-slate-800 font-medium">
                      {isPhysical ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className='pt-1' width="16" viewBox="0 0 24 24"><path d="M15 8.25a3 3 0 1 1-6 0 3 3 0 0 1 6 0m1.5 0a4.5 4.5 0 1 0-9 0 4.5 4.5 0 0 0 9 0M12 1.5a6.75 6.75 0 0 1 6.75 6.75c0 2.537-3.537 9.406-6.75 14.25-3.214-4.844-6.75-11.713-6.75-14.25A6.75 6.75 0 0 1 12 1.5M12 0a8.25 8.25 0 0 0-8.25 8.25c0 2.965 3.594 9.945 7 15.08a1.5 1.5 0 0 0 2.5 0c3.406-5.135 7-12.115 7-15.08A8.25 8.25 0 0 0 12 0"/>
                        </svg>
                      ) : (
                        <Video className="w-4 h-4 text-slate-400 mt-0.5" />
                      )}
                      <div>
                        <span className="block">{isPhysical ? 'Anwaltskanzlei' : 'Online-Videositzung'}</span>
                        <span className="text-xs text-text-primary font-normal">
                          {isPhysical ? 'Details per E-Mail' : 'Sicherer Link erstellt'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Optional documents upload — the appointment already exists,
                      so files are attached to it (never uploaded before creation). */}
                  {appointmentId && (
                    <div className="col-span-2">
                      <AppointmentDocumentsSection appointmentId={appointmentId} />
                    </div>
                  )}

                  {/* Payment Info if Online */}
                  {isOnline && paymentIntent && (
                    <div className="col-span-2 bg-slate-50 p-3 rounded border border-slate-100">
                      <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                        Zahlungs-ID (Stripe)
                      </label>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-3 h-3 text-slate-400" />
                        <span className="text-xs font-mono text-slate-600 break-all">
                          {paymentIntent}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Next Steps & Actions */}
              <div className="md:w-72 bg-slate-50 rounded-lg border border-border-light p-5 h-fit">
                <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-4 border-b border-border-light pb-2">
                  Nächste Schritte
                </h3>
                
                <ul className="space-y-4">
                  <li className="flex gap-3 text-sm text-text-primary">
                    <div className="w-5 h-5 rounded-full bg-white border border-border-light flex items-center justify-center shrink-0 text-xs font-medium text-text-primary">1</div>
                    <span className="leading-snug">
                      Prüfen Sie Ihre E-Mails auf {isPhysical ? 'Zugangsinformationen' : 'den Zugangslink'}.
                    </span>
                  </li>
                  <li className="flex gap-3 text-sm text-text-primary">
                    <div className="w-5 h-5 rounded-full bg-white border border-border-light flex items-center justify-center shrink-0 text-xs font-medium text-text-primary">2</div>
                    <span className="leading-snug">
                      Bereiten Sie die relevanten Unterlagen für das Gespräch vor.
                    </span>
                  </li>
                </ul>

                <div className="mt-8 pt-4 border-t border-slate-200 space-y-3">
                  <Button 
                    onClick={() => router.push('/myaccount/appointments')}
                    className="w-full bg-blue-900 hover:bg-blue-800 text-white shadow-sm h-10 text-sm font-medium"
                  >
                    Meine Buchungen
                  </Button>
                  
                </div>
              </div>
            </div>
          </div>
          
          {/* Enterprise Footer */}
          <div className="bg-slate-50 border-t border-border-light px-6 py-3 flex justify-between items-center text-xs text-placeholder">
            <div className="flex items-center gap-2">
              <FileText className="w-3 h-3" />
              <span>Allgemeine Geschäftsbedingungen</span>
            </div>
            <div className="text-right">
              ENACT ENTERPRISE SYSTEM &copy; {new Date().getFullYear()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
