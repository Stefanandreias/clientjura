// app/providers.tsx
"use client";

import { ReactNode, Suspense } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { LawyerPresenceProvider } from "@/lib/pusher/LawyerPresenceProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AuthProvider>
        <LawyerPresenceProvider>
          
          {children}
        </LawyerPresenceProvider>
      </AuthProvider>
    </Suspense>
  );
}