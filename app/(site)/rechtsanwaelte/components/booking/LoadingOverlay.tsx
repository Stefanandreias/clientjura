import { BusyIndicator } from '@/components/ui/busy-indicator';

interface LoadingOverlayProps {
  title?: string;
  message?: string;
}

export default function LoadingOverlay({ 
  title = "Details werden geprüft...",
  message = "Einen Moment – wir bereiten Ihre Auswahl vor"
}: LoadingOverlayProps) {
  return (
    <div className="fixed inset-0 bg-black/40 z-999 flex items-center justify-center backdrop-blur-[2px]">
      <div className="bg-white p-8 rounded-xl shadow-2xl flex flex-col items-center max-w-sm w-full mx-4 animate-in zoom-in-95 duration-200">
        <BusyIndicator delay={0} size="M" />
        <h3 className="text-lg font-bold text-[#1a1a1a] mt-4 mb-1">{title}</h3>
        <p className="text-sm text-gray-500">{message}</p>
      </div>
    </div>
  );
}
