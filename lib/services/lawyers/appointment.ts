/**
 * Appointment Service - COMPLETE
 * Handles appointment creation, management, cancellation, reschedule, and refund status
 */

import { getApiBase } from '@/lib/services/lawyers/utilis';
import { TokenStorage } from '@/lib/cookies/token-storage';

// ============================================================================
// TYPES
// ============================================================================

export interface CreateAppointmentRequest {
  lawyer_id: string;
  offering_type_id: string;
  start_datetime: string; // ISO format with timezone: "2025-12-08T16:00:00+02:00"
  duration_minutes: 30 | 60;
  notes?: string;
  idempotency_key: string;
}

export interface AppointmentResponse {
  appointment: Appointment;
  requires_payment: boolean;
  client_secret?: string; // Present if requires_payment is true
  payment_deadline?: string; // ISO datetime
  transaction_id?: string; // UUID
  message: string;
}

export interface Appointment {
  id: string;
  client: string; // User ID
  lawyer: string; // Lawyer ID
  offering_type: string; // Offering type ID
  start_datetime: string;
  end_datetime: string;
  status: AppointmentStatus;
  funds_status: FundsStatus;
  total_price: string;
  commission_amount: string;
  lawyer_amount: string;
  notes?: string;
  stripe_payment_intent_id?: string;
  created_at: string;
  updated_at: string;
}

export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

export enum FundsStatus {
  ESCROW = 'escrow',
  AVAILABLE = 'available',
  RELEASED = 'released',
}

// ============================================================================
// CLIENT APPOINTMENTS LIST & DETAIL
// ============================================================================

/**
 * Response for client appointments list
 */
export interface ClientAppointmentListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: ClientAppointment[];
}

/**
 * Client appointment structure (simplified for list view)
 */
export interface ClientAppointment {
  id: string;
  lawyer_name: string;
  client_name: string;
  offering_type_display: string;
  start_datetime: string;
  end_datetime: string;
  duration_minutes: number;
  status: AppointmentStatus;
  status_display: string;
  is_physical_appointment: boolean;
  is_rescheduled: boolean;
  total_price: string;
  funds_status: string;
  created_at: string;
}

/**
 * Extended appointment details (includes client_secret for pending payments)
 * Matches AppointmentSerializer from backend
 */
export interface AppointmentDetail {
  // IDs
  id: string;
  client: string;
  lawyer: string;
  lawyer_id: string;
  offering_type: string;
  
  // Names
  lawyer_name: string;
  lawyer_email: string;
  lawyer_phone: string;
  lawyer_avatar: string;
  client_name: string;
  client_email: string;
  
  // Offering details
  offering_name: string;
  offering_type_display: string;
  offering_type_name: string;
  
  // Datetime
  start_datetime: string;
  end_datetime: string;
  duration_minutes: number;
  
  // Status
  status: AppointmentStatus;
  funds_status: string;
  
  // Pricing
  total_price: string;
  commission_amount: string;
  lawyer_amount: string;
  calculated_price: string;
  price_breakdown: any;

  // === CÂMPURI NOI PENTRU VOUCHER ===
  base_price?: string | null;
  discount_amount?: string | null;
  voucher_code?: string | null;
  // ==================================
  
  // Flags
  is_physical_appointment: boolean;
  is_paid_appointment: boolean;
  can_be_rescheduled: boolean;
  can_be_cancelled: boolean;
  is_rescheduled: boolean;
  
  // Additional info
  notes?: string;
  modification_deadline: string | null;
  time_until_appointment: string | null;
  
  // Cancellation
  cancellation_reason?: string;
  cancelled_at?: string;
  cancelled_by?: string;
  cancelled_by_name?: string;
  
  // Refund
  refund_status: string;
  refund_status_display: string;
  refund_reason?: string;
  refund_requested_at?: string;
  refund_response?: string;
  refund_processed_at?: string;
  
  // Reschedule
  last_rescheduled_at?: string;
  rescheduled_by?: string;
  rescheduled_by_name?: string;
  
  // Transactions
  payment_transaction_id?: string;
  refund_transaction_id?: string;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  
  // Payment (only for pending payments)
  client_secret?: string;
  payment_deadline?: string;
  stripe_payment_intent_id?: string;
}

/**
 * Query parameters for filtering appointments
 */
export interface AppointmentFilters {
  status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  date_from?: string; // YYYY-MM-DD
  date_to?: string; // YYYY-MM-DD
}

