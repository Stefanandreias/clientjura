'use client';

import { useEffect } from 'react';
import { setupAuthInterceptor } from '@/lib/api/auth-interceptor';

/**
 * Initialize auth interceptor once at app startup
 * Add this component to your root layout
 */
export function AuthInitializer() {
  useEffect(() => {
    setupAuthInterceptor();
  }, []);

  return null;
}