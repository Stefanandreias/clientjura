// lib/services/lawyers/appointmentAttachments.ts
//
// Client-side service for the Azure-Blob appointment attachments feature.
//
// Backend endpoints (all under /api/lawyer/appointment/<appointmentId>/attachments/):
//   POST   init-upload/                       -> { attachment_id, upload_url, expires_in_seconds, required_headers }
//   POST   <attachment_id>/complete/          -> attachment
//   GET    /                                  -> { count, attachments }
//   POST   <attachment_id>/download-url/      -> { download_url, expires_in_seconds }
//   DELETE <attachment_id>/                   -> { success, id, status }
//
// Backend calls go through `authedRequest` (Bearer token + refresh-on-401 + CSRF).
// The Azure PUT is a DIRECT upload to Blob Storage and MUST NOT carry the app's
// Authorization header or cookies — it uses a plain fetch with the exact
// upload_url + required headers returned by the backend, and a raw File body.
import { authedRequest } from "@/lib/api/api";

// ── Types ─────────────────────────────────────────────────────────────────────
export type AppointmentAttachment = {
  id: string;
  original_filename: string;
  content_type: string;
  file_size: number;
  file_size_mb: number;
  status: string; // "uploaded"
  created_at: string;
  completed_at: string | null;
  uploaded_by_name: string | null;
};

export type InitUploadResponse = {
  attachment_id: string;
  upload_url: string;
  expires_in_seconds: number;
  required_headers: Record<string, string>;
};

export type AttachmentListResponse = {
  count: number;
  attachments: AppointmentAttachment[];
};

export type DownloadUrlResponse = {
  download_url: string;
  expires_in_seconds: number;
};

export type FileMetadata = {
  filename: string;
  content_type: string;
  file_size: number;
};

export type BatchUploadResult = {
  succeeded: AppointmentAttachment[];
  failed: { file: File; error: string }[];
};

// ── Validation (mirrors the backend; backend remains source of truth) ──────────
export const MAX_ATTACHMENTS = 10;
export const MAX_FILE_SIZE_MB = 25;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const ALLOWED_EXTENSIONS = [
  "pdf", "jpg", "jpeg", "png", "webp",
  "doc", "docx", "xls", "xlsx", "csv", "txt",
];

export const BLOCKED_EXTENSIONS = [
  "exe", "bat", "cmd", "sh", "bash", "js", "mjs", "cjs", "html", "htm",
  "php", "msi", "dll", "com", "scr", "ps1", "vbs", "jar", "app", "bin",
];

// For the <input accept="..."> attribute.
export const ATTACHMENT_ACCEPT_ATTR = ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(",");

export function extensionOf(filename: string): string {
  const i = (filename || "").lastIndexOf(".");
  return i >= 0 ? filename.slice(i + 1).toLowerCase() : "";
}

/** Local pre-flight validation. Returns an error message, or null if the file is OK. */
export function validateAttachmentFile(file: File): string | null {
  const ext = extensionOf(file.name);
  if (!ext) return "Dateien ohne Erweiterung sind nicht erlaubt.";
  if (BLOCKED_EXTENSIONS.includes(ext)) {
    return `Dateien vom Typ .${ext} sind aus Sicherheitsgründen nicht erlaubt.`;
  }
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return `Dateien vom Typ .${ext} sind nicht erlaubt.`;
  }
  if (file.size <= 0) return "Die Datei ist leer.";
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `Die Datei überschreitet die maximale Größe von ${MAX_FILE_SIZE_MB} MB.`;
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

// ── Endpoint helpers ────────────────────────────────────────────────────────—
const attachmentsBase = (appointmentId: string) =>
  `/api/lawyer/appointment/${appointmentId}/attachments`;

