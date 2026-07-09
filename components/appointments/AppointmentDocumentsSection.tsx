"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Paperclip,
  Upload,
  X,
  Download,
  Trash2,
  Loader2,
  AlertCircle,
  FileText,
  CheckCircle2,
} from "lucide-react";
import {
  listAppointmentAttachments,
  uploadSingleAttachment,
  getAppointmentAttachmentDownloadUrl,
  deleteAppointmentAttachment,
  validateAttachmentFile,
  formatFileSize,
  ATTACHMENT_ACCEPT_ATTR,
  MAX_ATTACHMENTS,
  MAX_FILE_SIZE_MB,
  type AppointmentAttachment,
} from "@/lib/services/lawyers/appointmentAttachments";

const DEFAULT_TITLE = "Dokumente beifügen";
const DEFAULT_SUBTITLE =
  "Falls relevant, können Sie Dokumente hochladen, damit der Anwalt sich vor dem Termin vorbereiten kann.";

type SelectedItem = {
  id: string;
  file: File;
  status: "ready" | "uploading" | "error";
  error?: string;
};

type Props = {
  appointmentId: string;
  title?: string;
  subtitle?: string;
  className?: string;
  /** Show the delete control on uploaded documents (backend still enforces). */
  canDelete?: boolean;
};

function localId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatDate(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("de-AT", {
    timeZone: "Europe/Vienna",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

export default function AppointmentDocumentsSection({
  appointmentId,
  title = DEFAULT_TITLE,
  subtitle = DEFAULT_SUBTITLE,
  className = "",
  canDelete = true,
}: Props) {
  const [existing, setExisting] = useState<AppointmentAttachment[]>([]);
  const [existingLoading, setExistingLoading] = useState(true);
  const [existingError, setExistingError] = useState<string | null>(null);

  const [selected, setSelected] = useState<SelectedItem[]>([]);
  const [rejected, setRejected] = useState<{ name: string; reason: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [actionError, setActionError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchExisting = useCallback(async () => {
    setExistingLoading(true);
    setExistingError(null);
    try {
      const res = await listAppointmentAttachments(appointmentId);
      setExisting(res.attachments || []);
    } catch (e) {
      setExistingError(
        e instanceof Error ? e.message : "Dokumente konnten nicht geladen werden."
      );
    } finally {
      setExistingLoading(false);
    }
  }, [appointmentId]);

  useEffect(() => {
    fetchExisting();
  }, [fetchExisting]);

  // ── File selection (local only — NO upload on select) ────────────────────────
  const handleFilesSelected = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const incoming = Array.from(list);
    const nextRejected: { name: string; reason: string }[] = [];
    const accepted: SelectedItem[] = [];
    let remaining = Math.max(0, MAX_ATTACHMENTS - existing.length - selected.length);

    for (const file of incoming) {
      const err = validateAttachmentFile(file);
      if (err) {
        nextRejected.push({ name: file.name, reason: err });
        continue;
      }
      if (remaining <= 0) {
        nextRejected.push({
          name: file.name,
          reason: `Maximal ${MAX_ATTACHMENTS} Dokumente erlaubt.`,
        });
        continue;
      }
      accepted.push({ id: localId(), file, status: "ready" });
      remaining -= 1;
    }

    if (accepted.length) setSelected((prev) => [...prev, ...accepted]);
    setRejected(nextRejected);
    // Reset the input so re-selecting the same file fires onChange again.
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeSelected = (id: string) => {
    if (submitting) return; // remove only allowed before submission
    setSelected((prev) => prev.filter((s) => s.id !== id));
  };

  // ── Upload (only on explicit submit) ─────────────────────────────────────────
  const handleSubmit = async () => {
    const toUpload = selected.filter((s) => s.status !== "uploading");
    if (toUpload.length === 0 || submitting) return;

    setSubmitting(true);
    setActionError(null);

    for (const item of toUpload) {
      setSelected((prev) =>
        prev.map((s) => (s.id === item.id ? { ...s, status: "uploading", error: undefined } : s))
      );
      try {
        await uploadSingleAttachment(appointmentId, item.file);
        // Success → drop from the pre-upload list (it becomes an uploaded doc).
        setSelected((prev) => prev.filter((s) => s.id !== item.id));
      } catch (e) {
        setSelected((prev) =>
          prev.map((s) =>
            s.id === item.id
              ? {
                  ...s,
                  status: "error",
                  error: e instanceof Error ? e.message : "Upload fehlgeschlagen.",
                }
              : s
          )
        );
      }
    }

    await fetchExisting(); // show the newly uploaded documents
    setSubmitting(false);
  };

  // ── Download / delete existing ───────────────────────────────────────────────
  const handleDownload = async (att: AppointmentAttachment) => {
    if (downloadingId) return;
    setDownloadingId(att.id);
    setActionError(null);
    try {
      const res = await getAppointmentAttachmentDownloadUrl(appointmentId, att.id);
      if (res?.download_url) {
        window.open(res.download_url, "_blank", "noopener,noreferrer");
      }
    } catch (e) {
      setActionError(
        e instanceof Error ? e.message : "Der Download-Link konnte nicht erstellt werden."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = async (att: AppointmentAttachment) => {
    if (deletingId) return;
    setDeletingId(att.id);
    setActionError(null);
    try {
      await deleteAppointmentAttachment(appointmentId, att.id);
      setExisting((prev) => prev.filter((a) => a.id !== att.id));
    } catch (e) {
      const status = (e as { status?: number })?.status;
      setActionError(
        status === 403
          ? "Sie sind nicht berechtigt, dieses Dokument zu löschen."
          : e instanceof Error
            ? e.message
            : "Das Dokument konnte nicht gelöscht werden."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const hasReadyToSend = selected.some((s) => s.status !== "uploading");
  const atLimit = existing.length + selected.length >= MAX_ATTACHMENTS;

  return (
    <section
      className={`rounded-lg border border-gray-200 bg-white p-5 ${className}`}
      aria-label={title}
    >
      <div className="mb-4">
        <h3 className="flex items-center gap-2 text-base font-semibold text-text-primary">
          <Paperclip className="w-4 h-4 text-gray-400" />
          {title}
        </h3>
        <p className="mt-1 text-xs text-placeholder">{subtitle}</p>
      </div>

      {/* Uploaded documents */}
      <div className="space-y-2">
        {existingLoading ? (
          <div className="flex items-center gap-2 text-sm text-placeholder">
            <Loader2 className="w-4 h-4 animate-spin" />
            Dokumente werden geladen …
          </div>
        ) : existingError ? (
          <div className="flex items-start justify-between gap-3 rounded-md border border-red-100 bg-red-50 p-3 text-sm text-red-700">
            <span className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {existingError}
            </span>
            <button
              type="button"
              onClick={fetchExisting}
              className="shrink-0 font-medium underline hover:no-underline"
            >
              Erneut versuchen
            </button>
          </div>
        ) : existing.length > 0 ? (
          <ul className="divide-y divide-gray-100 rounded-md border border-gray-100">
            {existing.map((att) => (
              <li key={att.id} className="flex items-center gap-3 p-3">
                <FileText className="w-4 h-4 shrink-0 text-gray-400" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-text-primary" title={att.original_filename}>
                    {att.original_filename}
                  </p>
                  <p className="text-xs text-placeholder">
                    {formatFileSize(att.file_size)}
                    {att.created_at ? ` • ${formatDate(att.created_at)}` : ""}
                    {att.uploaded_by_name ? ` • ${att.uploaded_by_name}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownload(att)}
                  disabled={downloadingId === att.id}
                  className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-text-primary hover:bg-gray-50 disabled:opacity-50"
                  aria-label={`${att.original_filename} herunterladen`}
                >
                  {downloadingId === att.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  Ansehen
                </button>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(att)}
                    disabled={deletingId === att.id}
                    className="inline-flex items-center justify-center rounded-md border border-gray-200 p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    aria-label={`${att.original_filename} löschen`}
                  >
                    {deletingId === att.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-placeholder">Noch keine Dokumente hochgeladen.</p>
        )}
      </div>

      {actionError && (
        <div className="mt-3 flex items-start gap-2 rounded-md border border-red-100 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          {actionError}
        </div>
      )}

      {/* Picker */}
      <div className="mt-4">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ATTACHMENT_ACCEPT_ATTR}
          className="hidden"
          onChange={(e) => handleFilesSelected(e.target.files)}
          disabled={submitting || atLimit}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={submitting || atLimit}
          className="inline-flex items-center gap-2 rounded-md border border-dashed border-gray-300 px-3 py-2 text-sm font-medium text-text-primary hover:border-gray-400 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Upload className="w-4 h-4" />
          Dateien auswählen
        </button>
        <p className="mt-1.5 text-[11px] text-placeholder">
          Erlaubt: PDF, JPG, PNG, WEBP, DOC(X), XLS(X), CSV, TXT — max. {MAX_FILE_SIZE_MB} MB pro
          Datei, bis zu {MAX_ATTACHMENTS} Dokumente.
        </p>
      </div>

      {/* Rejected-at-selection warnings */}
      {rejected.length > 0 && (
        <ul className="mt-3 space-y-1">
          {rejected.map((r, i) => (
            <li
              key={`${r.name}-${i}`}
              className="flex items-start gap-2 text-xs text-amber-700"
            >
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>
                <span className="font-medium">{r.name}</span>: {r.reason}
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* Selected (pre-upload) list */}
      {selected.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-placeholder">
            Ausgewählte Dateien
          </p>
          <ul className="space-y-2">
            {selected.map((item) => (
              <li
                key={item.id}
                className={`flex items-center gap-3 rounded-md border p-3 ${
                  item.status === "error" ? "border-red-200 bg-red-50" : "border-gray-200 bg-white"
                }`}
              >
                {item.status === "uploading" ? (
                  <Loader2 className="w-4 h-4 shrink-0 animate-spin text-blue-600" />
                ) : item.status === "error" ? (
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                ) : (
                  <FileText className="w-4 h-4 shrink-0 text-gray-400" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-text-primary" title={item.file.name}>
                    {item.file.name}
                  </p>
                  <p className="text-xs text-placeholder">
                    {formatFileSize(item.file.size)}
                    {item.status === "uploading" ? " • Wird hochgeladen …" : ""}
                  </p>
                  {item.status === "error" && item.error && (
                    <p className="mt-0.5 text-xs text-red-600">{item.error}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeSelected(item.id)}
                  disabled={submitting}
                  className="inline-flex items-center justify-center rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`${item.file.name} entfernen`}
                >
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || !hasReadyToSend}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Wird gesendet …
                </>
              ) : selected.some((s) => s.status === "error") ? (
                <>
                  <Upload className="w-4 h-4" />
                  Erneut senden
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Dokumente senden
                </>
              )}
            </button>
            {!submitting && (
              <span className="text-xs text-placeholder">
                {selected.length} Datei(en) ausgewählt
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
