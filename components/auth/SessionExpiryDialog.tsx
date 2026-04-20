'use client';

import { useEffect, useState, useRef } from 'react';
import { getTokenExpirationTime } from '@/lib/api/auth-interceptor';
import { Clock, X } from 'lucide-react';

interface SessionExpiryDialogProps {
  onExtendSession: () => Promise<void>;
  onLogout: () => void;
}

export function SessionExpiryDialog({ onExtendSession, onLogout }: SessionExpiryDialogProps) {
  const [showWarning, setShowWarning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isExtending, setIsExtending] = useState(false);
  const lastExtendTimeRef = useRef<number>(0);

  useEffect(() => {
    const checkExpiration = () => {
      const expiresAt = getTokenExpirationTime();
      
      if (!expiresAt) return;

      const now = Date.now();
      const timeUntilExpiry = expiresAt - now;
      
      const timeSinceExtend = now - lastExtendTimeRef.current;
      const EXTEND_COOLDOWN = 90 * 1000;
      
      if (lastExtendTimeRef.current > 0 && timeSinceExtend < EXTEND_COOLDOWN) {
        if (showWarning) {
          setShowWarning(false);
        }
        return;
      }
      
      const WARNING_THRESHOLD = 2 * 60 * 1000; // 2 minutes
      
      if (timeUntilExpiry > 0 && timeUntilExpiry <= WARNING_THRESHOLD) {
        setShowWarning(true);
        setTimeLeft(Math.ceil(timeUntilExpiry / 1000));
      } else if (timeUntilExpiry <= 0) {
        setShowWarning(false);
        onLogout();
      }
    };

    const interval = setInterval(checkExpiration, 10000);
    checkExpiration();

    return () => clearInterval(interval);
  }, [onLogout, showWarning]);

  useEffect(() => {
    if (!showWarning) return;

    const countdown = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setShowWarning(false);
          onLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [showWarning, onLogout]);

  const handleExtend = async () => {
    setIsExtending(true);
    try {
      await onExtendSession();
      lastExtendTimeRef.current = Date.now();
      setShowWarning(false);
      setTimeLeft(0);
    } catch (error) {
      console.error('[SessionExpiry] Failed to extend session:', error);
      onLogout();
    } finally {
      setIsExtending(false);
    }
  };

  const handleDismiss = () => {
    setShowWarning(false);
  };

  if (!showWarning) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="fixed top-6 right-6 z-9999 animate-in slide-in-from-top-2 fade-in duration-300">
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 w-105 p-4 flex gap-4">
        
        {/* Icon */}
        <div className="shrink-0">
          <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
            <Clock className="w-5 h-5 text-orange-600" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header with close button */}
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-900">
              Sesiunea expiră în curând
            </h3>
            <button
              onClick={handleDismiss}
              className="text-gray-400 hover:text-gray-600 transition-colors -mt-1 -mr-1 p-1"
              aria-label="Închide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Message */}
          <p className="text-sm text-gray-600 mb-3">
            Sesiunea ta va expira în <span className="font-semibold text-gray-900">{minutes}:{seconds.toString().padStart(2, '0')}</span>. 
            Continuă pentru a rămâne conectat.
          </p>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleExtend}
              disabled={isExtending}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isExtending ? 'Se prelungește...' : 'Continuă sesiunea'}
            </button>
            
            <span className="text-gray-300">•</span>
            
            <button
              onClick={onLogout}
              disabled={isExtending}
              className="text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 transition-colors"
            >
              Deconectare
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}