'use client';

import useSWR from 'swr';
import { FileText, Download, Loader2 } from 'lucide-react';
import { getAppointmentFiles } from '@/lib/services/lawyers/appointment';

type FileData = {
  id: string;
  file_name: string;
  file_size_mb: number;
  file_type: string;
  file_url: string;
  description: string;
  uploaded_at: string;
  uploaded_by_name: string;
  is_pdf: boolean;
  is_image: boolean;
}

type Props = {
  appointmentId: string;
}

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return d.toLocaleDateString('ro-RO', options);
  } catch (e) {
    return dateStr;
  }
}

function getFileTypeLabel(file: FileData) {
  if (file.is_pdf) return 'PDF';
  if (file.is_image) return 'Imagine';
  if (file.file_type.includes('word')) return 'Word';
  if (file.file_type.includes('excel') || file.file_type.includes('sheet')) return 'Excel';
  if (file.file_type.includes('zip') || file.file_type.includes('rar')) return 'Arhivă';
  return 'Document';
}

export default function AppointmentFilesSection({ appointmentId }: Props) {
  const { data, error, isLoading } = useSWR<FileData[]>(
    appointmentId ? ['appointment-files', appointmentId] : null,
    () => getAppointmentFiles(appointmentId),
    { revalidateOnFocus: false }
  );

  // Filtrare - calculată sigur pentru a evita erori de tipul "undefined"
  const lawyerFiles = data ? data.filter(file => file.uploaded_by_name !== 'Client') : [];

  if (isLoading) {
    return (
      <div className="bg-white rounded-sm border border-border-light p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Documente partajate</h3>
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <p className="text-sm text-red-500">Eroare la încărcarea documentelor.</p>
      </div>
    );
  }

  if (lawyerFiles.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Documente partajate</h3>
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-sm text-gray-600 font-medium">Niciun document încărcat</p>
          <p className="text-xs text-gray-500 mt-1">Documentele vor apărea aici</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">Documente partajate</h3>
        <span className="text-sm text-gray-500 font-medium">
          {lawyerFiles.length} {lawyerFiles.length === 1 ? 'document' : 'documente'}
        </span>
      </div>

      <div className="space-y-3">
        {lawyerFiles.map((file) => (
          <div
            key={file.id}
            className="group relative bg-gray-50 hover:bg-blue-50 rounded-lg p-4 transition-all duration-200 border border-gray-200 hover:border-blue-300"
          >
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {file.file_name}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-block px-2 py-0.5 bg-white border border-gray-200 rounded text-xs font-medium text-gray-700">
                        {getFileTypeLabel(file)}
                      </span>
                      <span className="text-xs text-gray-500">{file.file_size_mb} MB</span>
                    </div>
                  </div>

                  {/* REPARAT: Tag-ul <a> era incomplet */}
                  <a 
                    href={file.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all duration-200"
                    title="Descarcă/Vizualizează"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>

                <div className="mt-2 text-xs text-gray-500">
                  Încărcat de <span className="font-medium text-gray-700">{file.uploaded_by_name}</span> pe {formatDate(file.uploaded_at)}
                </div>

                {file.description && (
                  <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                    {file.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}