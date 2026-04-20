'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useLawyerPresence } from './useLawyerPresence';

interface LawyerPresenceContextType {
  onlineLawyers: Record<string, any>;
  isLawyerOnline: (lawyerId: string) => boolean;
  isConnected: boolean;
  memberCount: number;
}

const LawyerPresenceContext = createContext<LawyerPresenceContextType | null>(
  null
);

interface LawyerPresenceProviderProps {
  children: ReactNode;
}

export function LawyerPresenceProvider({
  children,
}: LawyerPresenceProviderProps) {
  const presence = useLawyerPresence();

  return (
    <LawyerPresenceContext.Provider value={presence}>
      {children}
    </LawyerPresenceContext.Provider>
  );
}

/**
 * Hook pentru a accesa presence context
 */
export function usePresenceContext() {
  const context = useContext(LawyerPresenceContext);
  
  if (!context) {
    throw new Error(
      'usePresenceContext must be used within LawyerPresenceProvider'
    );
  }
  
  return context;
}