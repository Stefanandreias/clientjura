import { Loader2 } from 'lucide-react';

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
        <div className="relative">
            <div className="w-12 h-12 border-4 border-gray-100 rounded-full"></div>
            <div className="w-12 h-12 border-4 border-t-focus border-r-focus border-b-transparent border-l-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
        <h3 className="text-lg font-bold text-[#1a1a1a] mt-4 mb-1">{title}</h3>
        <p className="text-sm text-gray-500">{message}</p>
      </div>
    </div>
  );
}