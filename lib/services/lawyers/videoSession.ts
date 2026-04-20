import { TokenStorage } from '@/lib/cookies/token-storage';

// --- Configurare Base URL ---
// Se asigură că nu avem slash dublu la final
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") || "http://localhost:8000";

// --- Tipuri de date ---

export type UserRole = 'client' | 'lawyer';

// Răspunsul de la Join (Format Daily.co)
export interface DailySessionResponse {
  success: boolean;
  room_url: string; // URL-ul camerei Daily
  token: string;    // Token-ul JWT de acces pentru Daily
  token_expires_at?: string;
  session_status?: 'NOT_STARTED' | 'ACTIVE' | 'ENDED';
}

// Răspunsul pentru Statusul Sesiunii
export interface SessionStatusResponse {
  session_status: 'NOT_STARTED' | 'ACTIVE' | 'ENDED';
  participants_online: number;
  participants: {
    user_id: string;
    role: UserRole;
    is_online: boolean;
    joined_at: string | null;
  }[];
  session_duration_minutes: number | null;
  last_updated: string;
}

// --- Helper Request ---

async function authorizedFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // Preluăm token-ul din stocare (Cookie/LocalStorage)
  const token = TokenStorage.getAccessToken();

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
    ...options.headers,
  } as HeadersInit;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options, // Aici se propagă opțiunile precum `keepalive`
    headers,
    cache: 'no-store', // Evităm cache-ul pentru date live
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    // Extragem mesajul de eroare din structura standard Django DRF
    const errorMessage = errorData.error || errorData.detail || 'Eroare la comunicarea cu serverul video.';
    throw new Error(errorMessage);
  }

  // Dacă serverul răspunde cu 204 No Content, returnăm un obiect gol
  if (res.status === 204) {
    return {} as T;
  }

  return res.json();
}

// --- Serviciul Video Session ---

export const videoSessionService = {

  /**
   * 1. JOIN Session
   * Obține URL-ul camerei și Token-ul Daily de la backend.
   * Endpoint: /api/lawyer/appointment/{id}/session/join/
   */
  joinSession: async (appointmentId: string, role: UserRole = 'client'): Promise<DailySessionResponse> => {
    return authorizedFetch<DailySessionResponse>(`/api/lawyer/appointment/${appointmentId}/session/join/`, {
      method: 'POST',
      body: JSON.stringify({ user_role: role })
    });
  },

  /**
   * 2. LEAVE Session
   * Notifică backend-ul că utilizatorul a părăsit sesiunea.
   * ✅ CRITIC: Folosește `keepalive: true` pentru a funcționa la închiderea paginii.
   */
  leaveSession: async (appointmentId: string): Promise<void> => {
    return authorizedFetch<void>(`/api/lawyer/appointment/${appointmentId}/session/leave/`, {
      method: 'POST',
      body: JSON.stringify({ reason: 'user_left' }),
      keepalive: true // Permite request-ului să supraviețuiască închiderii tab-ului
    });
  },

  /**
   * 3. GET Status
   * Verifică starea sesiunii și participanții conectați.
   * Endpoint: /api/lawyer/appointment/{id}/session/status/
   */
  getSessionStatus: async (appointmentId: string): Promise<SessionStatusResponse> => {
    return authorizedFetch<SessionStatusResponse>(`/api/lawyer/appointment/${appointmentId}/session/status/`, {
      method: 'GET'
    });
  }
};