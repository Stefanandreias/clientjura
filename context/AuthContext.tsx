"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { api, type UserProfile } from "@/lib/api/api";
import { TokenStorage } from "@/lib/cookies/token-storage";
import { isAccessTokenExpired } from "@/lib/api/auth-interceptor";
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
  const pathname = usePathname();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    // Special routes where we don't check profile at mount
    const isVerifyRoute =
      pathname === "/verify" ||
      pathname?.startsWith("/verify/") ||
      pathname?.startsWith("/email/verify/");

    if (isVerifyRoute) {
      setIsLoading(false);
      return;
    }

    // Check if we have any sign of a session
    const hasAnyToken =
      TokenStorage.hasAccessToken() || TokenStorage.hasRefreshToken();

    // Anonymous visitor - don't make request to backend
    if (!hasAnyToken) {
      if (alive) {
        setUser(null);
        setIsLoading(false);
      }
      return;
    }

    // SAFE: Only check expiration if we DON'T have refresh token
    // If we have refresh token, let api.ts handle the refresh
    const hasRefreshToken = TokenStorage.hasRefreshToken();
    if (!hasRefreshToken && TokenStorage.hasAccessToken() && isAccessTokenExpired()) {
      console.warn('[Auth] Access token expired and no refresh token, clearing session');
      TokenStorage.clearAll();
      if (alive) {
        setUser(null);
        setIsLoading(false);
      }
      // Redirect to home page instead of /login
      if (pathname !== '/') {
        router.push('/');
      }
      return;
    }

    // We have tokens - try to get profile (api.ts will handle refresh if needed)
    (async () => {
      try {
        const response = await api.getUserProfile();
        if (!alive) return;
        setUser(response.user || response);
      } catch (err: any) {
        if (!alive) return;

        setUser(null);

        // If we got 401, it means:
        // - access token is invalid
        // - refresh flow failed
        // => session is dead - clear tokens and redirect to home
        if (err?.status === 401) {
          TokenStorage.clearAll();

          // Redirect to home page
          if (pathname !== '/') {
            router.push('/');
          }
        }
      } finally {
        if (alive) setIsLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [pathname, router]);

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
        } else {
          // Backend didn't send access_token, force refresh to get it
          console.log('[Auth] No access_token in login response, triggering refresh...');
        }

        if (res?.user) {
          setUser(res.user);
        } else {
          await refreshUser();
        }
        
        // If we still don't have access token after setting user, force refresh
        if (!TokenStorage.getAccessToken()) {
          console.log('[Auth] Still no access_token, calling refreshUser...');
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
        } else {
          // Backend didn't send access_token
          console.log('[Auth] Google login: No access_token in response');
        }

        if (res?.user) {
          setUser(res.user);
        } else {
          await refreshUser();
        }
        
        // If we still don't have access token, force refresh
        if (!TokenStorage.getAccessToken()) {
          console.log('[Auth] Google login: Forcing refresh to get access_token...');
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
    console.log('[Auth] Extending session - calling token refresh...');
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
      console.log('[Auth] Refresh response:', data);
      
      if (data.access_token) {
        TokenStorage.setAccessToken(data.access_token);
        console.log('[Auth] New token saved, expires in 5 min');
      }
      
      // Refresh user data
      await refreshUser();
      console.log('[Auth] Session extended successfully');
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