/**
 * Get all appointments for the current client
 * Supports filtering by status and date range
 * 
 * @param filters Optional filters for status and date range
 * @returns Paginated list of appointments
 */
export async function getClientAppointments(
  filters?: AppointmentFilters
): Promise<ClientAppointmentListResponse> {
  try {
    const apiBase = getApiBase();
    const token = TokenStorage.getAccessToken();

    if (!token) {
      throw new Error('Not authenticated');
    }

    // Build query string
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.date_from) params.append('date_from', filters.date_from);
    if (filters?.date_to) params.append('date_to', filters.date_to);

    const queryString = params.toString();
    const url = `${apiBase}/api/lawyer/appointment/client/${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch appointments: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[services/appointment] Get client appointments failed:', error);
    throw error;
  }
}

/**
 * Get a single appointment by ID with full details
 * Includes client_secret for pending payments
 * 
 * @param appointmentId Appointment UUID
 * @returns Full appointment details
 */
export async function getAppointmentDetail(
  appointmentId: string
): Promise<AppointmentDetail> {
  try {
    const apiBase = getApiBase();
    const token = TokenStorage.getAccessToken();

    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${apiBase}/api/lawyer/appointment/${appointmentId}/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch appointment: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[services/appointment] Get appointment detail failed:', error);
    throw error;
  }
}

// ============================================================================
// APPOINTMENT CREATION
// ============================================================================

/**
 * Creates a new appointment
 * 
 * Backend Rules:
 * - Lawyer must be verified
 * - Offering type must be active
 * - Start time: minimum 1 hour in future, max 6 months ahead
 * - Duration: only 30 or 60 minutes
 * - Start times: must be on 30-minute intervals (00 or 30)
 * - Idempotency key prevents duplicates
 * 
 * @param data Appointment creation data
 * @returns Appointment response with payment details if needed
 */
export async function createAppointment(
  data: CreateAppointmentRequest
): Promise<AppointmentResponse> {
  try {
    const apiBase = getApiBase();
    const token = TokenStorage.getAccessToken();

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${apiBase}/api/lawyer/appointment/create/`, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        let errorMessage = `Eroare server (${response.status})`;
        let errorDetails = null;
        
        try {
            const body = await response.json();
            
            // Preserve details for validation errors
            if (body.details) {
                errorDetails = body.details;
            }
            
            if (body.error) {
                errorMessage = body.error;
            } else if (body.detail) {
                errorMessage = body.detail;
            } else if (body.message) {
                errorMessage = body.message;
            }
        } catch (e) {
            console.error("Eroare la parsare JSON eroare", e);
        }

        const error: any = new Error(errorMessage);
        if (errorDetails) {
            error.details = errorDetails;
        }
        throw error;
    }

    return await response.json();

  } catch (error) {
    console.error('[services/appointment] Create appointment failed:', error);
    throw error;
  }
}

// ============================================================================
// CANCEL APPOINTMENT
// ============================================================================

export interface CancelAppointmentRequest {
  cancellation_reason?: string;
  refund_idempotency_key?: string; // Required for paid appointments
}

export interface CancelAppointmentResponse {
  appointment: Appointment;
  message: string;
  refund_status: 'eligible' | 'not_eligible' | 'not_applicable' | 'already_requested';
  refund_message: string;
}

/**
 * Cancel an appointment
 * For paid appointments, automatically creates refund if eligible
 * Refund eligibility: cancelled at least X hours before appointment (threshold set by lawyer)
 * 
 * @param appointmentId Appointment UUID
 * @param data Cancellation details
 * @returns Cancellation response with refund status
 */
