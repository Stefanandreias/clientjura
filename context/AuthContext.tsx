"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { api, type UserProfile } from "@/lib/api/api";
import { TokenStorage } from "@/lib/cookies/token-storage";
import { SessionExpiryDialog } from "@/components/auth/SessionExpiryDialog";

/* -------------------- Types -------------------- */

type LoginResult =
  | { success: true }
  | { success: false; require2FA: true; verificationToken: string }
  | { success: false; error: string };

export type GoogleLoginResult =
  | { success: true }
  | {
      success: false;
      error?: string;
      detail?: string;
      require2FA?: boolean;
      verificationToken?: string | null;
      emailMasked?: string;
      cooldownSeconds?: number;
    };

type RegisterPayload = {
  email: string;
  phone_number?: string;
  password: string;
  confirm_password: string;
  first_name: string;
  last_name: string;
};

type AuthContextValue = {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  refreshUser: () => Promise<UserProfile | null>;
  login: (email: string, password: string) => Promise<LoginResult>;
  register: (
    payload: RegisterPayload
  ) => Promise<{ success: true } | { success: false; error: string }>;
  logout: (logoutAll?: boolean) => Promise<void>;
  googleLogin: (accessToken: string) => Promise<GoogleLoginResult>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/* -------------------- Utils -------------------- */

function extractErrorMessage(err: unknown): string {
  if (err && typeof err === "object") {
    const anyErr = err as any;
    if (anyErr.body && typeof anyErr.body === "object") {
      return (
        anyErr.body.detail ||
        anyErr.body.message ||
        (anyErr.body.errors && JSON.stringify(anyErr.body.errors)) ||
        "A apărut o eroare."
      );
    }
    if (typeof anyErr.message === "string") return anyErr.message;
  }
  return "A apărut o eroare.";
}

/* -------------------- Provider -------------------- */

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Bootstrap o singură dată per încărcare de pagină. Refresh cookie-ul este
  // HttpOnly, deci starea de sesiune nu poate fi ghicită din document.cookie:
  // cerem profilul, iar api.ts face automat refresh + retry la 401.
  useEffect(() => {
    let alive = true;

    // Special routes where we don't check profile at mount
    const path = window.location.pathname;
    const isVerifyRoute =
      path === "/verify" ||
      path.startsWith("/verify/") ||
      path.startsWith("/email/verify/");

    if (isVerifyRoute) {
      setIsLoading(false);
      return;
    }

    // Vizitator anonim: fără access token și fără hint de sesiune nu există nimic
    // de verificat — randăm anonim, fără a apela /profile sau /token/refresh.
    if (!TokenStorage.hasAccessToken() && !TokenStorage.hasSessionHint()) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    (async () => {
      try {
        const response = await api.getUserProfile();
        if (!alive) return;
        setUser(response.user || response);
      } catch (err: any) {
        if (!alive) return;

        setUser(null);

        // 401 chiar și după refresh-on-401 => sesiune inexistentă/moartă.
        // Curățăm doar token-urile frontend-ului; fără redirect (evităm bucle).
        if (err?.status === 401) {
          TokenStorage.clearAll();
        }
      } finally {
        if (alive) setIsLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.getUserProfile();
      const userData = response.user || response;
      setUser(userData);
      return userData;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  const login = useCallback<AuthContextValue["login"]>(
    async (email, password) => {
      try {
        const res: any = await api.login(email, password);

        if (res?.require_2fa) {
          return {
            success: false,
            require2FA: true,
            verificationToken: (res?.verification_token || "") as string,
          };
        }

        if (res?.access_token) {
          TokenStorage.setAccessToken(res.access_token);
        }

        if (res?.user) {
          setUser(res.user);
        } else {
          await refreshUser();
        }

        // If we still don't have access token after setting user, force refresh
        if (!TokenStorage.getAccessToken()) {
          await refreshUser();
        }

        router.refresh();
        return { success: true };
      } catch (err) {
        return { success: false, error: extractErrorMessage(err) };
      }
    },
    [refreshUser, router]
  );

  const register = useCallback<AuthContextValue["register"]>(
    async (payload) => {
      try {
        await api.signup({
          email: payload.email,
          phone_number: payload.phone_number,
          password: payload.password,
          confirm_password: payload.confirm_password,
          first_name: payload.first_name,
          last_name: payload.last_name,
        });
        return { success: true };
      } catch (err) {
        return { success: false, error: extractErrorMessage(err) };
      }
    },
    []
  );

  const logout = useCallback<AuthContextValue["logout"]>(
    async (logoutAll = false) => {
      try {
        await api.logout(logoutAll);
      } catch (error) {
        console.warn(
          "[AuthContext] api.logout failed, but logging out client anyway.",
          error
        );
      } finally {
        setUser(null);
        TokenStorage.clearAll();
        router.refresh();
      }
    },
    [router]
  );

  const googleLogin = useCallback<AuthContextValue["googleLogin"]>(
    async (accessToken) => {
      try {
        const res: any = await api.googleLogin(accessToken);

        if (res?.require_2fa === true) {
          const result: GoogleLoginResult = {
            success: false,
            require2FA: true,
            verificationToken: res?.verification_token ?? null,
            emailMasked: res?.email_masked ?? undefined,
            cooldownSeconds: res?.cooldown_seconds ?? 60,
            detail: res?.detail,
          };
          return result;
        }

        if (res?.access_token) {
          TokenStorage.setAccessToken(res.access_token);
        }

        if (res?.user) {
          setUser(res.user);
        } else {
          await refreshUser();
        }

        // If we still don't have access token, force refresh
        if (!TokenStorage.getAccessToken()) {
          await refreshUser();
        }

        router.refresh();
        return { success: true };
      } catch (err) {
        const result: GoogleLoginResult = {
          success: false,
          error: extractErrorMessage(err),
        };
        return result;
      }
    },
    [refreshUser, router]
  );

  // Session extension handler
  // Session extension handler
  const handleExtendSession = useCallback(async () => {
    try {
      // ✅ Apelează DIRECT endpoint-ul de refresh
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/api/user/token/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken') || '',
        },
      });
      
      if (!response.ok) {
        throw new Error('Refresh failed');
      }
      
      const data = await response.json();

      if (data.access_token) {
        TokenStorage.setAccessToken(data.access_token);
      }

      // Refresh user data
      await refreshUser();
    } catch (error) {
      console.error('[Auth] Failed to extend session:', error);
      throw error;
    }
  }, [refreshUser]);

  // Helper function
  function getCookie(name: string) {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      refreshUser,
      login,
      register,
      logout,
      googleLogin,
    }),
    [user, isLoading, refreshUser, login, register, logout, googleLogin]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {user && (
        <SessionExpiryDialog 
          onExtendSession={handleExtendSession}
          onLogout={() => logout(false)}
        />
      )}
    </AuthContext.Provider>
  );
}

/* -------------------- Hook -------------------- */

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider />");
  return ctx;
}