import { jsonFetch } from "./utilis";
import { getViennaOffsetISO } from "./vienna-time";
import type { UUID } from "./types";
import { toSitePublicApiUrl } from "@/lib/services/public-api/site-url";

/**
 * Booked appointment structure from backend
 */
export interface BookedAppointment {
  start_datetime: string; // ISO format
  end_datetime: string;
  offering_id: string;
  status: 'confirmed' | 'pending';
}

/**
 * Availability slot structure
 */
export interface AvailabilitySlot {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  offering_id: string;
  offering_name: string;
}

/**
 * Offering with availability
 */
export interface OfferingWithAvailability {
  offering_id: string;
  offering_name: string;
  offering_price_per_30min: number;
  availability_slots: AvailabilitySlot[];
}

/**
 * Enhanced availability response with booked appointments
 */
export interface AvailabilityWithBookingsResponse {
  lawyer_id: string;
  date: string;
  offerings_with_availability: OfferingWithAvailability[];
  booked_appointments: BookedAppointment[];
}

/**
 * Fetch availability for a specific lawyer on a specific date.
 * NEW: Uses public endpoint that includes booked appointments
 * Endpoint: GET /api/public/lawyers/{lawyer_id}/availability/?date=YYYY-MM-DD
 */
export async function getLawyerAvailability(
  lawyerId: UUID,
  date: string // Format: YYYY-MM-DD
): Promise<AvailabilityWithBookingsResponse> {
  const url = toSitePublicApiUrl(
    `/api/public/lawyers/${lawyerId}/availability/?date=${encodeURIComponent(date)}`
  );
  
  return jsonFetch<AvailabilityWithBookingsResponse>(url, {
    cache: 'no-store',
  });
}

/**
 * Helper: Check if a specific time slot is booked
 * @param time Time in HH:MM format (e.g., "13:00")
 * @param date Date in YYYY-MM-DD format
 * @param bookedAppointments Array of booked appointments
 * @param offeringId Optional offering ID to filter by
 */
export function isTimeSlotBooked(
  time: string,
  date: string,
  bookedAppointments: BookedAppointment[],
  offeringId?: string
): boolean {
  // ✅ Tratăm ora ca Vienna time, nu ora browserului
  // (offset real, calculat cu Intl — vezi vienna-time.ts)
  const slotDateTime = new Date(`${date}T${time}:00${getViennaOffsetISO(date, time)}`);

  return bookedAppointments.some(apt => {
    if (offeringId && apt.offering_id !== offeringId) {
      return false;
    }
    const startTime = new Date(apt.start_datetime);
    const endTime = new Date(apt.end_datetime);
    return slotDateTime >= startTime && slotDateTime < endTime;
  });
}
