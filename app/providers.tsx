// app/providers.tsx (UPDATED WITH AUTH INTERCEPTOR)
"use client";

import { ReactNode, Suspense } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { LawyerPresenceProvider } from "@/lib/pusher/LawyerPresenceProvider";
import { AuthInitializer } from "@/components/auth/AuthInitializer";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AuthProvider>
        <AuthInitializer />
        <LawyerPresenceProvider>
          
          {children}
        </LawyerPresenceProvider>
      </AuthProvider>
    </Suspense>
  );
}