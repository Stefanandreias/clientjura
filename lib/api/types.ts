// API Types - matching your Django DRF backend

// ─── Common ───
export type Lang = "ro" | "en" | "fr" | "it" | "de" | "es";

// Dacă vei avea și alte roluri în viitor, tipul rămâne extensibil:
export type UserRole = "Client" | "Provider" | "Admin";

// ─── User & Profile ───
// (mai strict: dacă backend-ul poate trimite null pe nume/telefon)
export interface UserProfile {
  id: number;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone_number: string | null;
  two_factor_enabled: boolean;
}

// ─── Generic API Response ───
export interface ApiMessage {
  detail?: string;
  message?: string;
}
export function isApiMessage(v: unknown): v is ApiMessage {
  return !!v && typeof v === "object" && ("detail" in (v as any) || "message" in (v as any));
}

// ─── Auth Requests ───
export interface CheckEmailRequest {
  email: string;
}

export interface SignupRequest {
  email: string;
  phone_number: string;
  password: string;
  confirm_password: string;
  first_name: string;
  last_name: string;
  role: UserRole; // ← acum tipat
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface VerifyOtpRequest {
  verification_token: string;
  otp: string;
}

export interface ResendOtpRequest {
  verification_token: string;
}

export interface GoogleLoginRequest {
  access_token: string;
}

export interface LogoutRequest {
  logout_all?: boolean;
}

// ─── Auth Responses ───
export interface LoginResponse {
  requires_2fa?: boolean;
  verification_token?: string;
}

// ─── Email Change ───
export interface RequestEmailChangeRequest {
  new_email: string;
}

export interface VerifyEmailChangeRequest {
  verification_code: string;
}

// ─── 2FA Management ───
export interface Enable2FARequest {
  enable: true;
  phone_number: string;
}

export interface Disable2FARequest {
  enable: false;
}

export type Toggle2FARequest = Enable2FARequest | Disable2FARequest;

// ─── Password Management ───
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  confirm_new_password: string;
}

export interface ForgotPasswordRequest {
  identifier: string; // email or phone
}

export interface ResetPasswordByTokenRequest {
  token: string;
  new_password: string;
  confirm_new_password: string;
}

export interface ResetPasswordByOtpRequest {
  otp: string;
  identifier: string; // phone
  new_password: string;
  confirm_new_password: string;
}

export type ResetPasswordRequest =
  | ResetPasswordByTokenRequest
  | ResetPasswordByOtpRequest;

export interface ResendResetOtpRequest {
  identifier: string; // phone
}

// ─── Profile Update ───
// Derivă din UserProfile ca să rămână sincronizat în timp:
export type UpdateProfileRequest = Partial<Pick<UserProfile, "first_name" | "last_name">>;
export interface UpdatePhoneRequest {
  phone_number: NonNullable<UserProfile["phone_number"]>;
}
