// lib/hooks/useFavorites.ts
"use client";

import { useState, useEffect, useCallback, useRef } from "react";

const FAVORITES_KEY = "lawyer_favorites";
const LOADING_DELAY = 300; // ms - pentru smooth UX

// Eveniment global: localStorage rămâne sursa unică de adevăr, iar acest event
// notifică TOATE instanțele useFavorites din același tab (Header, carduri,
// pagina /favorite) să se resincronizeze imediat după add/remove.
// (Evenimentul nativ `storage` se declanșează doar între tab-uri, nu în același tab.)
const FAVORITES_EVENT = "favorites:changed";

/**
 * Hook pentru gestionarea favorites cu localStorage
 * Cu queue pentru a preveni race conditions la click-uri rapide
 */
export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // ✅ Queue pentru operații concurente
  const operationQueue = useRef<Promise<void>>(Promise.resolve());

  // Load favorites din localStorage la mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setFavorites(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error("[useFavorites] Failed to load from localStorage:", error);
      setFavorites([]);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Resincronizare globală: ascultă evenimentul custom (același tab) + `storage`
  // (alte tab-uri). Orice add/remove din orice instanță actualizează toate
  // celelalte instanțe (inclusiv badge-ul din Header) fără refresh.
  useEffect(() => {
    const sync = () => {
      try {
        const stored = localStorage.getItem(FAVORITES_KEY);
        const parsed = stored ? JSON.parse(stored) : [];
        setFavorites(Array.isArray(parsed) ? parsed : []);
      } catch {
        setFavorites([]);
      }
    };

    window.addEventListener(FAVORITES_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FAVORITES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // Salvează favorites în localStorage și updatează state
  const saveFavorites = useCallback((newFavorites: string[]) => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
      setFavorites(newFavorites);
      // Notifică celelalte instanțe (Header badge etc.) din același tab.
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(FAVORITES_EVENT));
      }
    } catch (error) {
      console.error("[useFavorites] Failed to save to localStorage:", error);
    }
  }, []);

  // Verifică dacă un avocat e favorit
  const isFavorite = useCallback(
    (lawyerId: string) => {
      return favorites.includes(lawyerId);
    },
    [favorites]
  );

  // ✅ Adaugă în queue pentru a preveni race conditions
  const enqueueOperation = useCallback((operation: () => Promise<void>) => {
    operationQueue.current = operationQueue.current
      .then(operation)
      .catch((error) => {
        console.error("[useFavorites] Operation failed:", error);
      });
    return operationQueue.current;
  }, []);

  // Adaugă un avocat la favorites
  const addFavorite = useCallback(
    async (lawyerId: string) => {
      return enqueueOperation(async () => {
        setLoadingId(lawyerId);

        // Delay artificial pentru smooth UX
        await new Promise((resolve) => setTimeout(resolve, LOADING_DELAY));

        // ✅ Check DUPĂ delay - citește starea FRESH din localStorage
        const stored = localStorage.getItem(FAVORITES_KEY);
        const currentFavorites = stored ? JSON.parse(stored) : [];
        
        if (currentFavorites.includes(lawyerId)) {
          console.log("[useFavorites] Already favorited:", lawyerId);
          setLoadingId(null);
          return;
        }

        // Adaugă și salvează
        const newFavorites = [...currentFavorites, lawyerId];
        saveFavorites(newFavorites);

        setLoadingId(null);
      });
    },
    [enqueueOperation, saveFavorites]
  );

  // Șterge un avocat din favorites
  const removeFavorite = useCallback(
    async (lawyerId: string) => {
      return enqueueOperation(async () => {
        setLoadingId(lawyerId);

        // Delay artificial pentru smooth UX
        await new Promise((resolve) => setTimeout(resolve, LOADING_DELAY));

        // ✅ Check DUPĂ delay - citește starea FRESH din localStorage
        const stored = localStorage.getItem(FAVORITES_KEY);
        const currentFavorites = stored ? JSON.parse(stored) : [];
        
        if (!currentFavorites.includes(lawyerId)) {
          console.log("[useFavorites] Not favorited:", lawyerId);
          setLoadingId(null);
          return;
        }

        // Remove și salvează
        const newFavorites = currentFavorites.filter((id: string) => id !== lawyerId);
        saveFavorites(newFavorites);

        setLoadingId(null);
      });
    },
    [enqueueOperation, saveFavorites]
  );

  // Toggle favorite (add sau remove)
  const toggleFavorite = useCallback(
    async (lawyerId: string) => {
      // Check din localStorage pentru decizie instant
      const stored = localStorage.getItem(FAVORITES_KEY);
      const currentFavorites = stored ? JSON.parse(stored) : [];
      
      if (currentFavorites.includes(lawyerId)) {
        await removeFavorite(lawyerId);
      } else {
        await addFavorite(lawyerId);
      }
    },
    [addFavorite, removeFavorite]
  );

  return {
    favorites,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isLoading: loadingId !== null,
    loadingId,
    isInitialized,
  };
}