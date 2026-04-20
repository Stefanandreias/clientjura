// app/(site)/avocati/components/profile/OnlineStatus.tsx
'use client';

import { usePresenceContext } from '@/lib/pusher/LawyerPresenceProvider';
import { Badge } from '@/components/ui/badge';

interface OnlineStatusProps {
  lawyerId: string;
}

export function OnlineStatus({ lawyerId }: OnlineStatusProps) {
  const { isLawyerOnline } = usePresenceContext();
  
  if (!isLawyerOnline(lawyerId)) {
    return null;
  }

  return (
    <div className="absolute top-3 right-3 z-10">
      <Badge 
        variant="secondary" 
        className="bg-white/95 backdrop-blur text-green-700 border-green-200 shadow-sm gap-1.5 px-2 py-0.5 pointer-events-none"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
        </span>
        <span className="text-[10px] font-bold uppercase tracking-wide md:inline ml-1">
          Online
        </span>
      </Badge>
    </div>
  );
}