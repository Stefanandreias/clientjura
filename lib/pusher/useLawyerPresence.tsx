'use client';

import { useEffect, useState, useCallback } from 'react';
import { pusherClient } from './pusher-client';

interface UseLawyerPresenceReturn {
  onlineLawyers: Record<string, any>;
  isLawyerOnline: (lawyerId: string) => boolean;
  isConnected: boolean;
  memberCount: number;
}

/**
 * Custom Hook pentru presence avocați
 * FILTREAZĂ viewerii - numără DOAR avocații reali
 */
export function useLawyerPresence(): UseLawyerPresenceReturn {
  const [onlineLawyers, setOnlineLawyers] = useState<Record<string, any>>({});
  const [isConnected, setIsConnected] = useState(false);

  // ✅ 1. Am adăugat tipul explicit pentru 'members'
  const filterViewers = (members: Record<string, any>) => {
    const filtered: Record<string, any> = {};
    
    for (const [memberId, memberInfo] of Object.entries(members)) {
      if (
        !memberId.startsWith('viewer-') && 
        memberInfo?.type !== 'viewer'
      ) {
        filtered[memberId] = memberInfo;
      }
    }
    
    return filtered;
  };

  useEffect(() => {
    pusherClient.initialize();

    pusherClient.subscribeToLawyersPresence({
      // ✅ 2. Am adăugat tipurile explicite în callback-uri
      onMembersUpdated: (members: Record<string, any>) => {
        const lawyers = filterViewers(members);
        setOnlineLawyers(lawyers);
        setIsConnected(true);
      },
      onMemberAdded: (member: { id: string; info?: any }) => {
        if (
          !member.id.startsWith('viewer-') && 
          member.info?.type !== 'viewer'
        ) {
          setOnlineLawyers((prev) => ({
            ...prev,
            [member.id]: member.info,
          }));
        }
      },
      onMemberRemoved: (member: { id: string }) => {
        if (!member.id.startsWith('viewer-')) {
          setOnlineLawyers((prev) => {
            const updated = { ...prev };
            delete updated[member.id];
            return updated;
          });
        }
      },
    });

    return () => {
      pusherClient.unsubscribe();
    };
  }, []);

  const isLawyerOnline = useCallback(
    (lawyerId: string): boolean => {
      return lawyerId in onlineLawyers;
    },
    [onlineLawyers]
  );

  return {
    onlineLawyers,
    isLawyerOnline,
    isConnected,
    memberCount: Object.keys(onlineLawyers).length,
  };
}