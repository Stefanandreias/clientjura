'use client';

import React, { useEffect, useRef, useState, use, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import DailyIframe, { DailyCall } from '@daily-co/daily-js';
import { videoSessionService } from '@/lib/services/lawyers/videoSession';
import { toast } from 'react-hot-toast';
import { Loader2, FileText, LogOut, VideoOff, Camera, CheckCircle2 } from 'lucide-react';
import FileSharingPanel from './components/FileSharingPanel';

interface PageProps {
  params: Promise<{ id: string }>;
}

type AppStatus = 'loading' | 'active' | 'error' | 'permissions';

export default function SessionPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const appointmentId = resolvedParams.id;
  const router = useRouter();

  const videoContainerRef = useRef<HTMLDivElement>(null);
  const callFrameRef = useRef<DailyCall | null>(null);
  
  const [status, setStatus] = useState<AppStatus>('loading');
  const [debugMsg, setDebugMsg] = useState<string>('Inițializare...');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // --- 1. CLEANUP LOGIC ---
  const destroyCall = useCallback(async () => {
    if (callFrameRef.current) {
      await callFrameRef.current.leave();
      await callFrameRef.current.destroy();
      callFrameRef.current = null;
    }
    const zombie = DailyIframe.getCallInstance();
    if (zombie) await zombie.destroy();
  }, []);

  const handleLeave = useCallback(async () => {
    setStatus('loading');
    setDebugMsg('Deconectare...');
    try { await videoSessionService.leaveSession(appointmentId); } catch (e) { console.error(e); }
    await destroyCall();
    router.push(`/myaccount/appointments/${appointmentId}`);
  }, [appointmentId, router, destroyCall]);

  // --- 2. STARTUP LOGIC ---
  useEffect(() => {
    let isCancelled = false;

    const initSequence = async () => {
      if (!appointmentId) return;

      try {
        setDebugMsg('Pregătire cameră...');
        await destroyCall();
        
        if (videoContainerRef.current) videoContainerRef.current.innerHTML = '';
        await new Promise(r => setTimeout(r, 100));
        if (isCancelled) return;

        setDebugMsg('Conectare securizată...');
        const sessionData = await videoSessionService.joinSession(appointmentId, 'client');
        
        if (!sessionData.room_url || !sessionData.token) throw new Error('Date invalide.');
        if (isCancelled) return;

        setDebugMsg('Pornire video...');
        if (!videoContainerRef.current) return;

        const callFrame = DailyIframe.createFrame(videoContainerRef.current, {
          iframeStyle: {
            width: '100%',
            height: '100%',
            border: '0',
            backgroundColor: '#000',
          },
          showLeaveButton: false,
          showFullscreenButton: true,
        });

        callFrameRef.current = callFrame;

        const handleJoin = () => { if (!isCancelled) setStatus('active'); };
        const handleError = (e: any) => console.error("Daily Error:", e);
        const handleCamError = () => { if (!isCancelled) setStatus('permissions'); };
        const handleLocalVideo = (event: any) => {
            if (event.participant.local && event.participant.video && !isCancelled) {
                setStatus('active');
            }
        };

        callFrame.on('joined-meeting', handleJoin);
        callFrame.on('camera-error', handleCamError);
        callFrame.on('error', handleError);
        callFrame.on('participant-updated', handleLocalVideo);

        setDebugMsg('Se solicită accesul la cameră...');
        
        const permissionTimer = setTimeout(() => {
            if (status === 'loading' && !isCancelled) setStatus('permissions');
        }, 5000);

        await callFrame.join({ url: sessionData.room_url, token: sessionData.token });
        
        clearTimeout(permissionTimer);
        if (!isCancelled) setStatus('active');

      } catch (err: any) {
        console.error("Init Error:", err);
        if (!isCancelled) {
          setStatus('error');
          setDebugMsg(err.message || 'Eroare necunoscută');
        }
      }
    };

    initSequence();

    return () => {
      isCancelled = true;
      videoSessionService.leaveSession(appointmentId).catch(() => {});
      destroyCall();
    };
  }, [appointmentId, destroyCall, status]);

  const forceActive = () => setStatus('active');
  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

  // --- ERROR UI ---
  if (status === 'error') {
    return (
      <div className="h-[100dvh] w-full flex items-center justify-center bg-white p-6">
        <div className="max-w-md w-full bg-white p-8 border border-gray-100 rounded-2xl text-center shadow-xl">
          <div className="text-red-500 mb-4 flex justify-center"><VideoOff size={48} /></div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Eroare</h2>
          <p className="text-gray-600 mb-6 text-sm bg-gray-50 p-3 rounded-lg">{debugMsg}</p>
          <button onClick={handleLeave} className="px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-colors font-medium">
            Înapoi
          </button>
        </div>
      </div>
    );
  }

  return (
    // ✅ MOBILE FIX 1: h-[100dvh] (Dynamic Viewport Height) rezolvă problema barei de adrese pe iOS
    <div className="fixed inset-0 h-[100dvh] bg-white flex items-center justify-center font-sans overflow-hidden touch-none select-none">
      
      {/* LOADER & PERMISSIONS OVERLAY */}
      {(status === 'loading' || status === 'permissions') && (
         <div className="absolute inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
            {status === 'permissions' ? (
                <div className="animate-bounce mb-6 text-orange-500"><Camera size={64} /></div>
            ) : (
                <Loader2 className="animate-spin text-blue-600 w-12 h-12 mb-6" />
            )}
            
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {status === 'permissions' ? 'Permite accesul' : 'Se conectează...'}
            </h3>
            
            <p className="text-gray-500 max-w-sm mb-8 font-medium">
                {status === 'permissions' 
                    ? 'Apasă "Allow" sau "Permite" în browser pentru a activa camera și microfonul.' 
                    : debugMsg}
            </p>

            {status === 'permissions' && (
                <button 
                    onClick={forceActive}
                    className="flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 transition-all shadow-lg active:scale-95"
                >
                    <CheckCircle2 size={20} />
                    Am permis accesul
                </button>
            )}
         </div>
      )}

      {/* MAIN LAYOUT */}
      <div className="flex w-full h-full relative z-10">
        
        {/* ZONA VIDEO */}
        <div className="flex flex-col flex-1 bg-black relative shadow-sm overflow-hidden">
          
          <div className="flex-1 relative w-full h-full bg-black">
             <div key={appointmentId} ref={videoContainerRef} className="absolute inset-0 w-full h-full" />
          </div>

          {/* CONTROLS BAR: Mobile Optimized */}
          {/* ✅ MOBILE FIX 2: pb-[env(safe-area-inset-bottom)] protejează butoanele de linia de jos a iPhone-ului */}
          <div className="bg-white border-t border-gray-100 flex items-center justify-between md:justify-center px-6 shrink-0 z-20 gap-4
                          h-16 md:h-20 pb-[env(safe-area-inset-bottom)] md:pb-0 box-content">
            
            <button 
                onClick={toggleSidebar} 
                className={`hidden md:flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold uppercase transition-all
                  ${isSidebarOpen 
                    ? 'bg-blue-50 text-blue-600 ring-1 ring-blue-100' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              <FileText size={18} /> 
              {isSidebarOpen ? "Ascunde Fișiere" : "Documente"}
            </button>

            <button 
                onClick={handleLeave} 
                className="w-full md:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-red-50 text-red-600 rounded-full text-sm font-bold uppercase hover:bg-red-100 transition-colors ring-1 ring-red-100"
            >
              <LogOut size={18} /> 
              Ieșire
            </button>
          </div>
        </div>

        {/* SIDEBAR DOCUMENTE: Ascuns complet pe mobile */}
        {isSidebarOpen && (
          <div className="hidden md:flex w-[30%] min-w-[350px] flex-col bg-white border-l border-gray-100 shadow-2xl animate-in slide-in-from-right duration-300 relative z-20">
             <FileSharingPanel appointmentId={appointmentId} onClose={() => setIsSidebarOpen(false)} />
          </div>
        )}
      </div>
    </div>
  );
}