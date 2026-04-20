// lib/services/lawyers/voucher.ts

import { getApiBase } from '@/lib/services/lawyers/utilis';
import { TokenStorage } from '@/lib/cookies/token-storage';
import type { ApplyVoucherRequest, ApplyVoucherResponse } from './types';

/**
 * Aplică un voucher de reducere pe o programare PENDING
 * Backend-ul validează voucherul, recalculează suma și 
 * returnează un nou client_secret pentru Stripe.
 * * @param data Conține appointment_id și codul voucherului
 * @returns Datele cu noile sume și client_secret-ul actualizat
 */
export async function applyVoucher(
  data: ApplyVoucherRequest
): Promise<ApplyVoucherResponse> {
  try {
    const apiBase = getApiBase();
    const token = TokenStorage.getAccessToken();

    if (!token) {
      throw new Error('Autentificarea este obligatorie pentru a aplica un voucher.');
    }

    // Endpoint-ul conform urls.py: path("vouchers/apply/", ...)
    const response = await fetch(`${apiBase}/api/vouchers/apply/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      let errorMessage = 'Eroare la aplicarea voucherului. Te rugăm să încerci din nou.';
      try {
        const body = await response.json();
        // Backend-ul tău returnează erorile sub forma {"error": "Mesaj..."}
        if (body.error) {
          errorMessage = body.error;
        } else if (body.detail) {
          errorMessage = body.detail;
        }
      } catch (e) {
        // Ignorăm eroarea de parsare JSON în caz de Server Error (500)
      }
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error('[services/voucher] Aplicare voucher eșuată:', error);
    throw error;
  }
}