'use client';

import { Separator } from '@/components/ui/separator';
import { ShieldCheck, MapPin, Video, Check, Calendar, Clock } from 'lucide-react';
import Image from 'next/image';
import { formatPlainDate } from '@/lib/services/lawyers/vienna-time';
import type { PublicLawyerProfile } from '@/lib/services/lawyers/types';

interface BookingSummaryProps {
  lawyer: PublicLawyerProfile;
  details: {
    date: string;
    time: string;
    price: number;
    originalPrice?: number; // Adăugat pentru reduceri
    discountAmount?: number; // Adăugat pentru reduceri
    serviceType: 'physical' | 'online';
  };
}

export default function BookingSummaryCard({ lawyer, details }: BookingSummaryProps) {
  let dateDisplay = 'Datum nicht angegeben';
  try {
    if (details.date) {
        // formatPlainDate: "YYYY-MM-DD" fără deplasare de zi pe alte fusuri orare
        dateDisplay = formatPlainDate(details.date, 'de-AT', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        });
    }
  } catch (e) {}

  const priceVal = Number(details.price).toFixed(2);
  const hasDiscount = details.discountAmount && details.discountAmount > 0;

  // Iconița și textul serviciului
  const ServiceIcon = details.serviceType === 'online' ? Video : MapPin;
  const serviceText = details.serviceType === 'online' ? 'Online' : 'Kanzlei';
  
  const categoryDisplay = lawyer.categories && lawyer.categories.length > 0 
    ? lawyer.categories[0].title 
    : '';

  return (
    <>
      {/* ============================================================ */}
      {/* 1. DESKTOP VIEW                                             */}
      {/* ============================================================ */}
      <div className="hidden md:block bg-white border border-border-light rounded-lg p-4 shadow-sm sticky top-24">
        
        <div className="flex gap-3 mb-4">
          <div className="relative w-20 h-20 shrink-0">
             <Image 
              src={lawyer.avatar_url || "/assets/profile.webp"} 
              alt={lawyer.business_name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover rounded-lg border border-gray-100"
              priority={true}
            />
          </div>
          <div>
            <h3 className="font-bold text-text-primary text-sm leading-snug mb-1 line-clamp-2">
              {lawyer.business_name}
            </h3>
            
            <div className="flex items-center gap-1 mb-2">
               <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-star w-3 h-3 fill-neutral-900 text-neutral-900" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path>
               </svg>
               <span className="text-xs text-placeholder">Außergewöhnlich · 42 Bewertungen</span>
            </div>
  
            <div className="text-xs text-text-primary font-semibold mt-1 flex flex-col">
              <span>{dateDisplay} · {details.time}</span>
              <span className="text-text-primary font-normal flex items-center gap-1 mt-0.5">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="24" viewBox="0 0 24 24" fill="none">
                    <g clipPath="url(#clip0_4418_9256)">
                    <path d="M12.53 20.4201H6.21C3.05 20.4201 2 18.3201 2 16.2101V7.79008C2 4.63008 3.05 3.58008 6.21 3.58008H12.53C15.69 3.58008 16.74 4.63008 16.74 7.79008V16.2101C16.74 19.3701 15.68 20.4201 12.53 20.4201Z" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M19.52 17.1001L16.74 15.1501V8.84013L19.52 6.89013C20.88 5.94013 22 6.52013 22 8.19013V15.8101C22 17.4801 20.88 18.0601 19.52 17.1001Z" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M11.5 11C12.3284 11 13 10.3284 13 9.5C13 8.67157 12.3284 8 11.5 8C10.6716 8 10 8.67157 10 9.5C10 10.3284 10.6716 11 11.5 11Z" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                    <defs>
                    <clipPath id="clip0_4418_9256"><rect width="24" height="24" fill="white"/></clipPath>
                    </defs>
                  </svg>
                  {serviceText}
              </span>
            </div>
          </div>
        </div>
  
        <Separator className="bg-border-light my-4" />
  
        <div className="space-y-1">
          <div className="flex justify-between items-baseline">
              <span className="text-xl font-bold text-text-primary">Gesamtpreis</span>
              <div className="text-right">
                  {/* Afișare Reducere */}
                  {hasDiscount ? (
                    <>
                      <span className="text-sm text-placeholder line-through mr-2">
                        {Number(details.originalPrice).toFixed(2)} EUR
                      </span>
                      <span className="text-2xl font-bold text-green-600">
                          {priceVal} <span className="text-sm font-normal text-green-600">EUR</span>
                      </span>
                    </>
                  ) : (
                    <span className="text-2xl font-bold text-text-primary">
                        {priceVal} <span className="text-sm font-normal text-placeholder">EUR</span>
                    </span>
                  )}
              </div>
          </div>
          <p className="text-xs text-placeholder text-right">Inklusive aller Gebühren</p>
        </div>
  
        <div className="mt-4 mb-4">
           <p className="text-sm font-bold text-text-primary">Sie zahlen in EUR</p>
           <p className="text-xs text-placeholder leading-snug mt-1">
              Der Preis ist endgültig. Es gibt keine versteckten Buchungskosten.
           </p>
        </div>
  
        <Separator className="bg-border-light my-4" />
  
        <div className="space-y-2">
          <h4 className="text-sm font-bold text-text-primary">Stornierungsbedingungen</h4>
          <p className="text-xs text-success font-semibold flex items-start gap-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" fill='#008234' viewBox="0 0 128 128" width="16px"><path d="M56.33 100a4 4 0 0 1-2.82-1.16L20.68 66.12a4 4 0 1 1 5.64-5.65l29.57 29.46 45.42-60.33a4 4 0 1 1 6.38 4.8l-48.17 64a4 4 0 0 1-2.91 1.6z"></path>
              </svg>
              Kostenlose Stornierung
          </p>
          <p className="text-xs text-placeholder pl-5">
              Sie können bis zu 24 Stunden vor dem Termin kostenlos stornieren.
          </p>
        </div>
  
        <div className="mt-4 border border-border-light rounded p-3 bg-gray-50 flex gap-3 items-start">
          <svg className="bk-icon -streamline-lock_closed" height="24" role="presentation" width="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19.5 16.5v5.25a.75.75 0 0 1-.75.75H5.25a.75.75 0 0 1-.75-.75v-10.5a.75.75 0 0 1 .75-.75h13.5a.75.75 0 0 1 .75.75v5.25zm1.5 0v-5.25A2.25 2.25 0 0 0 18.75 9H5.25A2.25 2.25 0 0 0 3 11.25v10.5A2.25 2.25 0 0 0 5.25 24h13.5A2.25 2.25 0 0 0 21 21.75V16.5zM7.5 9.75V6a4.5 4.5 0 0 1 9 0v3.75a.75.75 0 0 0 1.5 0V6A6 6 0 0 0 6 6v3.75a.75.75 0 0 0 1.5 0zM12 15a1.125 1.125 0 1 0 .004 0h-.006a.75.75 0 0 0 .004 1.5H12a.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5z"></path>
          </svg>
          <div>
              <p className="text-sm font-semibold text-text-primary">Sichere Buchung</p>
              <p className="text-xs text-placeholder leading-tight mt-0.5">
                 Ihre Daten sind durch SSL-Verschlüsselung geschützt.
              </p>
          </div>
        </div>
      </div>


      {/* ============================================================ */}
      {/* 2. MOBILE VIEW (Modern Ticket Style)                         */}
      {/* ============================================================ */}
      <div className="md:hidden bg-white border border-gray-200 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
          
          <div className="p-4 flex gap-4 items-start">
              <div className="relative w-14 h-14 shrink-0">
                  <Image 
                    src={lawyer.avatar_url || "/assets/profile.webp"} 
                    alt={lawyer.business_name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover rounded-lg border border-gray-100"
                    priority={true}
                  />
              </div>

              <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-text-primary line-clamp-1">{lawyer.business_name}</h3>
                  <p className="text-xs text-placeholder mb-2 line-clamp-1">{categoryDisplay}</p>
                  
                  <div className="flex items-center flex-wrap gap-2 text-xs font-medium text-text-primary">
                      <div className="flex items-center gap-1.5 bg-gray-100 p-1.5 rounded text-placeholder">
                          <span className="capitalize pt-0.5">{dateDisplay}</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-gray-100 p-1.5 rounded text-placeholder">
                          <span className='pt-0.5'>{details.time}</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-gray-100 p-1.5 rounded text-placeholder">
                          <span className='pt-0.5'>{serviceText}</span>
                      </div>
                  </div>
              </div>
          </div>

          {/* Partea de Jos: Preț (Separată vizual) */}
          <div className="bg-gray-50 px-4 py-3 border-t border-gray-100 flex justify-between items-center">
              <span className="text-xs font-bold text-text-primary uppercase tracking-wide">Gesamtbetrag</span>
              <div className="text-right">
                  {hasDiscount ? (
                    <>
                      <span className="text-xs text-placeholder line-through mr-2">
                        {Number(details.originalPrice).toFixed(2)} EUR
                      </span>
                      <span className="text-lg font-bold text-green-600">
                          {priceVal} <span className="text-xs font-normal text-green-600">EUR</span>
                      </span>
                    </>
                  ) : (
                    <span className="text-lg font-bold text-text-primary">
                        {priceVal} <span className="text-xs font-normal text-placeholder">EUR</span>
                    </span>
                  )}
              </div>
          </div>
      </div>
    </>
  );
}