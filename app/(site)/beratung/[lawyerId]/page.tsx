// app/(site)/programare/[lawyerId]/page.tsx
import { notFound, redirect } from 'next/navigation';
import { Inter } from 'next/font/google';
import BookingFlowClient from '../../rechtsanwaelte/components/booking/BookingFlowClient';
import { getPublicLawyerProfileRSC } from '@/lib/services/lawyers';

const inter = Inter({ subsets: ['latin'] });

type PageProps = {
  params: Promise<{
    lawyerId: string;
  }>;
  searchParams: Promise<{
    date?: string;
    time?: string;
    offering_id?: string;
    duration_minutes?: string;
    price_per_30min?: string;
  }>;
};

export default async function BookingPage({ params, searchParams }: PageProps) {
  // 1. Await params and searchParams
  const { lawyerId } = await params;
  const urlParams = await searchParams;

  // 2. Validate required parameters
  const { date, time, offering_id, duration_minutes, price_per_30min } = urlParams;

  if (!date || !time || !offering_id || !duration_minutes || !price_per_30min) {
    // Missing required parameters - redirect back to the public lawyers listing.
    // (lawyerId is a UUID; the profile route /anwalt/[slug] is slug-only, so we
    // fall back to the listing rather than building an invalid profile URL.)
    redirect('/rechtsanwaelte');
  }

  // 3. Validate UUID format for lawyerId
  const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!UUID_REGEX.test(lawyerId)) {
    notFound();
  }

  // 4. Fetch lawyer data
  let lawyer;
  try {
    lawyer = await getPublicLawyerProfileRSC(lawyerId);
  } catch (error) {
    console.error(`[BookingPage] Failed to fetch lawyer: ${lawyerId}`, error);
    notFound();
  }

  // 5. Calculate base price from price_per_30min and duration
  const pricePerSlot = parseFloat(price_per_30min);
  const durationMin = parseInt(duration_minutes, 10);
  const numberOfSlots = durationMin / 30;
  const basePrice = pricePerSlot * numberOfSlots;

  // 6. Prepare booking details
  const bookingDetails = {
    date,
    time,
    basePrice: Math.round(basePrice * 100) / 100, // Round to 2 decimals
    lawyerId,
    offeringId: offering_id,
    durationMinutes: durationMin,
  };

  return (
    <div className={` bg-white ${inter.className}`}>
      <main className="container mx-auto px-4 py-8 md:py-20 max-w-6xl">
        <BookingFlowClient 
          lawyer={lawyer}
          bookingDetails={bookingDetails}
        />
      </main>
    </div>
  );
}