export async function cancelAppointment(
  appointmentId: string,
  data: CancelAppointmentRequest
): Promise<CancelAppointmentResponse> {
  try {
    const apiBase = getApiBase();
    const token = TokenStorage.getAccessToken();

    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${apiBase}/api/lawyer/appointment/${appointmentId}/cancel/`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      let errorMessage = `Failed to cancel appointment (${response.status})`;
      try {
        const body = await response.json();
        if (body.error) errorMessage = body.error;
        else if (body.detail) errorMessage = body.detail;
      } catch (e) {
        // Ignore parse error
      }
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error('[services/appointment] Cancel appointment failed:', error);
    throw error;
  }
}

// ============================================================================
// RESCHEDULE APPOINTMENT
// ============================================================================

export interface RescheduleAppointmentRequest {
  new_start_datetime: string; // ISO format
  reschedule_reason?: string;
}

export interface RescheduleAppointmentResponse {
  appointment: Appointment;
  message: string;
}

/**
 * Reschedule an appointment to a new date/time
 * Status changes to 'rescheduled', is_rescheduled flag set to true
 * 
 * @param appointmentId Appointment UUID
 * @param data New datetime and reason
 * @returns Updated appointment
 */
export async function rescheduleAppointment(
  appointmentId: string,
  data: RescheduleAppointmentRequest
): Promise<RescheduleAppointmentResponse> {
  try {
    const apiBase = getApiBase();
    const token = TokenStorage.getAccessToken();

    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${apiBase}/api/lawyer/appointment/${appointmentId}/reschedule/`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      let errorMessage = `Failed to reschedule appointment (${response.status})`;
      try {
        const body = await response.json();
        if (body.error) errorMessage = body.error;
        else if (body.detail) errorMessage = body.detail;
      } catch (e) {
        // Ignore parse error
      }
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error('[services/appointment] Reschedule appointment failed:', error);
    throw error;
  }
}

// ============================================================================
// REFUND STATUS
// ============================================================================

export interface RefundInfo {
  id: string;
  status: AppointmentStatus;
  refund_status: string;
  refund_reason: string | null;
  refund_requested_at: string | null;
  refund_processed_at: string | null;
  total_price: string;
  is_paid_appointment: boolean;
  is_physical_appointment: boolean;
  cancelled_at: string | null;
  start_datetime: string;
  cancellation_threshold_hours: number;
  is_refund_eligible: boolean;
  refund_eligibility_message: string;
}

export interface RefundAction {
  action: string;
  label: string;
  description: string;
}

export interface RefundStatusResponse {
  refund_info: RefundInfo;
  actions: RefundAction[];
}

/**
 * Get refund status and eligibility information for an appointment
 * Shows if refund is eligible, pending, processed, or not applicable
 * 
 * @param appointmentId Appointment UUID
 * @returns Refund information and available actions
 */
