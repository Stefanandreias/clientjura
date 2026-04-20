// lib/api/auth-interceptor.ts
// Safe 401 handler that ONLY logs out when token truly expires
// Does NOT interfere with existing refresh token logic in api.ts

import { TokenStorage } from '@/lib/cookies/token-storage';

let isLoggingOut = false;
let last401Time = 0;
const LOGOUT_COOLDOWN = 2000; // 2 seconds cooldown to prevent multiple logouts

/**
 * Setup minimal fetch interceptor for 401 responses
 * ONLY logs out when refresh token has failed
 * Does NOT interfere with api.ts refresh logic
 */
export function setupAuthInterceptor() {
  // Store original fetch
  const originalFetch = window.fetch;

  // Override global fetch
  window.fetch = async (...args) => {
    const response = await originalFetch(...args);

    // Check if response is 401 Unauthorized
    if (response.status === 401 && !isLoggingOut) {
      // Extract URL safely
      let url = '';
      if (typeof args[0] === 'string') {
        url = args[0];
      } else if (args[0] instanceof Request) {
        url = args[0].url;
      } else if (args[0] instanceof URL) {
        url = args[0].href;
      }
      
      // CRITICAL: Ignore 401 on expected auth endpoints
      const isAuthEndpoint = 
        url.includes('/login') || 
        url.includes('/register') ||
        url.includes('/signup') ||
        url.includes('/verify') ||
        url.includes('/token/refresh'); // ← IMPORTANT: Don't logout on refresh failures
      
      // CRITICAL: Ignore 401 if api.ts is handling it (has refresh cookie)
      const hasRefreshToken = TokenStorage.hasRefreshToken();
      
      // Only logout if:
      // 1. NOT an auth endpoint
      // 2. NO refresh token available (session truly dead)
      // 3. Cooldown period passed (prevent duplicate logouts)
      if (!isAuthEndpoint && !hasRefreshToken) {
        const now = Date.now();
        if (now - last401Time > LOGOUT_COOLDOWN) {
          console.warn('[Auth Interceptor] 401 detected with no refresh token, logging out...');
          last401Time = now;
          handleUnauthorized();
        }
      }
    }

    return response;
  };
}

/**
 * Handle unauthorized access - logout and redirect
 * Only called when session is truly dead (no refresh token)
 */
function handleUnauthorized() {
  if (isLoggingOut) return;
  isLoggingOut = true;

  // Clear all tokens
  TokenStorage.clearAll();

  // Redirect to home page (no /login page exists)
  const currentPath = window.location.pathname;
  const isAlreadyOnHome = currentPath === '/';
  
  if (!isAlreadyOnHome) {
    window.location.href = '/';
  }

  // Reset flag after cooldown
  setTimeout(() => {
    isLoggingOut = false;
  }, LOGOUT_COOLDOWN);
}

/**
 * Check if access token is expired without making a request
 * SAFE: Only reads token, doesn't modify anything
 */
export function isAccessTokenExpired(): boolean {
  const token = TokenStorage.getAccessToken();
  if (!token) return true;

  try {
    // Decode JWT payload (standard JWT format)
    const payload = JSON.parse(atob(token.split('.')[1]));
    
    // Check expiration (exp is in seconds, Date.now() is in milliseconds)
    const isExpired = payload.exp * 1000 < Date.now();
    
    if (isExpired) {
      console.warn('[Auth] Access token expired (but refresh may still work)');
    }
    
    return isExpired;
  } catch (error) {
    console.error('[Auth] Failed to decode token:', error);
    return true;
  }
}

/**
 * Get token expiration time in milliseconds
 * SAFE: Read-only operation
 */
export function getTokenExpirationTime(): number | null {
  const token = TokenStorage.getAccessToken();
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000;
  } catch {
    return null;
  }
}