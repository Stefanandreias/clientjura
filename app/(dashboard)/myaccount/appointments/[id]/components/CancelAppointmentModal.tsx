'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { AlertTriangle, XCircle, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { cancelAppointment, generateIdempotencyKey } from '@/lib/services/lawyers/appointment';
import type { AppointmentDetail } from '@/lib/services/lawyers/appointment';
import { formatViennaDateTime } from '@/lib/services/lawyers/vienna-time';

interface CancelAppointmentModalProps {
  appointment: AppointmentDetail;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CancelAppointmentModal({
  appointment,
  isOpen,
  onClose,
  onSuccess,
}: CancelAppointmentModalProps) {
  const [cancellationReason, setCancellationReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleCancel = async () => {
    try {
      setIsSubmitting(true);
      setError(null);

      // Prepare request data
      const requestData: any = {
        cancellation_reason: cancellationReason.trim() || undefined,
      };

      // Generate refund idempotency key for paid appointments
      if (appointment.is_paid_appointment) {
        requestData.refund_idempotency_key = generateIdempotencyKey(
          appointment.client,
          appointment.lawyer_id
        );
      }

      // Call cancel API
      const response = await cancelAppointment(appointment.id, requestData);

      // Erfolgsmeldung je nach Erstattungsstatus
      let message = 'Der Termin wurde erfolgreich storniert.';

      if (response.refund_status === 'eligible') {
        message = 'Der Termin wurde storniert. Die Erstattung wird in 1–2 Werktagen bearbeitet.';
      } else if (response.refund_status === 'not_eligible') {
        message = 'Der Termin wurde storniert. Leider erfolgte die Stornierung zu spät für eine Erstattung.';
      } else if (response.refund_status === 'not_applicable') {
        message = 'Der Termin wurde erfolgreich storniert.';
      }

      setSuccessMessage(message);

      // Wait 2 seconds then close and refresh
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);

    } catch (err: any) {
      console.error('[CancelAppointmentModal] Error:', err);
      setError(err.message || 'Bei der Stornierung des Termins ist ein Fehler aufgetreten.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isNearDeadline = () => {
    if (!appointment.modification_deadline) return false;
    
    const now = new Date();
    const deadline = new Date(appointment.modification_deadline);
    const hoursUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    return hoursUntilDeadline < 24; // Less than 24 hours until deadline
  };

  const getRefundInfo = () => {
    if (appointment.is_physical_appointment) {
      return {
        type: 'free',
        message: 'Dies ist ein kostenloser Termin. Sie können jederzeit ohne finanzielle Folgen stornieren.',
        icon: CheckCircle,
        color: 'text-teal-700 bg-teal-50 border-teal-200',
      };
    }

    if (isNearDeadline()) {
      return {
        type: 'warning',
        message: 'ACHTUNG: Sie sind nahe an der Stornierungsfrist. Bei einer Stornierung jetzt erhalten Sie möglicherweise KEINE Erstattung!',
        icon: AlertTriangle,
        color: 'text-red-700 bg-red-50 border-red-200',
      };
    }

    return {
      type: 'eligible',
      message: 'Sie erhalten eine vollständige Erstattung. Der Betrag wird in 1–2 Werktagen zurückerstattet.',
      icon: CheckCircle,
      color: 'text-green-700 bg-green-50 border-green-200',
    };
  };

  const refundInfo = getRefundInfo();
  const RefundIcon = refundInfo.icon;

  // Success state
  if (successMessage) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Stornierung erfolgreich</h3>
            <p className="text-sm text-gray-600">{successMessage}</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <XCircle className="w-6 h-6 text-red-600" />
            Termin stornieren
          </DialogTitle>
          <DialogDescription>
            Sind Sie sicher, dass Sie diesen Termin stornieren möchten?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Refund Info */}
          <div className={`p-4 rounded-lg border ${refundInfo.color}`}>
            <div className="flex items-start gap-3">
              <RefundIcon className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium">{refundInfo.message}</p>
                {appointment.modification_deadline && (
                  <p className="text-xs mt-1 opacity-80">
                    Frist: {formatViennaDateTime(appointment.modification_deadline, 'de-AT')}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Cancellation Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Grund der Stornierung (optional)
            </label>
            <Textarea
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              placeholder="z. B. Termin geändert, persönlicher Notfall …"
              className="min-h-25"
              maxLength={500}
              disabled={isSubmitting}
            />
            <p className="text-xs text-gray-500 mt-1">
              {cancellationReason.length}/500 Zeichen
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Zurück
          </Button>
          <Button
            variant="destructive"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Wird storniert …
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4" />
                Stornierung bestätigen
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}