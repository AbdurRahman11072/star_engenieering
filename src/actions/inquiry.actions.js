'use server';

import { revalidateTag } from 'next/cache';
import { getApiV1Base } from '@/lib/api';

/**
 * Public Server Action for Contact, Footer Gateway, and BOQ Estimator inquiries.
 * Persists the lead into Express `/api/v1/inquiries` and invalidates cached lead counts.
 */
export async function submitInquiryAction(payload) {
  try {
    const res = await fetch(`${getApiV1Base()}/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await res.json().catch(() => null);
    if (!res.ok || body?.success === false) {
      return {
        success: false,
        message: body?.message || 'Failed to submit inquiry',
      };
    }
    revalidateTag('Inquiries');
    return {
      success: true,
      message: body?.message || 'Inquiry submitted successfully',
      data: body?.data,
    };
  } catch (_err) {
    return { success: false, message: 'Unable to reach engineering server' };
  }
}
