'use client';

import React, { useRef, useState, useMemo } from 'react';
import useSWR from 'swr';
import { X, FileText, Download, Loader2, Upload, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { 
  getAppointmentFiles, 
  uploadAppointmentFile, 
  deleteAppointmentFile,
  validateFile,
  AppointmentFile 
} from '@/lib/services/lawyers/appointment';

interface FileSharingPanelProps {
  onClose: () => void;
  appointmentId: string;
}

export default function FileSharingPanel({ onClose, appointmentId }: FileSharingPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Curățăm ID-ul pentru API
  const cleanId = useMemo(() => {
    if (!appointmentId) return '';
    return appointmentId.replace('appointment_', '').replace(/_/g, '-');
  }, [appointmentId]);

  // ✅ OPTIMIZARE: Fetch doar la încărcare sau la refresh manual
  const { data: files, error, mutate, isValidating } = useSWR<AppointmentFile[]>(
    cleanId ? ['appointment-files', cleanId] : null,
    () => getAppointmentFiles(cleanId),
    { 
      revalidateOnFocus: false,      // Nu reîncărca când dai click înapoi pe tab
      revalidateOnReconnect: false,  // Nu reîncărca automat la reconectare net
      refreshInterval: 0,            // ⛔ STOP POLLING AUTOMAT
      shouldRetryOnError: false      // Nu reîncerca infinit dacă e eroare
    }
  );

  const handleManualRefresh = () => {
    mutate(); // Declanșează un re-fetch manual
    toast.success('Lista actualizată');
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !cleanId) return;

    const validation = validateFile(file);
    if (!validation.valid) {
      toast.error(validation.error || 'Fișier nevalid');
      return;
    }

    setIsUploading(true);
    try {
      await uploadAppointmentFile(cleanId, file, 'Client Upload');
      toast.success('Fișier trimis!');
      mutate(); // Actualizează lista după upload
    } catch (err: any) {
      toast.error(err.message || 'Eroare la încărcare');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (fileId: string) => {
    if (!confirm('Ștergi acest document?')) return;
    setDeletingId(fileId);
    try {
      await deleteAppointmentFile(cleanId, fileId);
      toast.success('Fișier șters');
      mutate(); // Actualizează lista după ștergere
    } catch (err: any) {
      toast.error('Eroare la ștergere');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border-l border-gray-200 shadow-xl">
      {/* HEADER */}
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
        <div className="flex flex-col">
          <span className="font-bold text-gray-800 flex items-center gap-2 text-sm">
            <FileText size={16} className="text-blue-600" /> Documente
          </span>
        </div>
        
        <div className="flex items-center gap-1">
          {/* BUTON REFRESH MANUAL */}
          <button 
            onClick={handleManualRefresh} 
            disabled={isValidating}
            className={`p-1.5 hover:bg-gray-200 rounded transition-all ${isValidating ? 'animate-spin text-blue-500' : 'text-gray-400'}`}
            title="Actualizează manual"
          >
            <RefreshCw size={14} />
          </button>
          
          <button onClick={onClose} className="p-1.5 hover:bg-gray-200 rounded text-gray-400 transition lg:hidden">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* LISTA FIȘIERE */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
        {!files && !error && (
          <div className="flex flex-col items-center justify-center py-10 gap-2">
            <Loader2 className="animate-spin text-blue-500 w-6 h-6" />
            <span className="text-xs text-gray-400">Se încarcă...</span>
          </div>
        )}
        
        {files?.length === 0 && (
          <div className="text-center py-10 opacity-50">
            <p className="text-xs text-gray-500">Niciun document partajat</p>
          </div>
        )}
        
        {files?.map((file) => (
          <div key={file.id} className="group p-3 bg-gray-50 border border-gray-100 rounded-lg flex items-center gap-2 hover:border-blue-200 transition-all">
            <div className="bg-white p-2 rounded border border-gray-100 text-blue-600 shrink-0">
              <FileText size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-gray-700 truncate" title={file.file_name}>{file.file_name}</p>
              <p className="text-[10px] text-gray-400 uppercase">{file.file_size_mb} MB</p>
            </div>
            
            <div className="flex items-center gap-1">
              <a 
                href={file.file_url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="p-1.5 text-gray-400 hover:text-blue-600 transition-colors"
              >
                <Download size={14} />
              </a>
              <button 
                onClick={() => handleDelete(file.id)}
                disabled={deletingId === file.id}
                className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
              >
                {deletingId === file.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* FOOTER UPLOAD */}
      <div className="p-4 border-t border-gray-100 bg-gray-50">
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleUpload} 
          className="hidden" 
          accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,.jpg,.png"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-2 hover:bg-blue-700 disabled:opacity-50 transition-all shadow-sm"
        >
          {isUploading ? <Loader2 className="animate-spin" size={14} /> : <Upload size={14} />}
          {isUploading ? 'Se trimite...' : 'Încarcă Fișier'}
        </button>
      </div>
    </div>
  );
}