/** Step 1: reserve a pending attachment + get a short-lived Azure upload SAS. */
export function initAppointmentAttachmentUpload(
  appointmentId: string,
  meta: FileMetadata
): Promise<InitUploadResponse> {
  return authedRequest<InitUploadResponse>(`${attachmentsBase(appointmentId)}/init-upload/`, {
    method: "POST",
    body: {
      filename: meta.filename,
      content_type: meta.content_type,
      file_size: meta.file_size,
    },
  });
}

/**
 * Step 2: PUT the raw file DIRECTLY to Azure using the SAS URL.
 * No Authorization header, no cookies — just the required Azure headers + raw body.
 */
export async function uploadFileToAzure(
  uploadUrl: string,
  file: File,
  requiredHeaders?: Record<string, string>
): Promise<void> {
  const headers: Record<string, string> = {
    ...(requiredHeaders || {}),
    "x-ms-blob-type": "BlockBlob",
    "Content-Type": file.type || requiredHeaders?.["Content-Type"] || "application/octet-stream",
  };

  const res = await fetch(uploadUrl, {
    method: "PUT",
    headers,
    body: file, // raw File body (NOT FormData)
    // Intentionally NO credentials: this is a cross-origin request to Azure.
  });

  if (!res.ok) {
    let detail = "";
    try {
      detail = await res.text();
    } catch {
      /* ignore */
    }
    throw new Error(`Azure-Upload fehlgeschlagen (${res.status}). ${detail}`.trim());
  }
}

/** Step 3: confirm the upload; backend verifies the blob and marks it uploaded. */
export function completeAppointmentAttachmentUpload(
  appointmentId: string,
  attachmentId: string
): Promise<AppointmentAttachment> {
  return authedRequest<AppointmentAttachment>(
    `${attachmentsBase(appointmentId)}/${attachmentId}/complete/`,
    { method: "POST", body: {} }
  );
}

/** List the appointment's uploaded (non-deleted) attachments. */
export function listAppointmentAttachments(
  appointmentId: string
): Promise<AttachmentListResponse> {
  return authedRequest<AttachmentListResponse>(`${attachmentsBase(appointmentId)}/`, {
    method: "GET",
  });
}

/** Request a short-lived read-only SAS URL for viewing/downloading an attachment. */
export function getAppointmentAttachmentDownloadUrl(
  appointmentId: string,
  attachmentId: string
): Promise<DownloadUrlResponse> {
  return authedRequest<DownloadUrlResponse>(
    `${attachmentsBase(appointmentId)}/${attachmentId}/download-url/`,
    { method: "POST", body: {} }
  );
}

/** Delete an attachment (backend enforces who may delete). */
export function deleteAppointmentAttachment(
  appointmentId: string,
  attachmentId: string
): Promise<{ success: boolean; id: string; status: string }> {
  return authedRequest(`${attachmentsBase(appointmentId)}/${attachmentId}/`, {
    method: "DELETE",
  });
}

/** Upload one file end-to-end: init → Azure PUT → complete. Returns the attachment. */
export async function uploadSingleAttachment(
  appointmentId: string,
  file: File
): Promise<AppointmentAttachment> {
  const init = await initAppointmentAttachmentUpload(appointmentId, {
    filename: file.name,
    content_type: file.type || "application/octet-stream",
    file_size: file.size,
  });
  await uploadFileToAzure(init.upload_url, file, init.required_headers);
  return completeAppointmentAttachmentUpload(appointmentId, init.attachment_id);
}

/** Upload multiple files sequentially. Returns which succeeded and which failed. */
export async function uploadAppointmentAttachments(
  appointmentId: string,
  files: File[]
): Promise<BatchUploadResult> {
  const succeeded: AppointmentAttachment[] = [];
  const failed: { file: File; error: string }[] = [];
  for (const file of files) {
    try {
      succeeded.push(await uploadSingleAttachment(appointmentId, file));
    } catch (e) {
      failed.push({ file, error: e instanceof Error ? e.message : "Upload fehlgeschlagen." });
    }
  }
  return { succeeded, failed };
}