export async function getRefundStatus(
  appointmentId: string
): Promise<RefundStatusResponse> {
  try {
    const apiBase = getApiBase();
    const token = TokenStorage.getAccessToken();

    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${apiBase}/api/lawyer/appointment/${appointmentId}/refund-status/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch refund status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[services/appointment] Get refund status failed:', error);
    throw error;
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Generates a unique idempotency key for appointment creation
 * Format: {userId}_{lawyerId}_{timestamp}_{random}
 * 
 * @param userId Current user ID
 * @param lawyerId Lawyer ID
 * @returns Unique idempotency key (min 10 chars)
 */
export function generateIdempotencyKey(
  userId: string,
  lawyerId: string
): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${userId}_${lawyerId}_${timestamp}_${random}`;
}

/**
 * Formats date and time to ISO datetime string WITHOUT timezone
 * Converts: "2025-12-08" + "16:00" → "2025-12-08T16:00:00"
 * 
 * @param date Date string (YYYY-MM-DD)
 * @param time Time string (HH:MM)
 * @returns ISO datetime string
 */
export function formatStartDateTime(date: string, time: string): string {
  const dt = new Date(`${date}T${time}:00`);
  const viennaOffset = getViennaOffset(dt);
  return `${date}T${time}:00${viennaOffset}`;
}

function getViennaOffset(dt: Date): string {
  // Vienna: UTC+2 vara (CEST), UTC+1 iarna (CET)
  // Ora de vara 2026: 29 Mar - 25 Oct
  const summerStart = new Date(dt.getFullYear(), 2, 29); // 29 Martie
  const summerEnd = new Date(dt.getFullYear(), 9, 25);   // 25 Octombrie
  return dt >= summerStart && dt < summerEnd ? '+02:00' : '+01:00';
}

/**
 * Validates start datetime is within allowed booking window
 * Must be: 1 hour in future to 6 months ahead
 * 
 * @param startDateTime ISO datetime string
 * @returns True if valid, throws error if not
 */
export function validateBookingTime(startDateTime: string): boolean {
  const now = new Date();
  const startDate = new Date(startDateTime);

  // Must be at least 1 hour in the future
  const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);
  if (startDate < oneHourFromNow) {
    throw new Error(
      'Programarea trebuie făcută cu cel puțin o oră în avans'
    );
  }

  // Cannot be more than 6 months in the future
  const sixMonthsFromNow = new Date(now);
  sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
  if (startDate > sixMonthsFromNow) {
    throw new Error('Nu poți programa cu mai mult de 6 luni în avans');
  }

  return true;
}

/**
 * Validates appointment duration
 * Only 30 or 60 minutes allowed
 * 
 * @param duration Duration in minutes
 * @returns True if valid, throws error if not
 */
export function validateDuration(duration: number): boolean {
  if (duration !== 30 && duration !== 60) {
    throw new Error('Durata trebuie să fie 30 sau 60 de minute');
  }
  return true;
}

/**
 * Validates start time is on 30-minute interval
 * Only :00 or :30 minutes allowed
 * 
 * @param time Time string (HH:MM)
 * @returns True if valid, throws error if not
 */
export function validateTimeInterval(time: string): boolean {
  const [_, minutes] = time.split(':');
  if (minutes !== '00' && minutes !== '30') {
    throw new Error('Ora trebuie să fie la :00 sau :30');
  }
  return true;
}

// ==========================================
// FILE MANAGEMENT
// ==========================================

export interface AppointmentFile {
  id: string;
  file_name: string;
  file_size: number;
  file_size_mb: number;
  file_type: string;
  file_url: string;
  description: string;
  uploaded_at: string;
  uploaded_by_name: string;
  is_image: boolean;
  is_pdf: boolean;
}

export interface UploadFileResponse {
  success: boolean;
  file: AppointmentFile;
  message: string;
}

export interface GetFilesResponse {
  success: boolean;
  files: AppointmentFile[];
  count: number;
}

export interface DeleteFileResponse {
  success: boolean;
  message: string;
}

/**
 * Upload a file to an appointment
 */
export async function uploadAppointmentFile(
  appointmentId: string,
  file: File,
  description?: string
): Promise<UploadFileResponse> {
  const apiBase = getApiBase(); // ← ADAUGĂ
  const token = TokenStorage.getAccessToken(); // ← SCHIMBAT
  
  if (!token) {
    throw new Error('Authentication required');
  }

  const formData = new FormData();
  formData.append('file', file);
  
  if (description) {
    formData.append('description', description);
  }

  const response = await fetch(
    `${apiBase}/api/lawyer/appointment/${appointmentId}/files/upload/`, // ← SCHIMBAT
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to upload file');
  }

  return await response.json();
}

/**
 * Get all files for an appointment
 */
export async function getAppointmentFiles(
  appointmentId: string
): Promise<AppointmentFile[]> {
  const apiBase = getApiBase(); // ← ADAUGĂ
  const token = TokenStorage.getAccessToken(); // ← SCHIMBAT
  
  if (!token) {
    throw new Error('Authentication required');
  }

  const response = await fetch(
    `${apiBase}/api/lawyer/appointment/${appointmentId}/files/`, // ← SCHIMBAT
    {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch files');
  }

  const data: GetFilesResponse = await response.json();
  return data.files || [];
}

/**
 * Delete a file from an appointment
 * Only the user who uploaded the file can delete it
 */
export async function deleteAppointmentFile(
  appointmentId: string,
  fileId: string
): Promise<DeleteFileResponse> {
  const apiBase = getApiBase(); // ← ADAUGĂ
  const token = TokenStorage.getAccessToken(); // ← SCHIMBAT
  
  if (!token) {
    throw new Error('Authentication required');
  }

  const response = await fetch(
    `${apiBase}/api/lawyer/appointment/${appointmentId}/files/${fileId}/delete/`, // ← SCHIMBAT
    {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to delete file');
  }

  return await response.json();
}

/**
 * Validate file before upload
 */
export function validateFile(file: File): { valid: boolean; error?: string } {
  const MAX_SIZE = 2 * 1024 * 1024; // 2MB
  const ALLOWED_TYPES = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/zip',
    'application/x-zip-compressed',
    'application/x-rar-compressed',
    'application/x-rar',
  ];

  if (file.size > MAX_SIZE) {
    return {
      valid: false,
      error: 'Fișierul depășește limita de 2MB',
    };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Tip de fișier neacceptat. Permise: PDF, JPG, PNG, DOC, DOCX, XLS, XLSX, ZIP, RAR',
    };
  }

  return { valid: true };
}