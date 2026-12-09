import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { supabase } from '@/lib/supabase';

/** What responding to a task costs, decided by the server (public.get_contact_options). */
export type ContactOptions = {
  available: boolean;
  contact_fee_cents: number;
  unlocked: boolean;
  paid_with: 'credit' | 'contact_fee' | null;
  available_credits: number;
  credit_eligible: boolean;
  credit_ineligible_reason:
    | 'no_credit_available'
    | 'task_not_eligible'
    | 'monthly_use_limit_reached'
    | null;
  max_contact_fee_cents: number;
  fully_verified: boolean;
};

export function useContactOptions(taskId: string | undefined) {
  const [options, setOptions] = useState<ContactOptions | null>(null);

  const load = useCallback(async () => {
    if (!taskId) return;
    const { data, error } = await supabase.rpc('get_contact_options', { p_task_id: taskId });
    if (error) {
      console.warn('Loading the contact options failed', error);
      return;
    }
    setOptions(data as ContactOptions);
  }, [taskId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return { options, reload: load };
}

const errors: Record<string, string> = {
  verification_required: 'Please verify your email address and phone number first.',
  task_unavailable: 'This task is no longer available.',
  task_not_eligible: "A free credit can't be used for this task's contact fee.",
  monthly_use_limit_reached: "You've already used the maximum number of free credits this month.",
  no_credit_available: "You don't have a free contact credit right now.",
};

/**
 * Unlocks the client's contact details. With `useCredit` a free credit pays the contact fee; the
 * server only consumes it when the unlock succeeds. Without it a contact fee charge is recorded.
 */
export async function unlockContact(taskId: string, useCredit: boolean) {
  const { data, error } = await supabase.rpc('unlock_contact', {
    p_task_id: taskId,
    p_use_credit: useCredit,
  });
  if (error) {
    return {
      ok: false as const,
      code: error.message,
      message: errors[error.message] ?? 'Something went wrong. Please try again.',
    };
  }
  return { ok: true as const, paidWith: (data as { paid_with: 'credit' | 'contact_fee' }).paid_with };
}
